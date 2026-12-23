import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import type {
  BuscaDePessoas,
  ChaveDosAvisos,
  Desistencia,
  EdicaoDoPerfil,
  FiltroDaLista,
  InscricaoDeAviso,
  MeuHorario,
  MinhasPartidas,
  NotificacaoDaApi,
  NotificacoesLidas,
  NotificacoesNovas,
  NovaPartida,
  NovoCoOrganizador,
  NovoPedido,
  NovosConvites,
  OfertaDeVaga,
  Painel,
  PartidaCriada,
  PartidaDaApi,
  PedidoDeCadastro,
  PedidoParaRecusar,
  PedidosDaPartida,
  PedidosParaAprovar,
  PessoaAchada,
  PessoaLogada,
  Posicao,
  RespostaDeLogin,
  ResumoDaPartida,
} from '@voleka/contratos';
import { firstValueFrom, type Observable, timeout } from 'rxjs';
import { environment } from '../../../environments/environment';

/** Depois disto, a tela avisa que está sem conexão, em vez de ficar esperando para sempre. */
const TEMPO_LIMITE_MS = 20_000;

/** As chamadas à API do Voleka. O tokenInterceptor põe o token em todas. */
@Injectable({ providedIn: 'root' })
export class ApiService {
  private readonly http = inject(HttpClient);

  eu(): Promise<PessoaLogada> {
    return this.buscar('/eu');
  }

  editarPerfil(dados: EdicaoDoPerfil): Promise<PessoaLogada> {
    return esperar(this.http.patch<PessoaLogada>(endereco('/eu'), dados));
  }

  /** Leva o token junto, porque a esta altura o aparelho já o esqueceu. */
  sair(token: string): Promise<void> {
    const headers = { Authorization: `Bearer ${token}` };
    return esperar(this.http.post<void>(endereco('/sair'), null, { headers }));
  }

  pedirCodigo(email: string): Promise<void> {
    return this.postar('/login/codigo', { email });
  }

  conferirCodigo(email: string, codigo: string): Promise<RespostaDeLogin> {
    return this.postar('/login/codigo/conferir', { email, codigo });
  }

  entrarComGoogle(credencial: string): Promise<RespostaDeLogin> {
    return this.postar('/login/google', { credencial });
  }

  cadastrar(pedido: PedidoDeCadastro): Promise<RespostaDeLogin> {
    return this.postar('/cadastro', pedido);
  }

  /** As últimas do sino, da mais nova para a mais antiga. */
  notificacoes(): Promise<NotificacaoDaApi[]> {
    return this.buscar('/notificacoes');
  }

  notificacoesNovas(): Promise<NotificacoesNovas> {
    return this.buscar('/notificacoes/novas');
  }

  marcarNotificacoesLidas(ate: string): Promise<void> {
    const corpo: NotificacoesLidas = { ate };
    return this.postar('/notificacoes/lidas', corpo);
  }

  criarPartida(nova: NovaPartida): Promise<PartidaCriada> {
    return this.postar('/partidas', nova);
  }

  jogos(filtro: FiltroDaLista): Promise<ResumoDaPartida[]> {
    return this.buscar('/partidas', { ...filtro });
  }

  /** Funciona com e sem login. A API só manda o que a pessoa pode ver. */
  verPartida(codigo: string): Promise<PartidaDaApi> {
    return this.buscar(daPartida(codigo));
  }

  minhasPartidas(): Promise<MinhasPartidas> {
    return this.buscar('/minhas-partidas');
  }

  /** O que a pessoa já tem no horário da partida que está criando. */
  meuHorario(data: string, hora: string, duracaoMin: number): Promise<MeuHorario> {
    return this.buscar('/meu-horario', { data, hora, duracaoMin: String(duracaoMin) });
  }

  pedirParaParticipar(codigo: string, pedido: NovoPedido): Promise<PartidaDaApi> {
    return this.postar(`${daPartida(codigo)}/pedido`, pedido);
  }

  /** Cancela o pedido, ou sai da lista de espera. */
  sairDaPartida(codigo: string): Promise<PartidaDaApi> {
    return esperar(this.http.delete<PartidaDaApi>(endereco(`${daPartida(codigo)}/pedido`)));
  }

  /** O fixo responde ao convite. */
  confirmarPresenca(codigo: string, posicoes: Posicao[]): Promise<PartidaDaApi> {
    return this.postar(`${daPartida(codigo)}/presenca`, { posicoes });
  }

  recusarConvite(codigo: string): Promise<PartidaDaApi> {
    return esperar(this.http.delete<PartidaDaApi>(endereco(`${daPartida(codigo)}/presenca`)));
  }

  /** Quem está confirmado deixa a vaga. */
  desistir(codigo: string, justificativa: string): Promise<PartidaDaApi> {
    const corpo: Desistencia = { justificativa };
    return this.postar(`${daPartida(codigo)}/desistencia`, corpo);
  }

  mudarPosicao(codigo: string, posicoes: Posicao[]): Promise<PartidaDaApi> {
    const rota = endereco(`${daPartida(codigo)}/posicao`);
    return esperar(this.http.put<PartidaDaApi>(rota, { posicoes }));
  }

  /** Só para quem organiza. */
  pedidos(codigo: string): Promise<PedidosDaPartida> {
    return this.buscar(`${daPartida(codigo)}/pedidos`);
  }

  aprovarPedidos(codigo: string, pessoas: string[]): Promise<PedidosDaPartida> {
    const corpo: PedidosParaAprovar = { pessoas };
    return this.postar(`${daPartida(codigo)}/pedidos/aprovar`, corpo);
  }

  recusarPedido(codigo: string, pedido: PedidoParaRecusar): Promise<PedidosDaPartida> {
    return this.postar(`${daPartida(codigo)}/pedidos/recusar`, pedido);
  }

  /** O texto vai no corpo, porque pode ser um telefone. */
  buscarPessoas(codigo: string, busca: string): Promise<PessoaAchada[]> {
    const corpo: BuscaDePessoas = { busca };
    return this.postar(`${daPartida(codigo)}/pessoas`, corpo);
  }

  convidar(codigo: string, pessoas: string[]): Promise<PartidaDaApi> {
    const corpo: NovosConvites = { pessoas };
    return this.postar(`${daPartida(codigo)}/convites`, corpo);
  }

  cancelarConvite(codigo: string, pessoa: string): Promise<PartidaDaApi> {
    const rota = endereco(`${daPartida(codigo)}/convites/${pessoa}`);
    return esperar(this.http.delete<PartidaDaApi>(rota));
  }

  /** Chama o primeiro da lista de espera. */
  oferecerVaga(codigo: string, pessoa: string): Promise<PartidaDaApi> {
    const corpo: OfertaDeVaga = { pessoa };
    return this.postar(`${daPartida(codigo)}/oferta`, corpo);
  }

  /** Tira um confirmado ou alguém da lista de espera. Não tem volta. */
  removerJogador(codigo: string, pessoa: string): Promise<PartidaDaApi> {
    const rota = endereco(`${daPartida(codigo)}/jogadores/${pessoa}`);
    return esperar(this.http.delete<PartidaDaApi>(rota));
  }

  /** Só para o organizador. */
  adicionarCoOrganizador(codigo: string, pessoa: string): Promise<PartidaDaApi> {
    const corpo: NovoCoOrganizador = { pessoa };
    return this.postar(`${daPartida(codigo)}/organizadores`, corpo);
  }

  tirarCoOrganizador(codigo: string, pessoa: string): Promise<PartidaDaApi> {
    const rota = endereco(`${daPartida(codigo)}/organizadores/${pessoa}`);
    return esperar(this.http.delete<PartidaDaApi>(rota));
  }

  chaveDosAvisos(): Promise<ChaveDosAvisos> {
    return this.buscar('/avisos/chave');
  }

  inscreverAparelho(inscricao: InscricaoDeAviso): Promise<void> {
    return this.postar('/avisos/inscricao', inscricao);
  }

  esquecerAparelho(aparelho: string): Promise<void> {
    const body = { endereco: aparelho };
    return esperar(this.http.delete<void>(endereco('/avisos/inscricao'), { body }));
  }

  /** Só o root recebe (RN-119). */
  painel(): Promise<Painel> {
    return this.buscar('/painel');
  }

  private buscar<T>(rota: string, params: Record<string, string> = {}): Promise<T> {
    return esperar(this.http.get<T>(endereco(rota), { params }));
  }

  private postar<T>(rota: string, corpo: object = {}): Promise<T> {
    return esperar(this.http.post<T>(endereco(rota), corpo));
  }
}

function daPartida(codigo: string): string {
  return `/partidas/${encodeURIComponent(codigo)}`;
}

function endereco(rota: string): string {
  return environment.apiUrl + rota;
}

function esperar<T>(resposta: Observable<T>): Promise<T> {
  return firstValueFrom(resposta.pipe(timeout(TEMPO_LIMITE_MS)));
}
