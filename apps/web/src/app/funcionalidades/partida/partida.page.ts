import { Location } from '@angular/common';
import {
  afterNextRender,
  Component,
  computed,
  ElementRef,
  inject,
  Injector,
  input,
  type OnInit,
  signal,
} from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import type { PartidaCriada, PartidaDaApi } from '@voleka/contratos';
import { BotaoComponent } from '../../compartilhado/botao/botao.component';
import { Carregamento } from '../../compartilhado/carregamento/carregamento';
import { ConviteDeAvisosComponent } from '../../compartilhado/avisos/convite-de-avisos.component';
import { ErroComponent } from '../../compartilhado/erro/erro.component';
import { formatarPreco } from '../../compartilhado/formatos';
import { formatarDia, formatarHorario, jaComecou } from '../../compartilhado/partida/horario';
import {
  nomeDasPosicoes,
  nomeDoJogo,
  publicoDoJogo,
  regrasDoJogo,
  SITUACAO,
  textoDoMinimo,
} from '../../compartilhado/partida/nomes';
import { posicoesPossiveis } from '../../compartilhado/partida/posicoes';
import { SituacaoComponent } from '../../compartilhado/situacao/situacao.component';
import { TelaComponent } from '../../compartilhado/tela/tela.component';
import { ApiService } from '../../nucleo/api/api.service';
import { AcaoPendenteService } from '../../nucleo/sessao/acao-pendente.service';
import { SessaoService } from '../../nucleo/sessao/sessao.service';
import { OrganizacaoComponent } from '../time/organizacao.component';
import { impedimentoPara } from '../time/pode-adicionar';
import { CompartilharComponent } from './compartilhar.component';
import { ConviteComponent } from './convite.component';
import { MeuLugarComponent } from './meu-lugar.component';
import { podePedir, QUERO_JOGAR } from './pode-pedir';

/** O link que vai para o grupo abre aqui, com e sem login (RN-02 e RN-14). */
@Component({
  selector: 'vk-partida',
  imports: [
    BotaoComponent,
    CompartilharComponent,
    ConviteComponent,
    ConviteDeAvisosComponent,
    ErroComponent,
    MeuLugarComponent,
    OrganizacaoComponent,
    RouterLink,
    SituacaoComponent,
    TelaComponent,
  ],
  templateUrl: './partida.page.html',
  styleUrls: ['../../compartilhado/tela/pe.scss', './partida.page.scss'],
})
export class PartidaPage implements OnInit {
  private readonly acoes = inject(AcaoPendenteService);
  private readonly api = inject(ApiService);
  private readonly location = inject(Location);
  private readonly router = inject(Router);
  private readonly sessao = inject(SessaoService);
  private readonly injetor = inject(Injector);
  private readonly tela = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  /** Vem do endereço: /p/abcde23456. */
  readonly codigo = input.required<string>();

  protected readonly recemCriada = this.tirarRecemCriada();
  protected readonly busca = new Carregamento<PartidaDaApi>(
    () => this.api.verPartida(this.codigo()),
    this.recemCriada,
  );
  protected readonly partida = this.busca.dados;

  protected readonly quando = computed(() => {
    const { inicio, duracaoMin } = this.partida()!;
    return `${formatarDia(inicio)}, ${formatarHorario(inicio, duracaoMin)}`;
  });
  protected readonly mapa = computed(() => {
    const { quadra, endereco } = this.partida()!.local!;
    const busca = encodeURIComponent(`${endereco ?? quadra}, Chapecó`);
    return `https://www.google.com/maps/search/?api=1&query=${busca}`;
  });
  protected readonly regras = computed(() =>
    regrasDoJogo(this.partida()!)
      .map((regra) => `${regra}.`)
      .join(' '),
  );
  /** As vagas dos convites que esperam resposta (RN-25). */
  protected readonly reservadas = computed(() => {
    const { vagas, vagasRestantes, quantosConfirmados } = this.partida()!;
    return Math.max(0, vagas - vagasRestantes - quantosConfirmados);
  });
  /** Uma bola para cada vaga, cheia quando já tem alguém. */
  protected readonly bolas = computed(() => {
    const { vagas, quantosConfirmados } = this.partida()!;
    const ocupadas = quantosConfirmados + this.reservadas();
    return Array.from({ length: vagas }, (_, i) =>
      i < quantosConfirmados ? 'cheia' : i < ocupadas ? 'reservada' : '',
    );
  });

  /** A API não deixou fazer o que a pessoa tentou, porque a partida já era outra. */
  protected readonly recusa = signal<string | null>(null);
  protected readonly confirmouAgora = signal(false);

  /** Para quem organiza e já está no jogo, só sobra a posição, se a partida pede uma. */
  protected readonly temMeuLugar = computed(() => {
    const partida = this.partida()!;
    return (
      partida.minha !== null &&
      partida.situacao !== 'encerrada' &&
      (!partida.souAdmin || posicoesPossiveis(partida).length > 0)
    );
  });
  protected readonly convite = computed(() => {
    const { organizador, vagasRestantes } = this.partida()!;
    const lotada = vagasRestantes === 0;
    // Sem login, o nome de quem organiza não vem (RN-06).
    if (organizador === null) {
      return lotada ? 'Quero entrar na lista de espera' : 'Quero jogar';
    }
    return lotada ? 'Pedir lugar na lista de espera' : 'Pedir para participar';
  });
  protected readonly perdeuAHora = computed(() => {
    const partida = this.partida()!;
    const deFora = partida.minha === null && !partida.souAdmin;
    return deFora && partida.situacao !== 'encerrada' && jaComecou(partida);
  });

  protected readonly impedimentoPara = impedimentoPara;
  protected readonly podePedir = podePedir;
  protected readonly SITUACAO = SITUACAO;
  protected readonly formatarPreco = formatarPreco;
  protected readonly nomeDasPosicoes = nomeDasPosicoes;
  protected readonly nomeDoJogo = nomeDoJogo;
  protected readonly publicoDoJogo = publicoDoJogo;
  protected readonly textoDoMinimo = textoDoMinimo;

  ngOnInit(): void {
    if (!this.recemCriada) {
      void this.busca.carregar();
    }
  }

  /** Sem login, a pessoa entra antes, e depois o app continua daqui (D-31). */
  protected pedir(): void {
    const rota = `/p/${this.codigo()}/pedir`;
    if (this.partida()!.organizador !== null) {
      void this.router.navigateByUrl(rota);
      return;
    }
    this.esquecerLoginVencido();
    this.acoes.guardar({ rota, acao: QUERO_JOGAR });
    void this.router.navigateByUrl('/entrar');
  }

  protected receber(partida: PartidaDaApi): void {
    this.recusa.set(null);
    this.busca.receber(partida);
  }

  protected buscarDeNovo(recusa: string): void {
    this.recusa.set(recusa);
    // O botão tocado pode estar longe da mensagem.
    afterNextRender(() => this.tela.querySelector('.recusa')?.scrollIntoView({ block: 'center' }), {
      injector: this.injetor,
    });
    void this.busca.carregar();
  }

  protected entrar(): void {
    this.esquecerLoginVencido();
    this.acoes.guardar({ rota: `/p/${this.codigo()}` });
    void this.router.navigateByUrl('/entrar');
  }

  /** Se a API não mostrou os nomes, o login deste aparelho não vale mais. */
  private esquecerLoginVencido(): void {
    if (this.sessao.logada()) {
      this.sessao.esquecer();
    }
  }

  /** A tela de criar manda a partida pronta. Depois de mostrada, recarregar busca de novo. */
  private tirarRecemCriada(): PartidaCriada | null {
    const { criada } = (this.location.getState() ?? {}) as { criada?: PartidaCriada };
    if (!criada) {
      return null;
    }
    this.location.replaceState(this.location.path(), '', {});
    return criada;
  }
}
