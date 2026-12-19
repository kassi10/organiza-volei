import { Location } from '@angular/common';
import { Component, computed, inject, input, type OnInit } from '@angular/core';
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
import { CompartilharComponent } from './compartilhar.component';
import { MeuLugarComponent } from './meu-lugar.component';
import { podePedir } from './pode-pedir';

/** O link que vai para o grupo abre aqui, com e sem login (RN-02 e RN-14). */
@Component({
  selector: 'vk-partida',
  imports: [
    BotaoComponent,
    CompartilharComponent,
    ConviteDeAvisosComponent,
    ErroComponent,
    MeuLugarComponent,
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

  /** Vem do endereço: /p/abcde23456. */
  readonly codigo = input.required<string>();

  /** Quem abriu pelo link do WhatsApp não tem tela anterior no app. */
  protected readonly veioDoApp = Boolean(this.router.currentNavigation()?.previousNavigation);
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
  /** Uma bola para cada vaga, cheia quando já tem alguém. */
  protected readonly bolas = computed(() => {
    const { vagas, quantosConfirmados } = this.partida()!;
    return Array.from({ length: vagas }, (_, i) => i < quantosConfirmados);
  });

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

  /** Sem login, a própria tela do pedido leva a pessoa para entrar, e depois continua (D-31). */
  protected pedir(): void {
    if (this.partida()!.organizador === null) {
      this.esquecerLoginVencido();
    }
    void this.router.navigate(['/p', this.codigo(), 'pedir']);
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
