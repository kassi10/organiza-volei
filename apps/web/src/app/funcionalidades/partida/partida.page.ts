import { Location } from '@angular/common';
import { Component, computed, inject, input, type OnInit } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import type { PartidaCriada } from '@voleka/contratos';
import { BotaoComponent } from '../../compartilhado/botao/botao.component';
import { Carregamento } from '../../compartilhado/carregamento/carregamento';
import { ErroComponent } from '../../compartilhado/erro/erro.component';
import { formatarPreco } from '../../compartilhado/formatos';
import { formatarDia, formatarHorario } from '../../compartilhado/partida/horario';
import {
  nomeDasPosicoes,
  nomeDoJogo,
  publicoDoJogo,
  regrasDoJogo,
  SITUACAO,
  textoDoMinimo,
} from '../../compartilhado/partida/nomes';
import { SituacaoComponent } from '../../compartilhado/situacao/situacao.component';
import { TelaComponent } from '../../compartilhado/tela/tela.component';
import { ApiService } from '../../nucleo/api/api.service';
import { AcaoPendenteService } from '../../nucleo/sessao/acao-pendente.service';
import { SessaoService } from '../../nucleo/sessao/sessao.service';
import { CompartilharComponent } from './compartilhar.component';

/** O link que vai para o grupo abre aqui, com e sem login (RN-02 e RN-14). */
@Component({
  selector: 'vk-partida',
  imports: [
    BotaoComponent,
    CompartilharComponent,
    ErroComponent,
    RouterLink,
    SituacaoComponent,
    TelaComponent,
  ],
  templateUrl: './partida.page.html',
  styleUrl: './partida.page.scss',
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
  protected readonly busca = new Carregamento(() => this.api.verPartida(this.codigo()));
  protected readonly partida = computed(() => this.busca.dados() ?? this.recemCriada);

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

  protected entrar(): void {
    // Se a API não mostrou os nomes, o login deste aparelho não vale mais.
    if (this.sessao.logada()) {
      this.sessao.esquecer();
    }
    this.acoes.guardar({ rota: `/p/${this.codigo()}` });
    void this.router.navigateByUrl('/entrar');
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
