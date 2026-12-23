export type Modalidade = 'quadra' | 'areia' | 'futevolei';
export type Categoria = 'masculino' | 'feminino' | 'misto';
export type Nivel = 'iniciante' | 'intermediario' | 'avancado';
/** Um nível só tem o mesmo valor nos dois lados. Livre é null: aceita todos (RN-09). */
export type FaixaDeNivel = { de: Nivel; ate: Nivel } | null;
export type Formato = '2x2' | '4x4' | '5x5' | '6x6';
export type JeitoDeJogar = 'rodizio' | 'levantador' | 'posicoes';
export type Posicao =
  'levantador' | 'resto' | 'ponteiro' | 'central' | 'oposto' | 'libero' | 'qualquer';
export type SituacaoDaPartida = 'aberta' | 'confirmada' | 'aguardando' | 'encerrada';

/** Em horas antes do jogo, ou com dia (AAAA-MM-DD) e hora (HH:MM) no relógio de Chapecó. */
export type Prazo = { horasAntes: number } | { data: string; hora: string };

/** O que o grupo combinou. Fica null o que não existe naquela modalidade e formato. */
export interface OpcoesDoJogo {
  modalidade: Modalidade;
  formato: Formato;
  jeitoDeJogar: JeitoDeJogar | null;
  bloqueioContaToque: boolean | null;
  usaLibero: boolean | null;
}

/** O que o organizador preencheu. Os textos opcionais vão vazios. */
export interface NovaPartida extends OpcoesDoJogo {
  /** UUID sorteado no celular. Repetir o envio com a mesma chave não cria nem muda a partida. */
  chave: string;
  categoria: Categoria;
  nivel: FaixaDeNivel;
  outrasRegras: string;
  /** AAAA-MM-DD, em Chapecó. */
  data: string;
  /** HH:MM, em Chapecó. */
  hora: string;
  duracaoMin: number;
  /** null é local a definir (RN-57). */
  local: { quadra: string; endereco: string } | null;
  vagas: number;
  minimo: number;
  organizadorJoga: boolean;
  posicoes: Posicao[];
  prazoParaFechar: Prazo;
  prazoParaDesistir: Prazo;
  /** Como a pessoa digitou, em reais. */
  preco: string;
  orientacoes: string;
  publica: boolean;
}

/** O que todos veem de uma partida, com ou sem login. Os horários vêm em ISO 8601, em UTC. */
export interface ResumoDaPartida extends OpcoesDoJogo {
  /** O fim do link: /p/codigo. */
  codigo: string;
  categoria: Categoria;
  nivel: FaixaDeNivel;
  outrasRegras: string | null;
  inicio: string;
  duracaoMin: number;
  local: { quadra: string; endereco: string | null } | null;
  vagas: number;
  minimo: number;
  quantosConfirmados: number;
  vagasRestantes: number;
  faltamParaOMinimo: number;
  situacao: SituacaoDaPartida;
  prazoParaFechar: string;
  prazoParaDesistir: string;
  precoCentavos: number | null;
  publica: boolean;
}

/** O lugar de quem está vendo a partida. */
export interface MeuLugar {
  situacao: 'pendente' | 'confirmado' | 'espera' | 'recusado' | 'convidado';
  posicoes: Posicao[];
  pedidoEm: string | null;
  /** 1 é o primeiro da fila. null para quem não está na lista de espera. */
  lugarNaEspera: number | null;
  /** O nome do admin que chamou. null para quem não tem convite esperando resposta. */
  convidadoPor: string | null;
  /** Até quando dá para confirmar (RN-27). null sem convite. */
  conviteAte: string | null;
}

/** Outra partida em que a pessoa está, no mesmo horário. Só ela vê. */
export interface OutroJogo {
  codigo: string;
  modalidade: Modalidade;
  formato: Formato;
  inicio: string;
  duracaoMin: number;
  /** O lugar dela lá. */
  situacao: 'confirmado' | 'pendente' | 'espera' | 'convidado';
}

/** O que a pessoa já tem no horário da partida que está criando (RN-60). */
export interface MeuHorario {
  /** Onde ela já está confirmada, e por isso não pode jogar na nova (RN-35). */
  outroJogo: OutroJogo | null;
  /** De onde ela sai se criar e jogar (RN-37). */
  vaiSairDe: OutroJogo[];
}

/** Alguém que o admin pode tirar do convite ou da organização. */
export interface PessoaNaPartida {
  /** O que identifica a pessoa nas rotas. */
  pessoa: string;
  nome: string;
  /** É quem está vendo. */
  eu: boolean;
}

/** Alguém da lista de espera, como o admin vê. */
export interface JogadorNaPartida extends PessoaNaPartida {
  /** Quem está vendo pode tirar a pessoa da partida (RN-22). */
  podeRemover: boolean;
}

export interface ConfirmadoNaPartida extends Omit<JogadorNaPartida, 'pessoa'> {
  /** null para quem não é admin. */
  pessoa: string | null;
  posicoes: Posicao[];
}

/** O que a pessoa manda ao desistir. Sem justificativa, vai vazia. */
export interface Desistencia {
  justificativa: string;
}

/** Quem o admin viu como o primeiro da lista de espera. */
export interface OfertaDeVaga {
  pessoa: string;
}

/** O que a pessoa manda ao pedir para participar. A mensagem opcional vai vazia. */
export interface NovoPedido {
  posicoes: Posicao[];
  mensagem: string;
}

/** A partida como quem pediu pode ver. */
export interface PartidaDaApi extends ResumoDaPartida {
  souAdmin: boolean;
  /** Quem criou a partida, ou quem assumiu depois. Só ele muda quem organiza (RN-22). */
  souOrganizador: boolean;
  souConfirmado: boolean;
  /** null sem login (RN-06). */
  organizador: string | null;
  /** null sem login (RN-06). */
  confirmados: ConfirmadoNaPartida[] | null;
  /** A lista de espera, na ordem. null para quem não é admin. */
  fila: JogadorNaPartida[] | null;
  /** Quem fica com a organização se quem pediu, que organiza e joga, desistir (RN-81). */
  quemAssume: string | null;
  /** null se não há, ou se quem pediu não é confirmado nem admin. */
  orientacoes: string | null;
  /** null sem login, ou se quem pediu não está na partida. */
  minha: MeuLugar | null;
  /** Quantos esperam resposta. null para quem não é admin. */
  pedidosPendentes: number | null;
  /** Os fixos que ainda não responderam. null para quem não é admin. */
  convidados: PessoaNaPartida[] | null;
  /** null para quem não é admin. */
  coOrganizadores: PessoaNaPartida[] | null;
  /** Onde quem pediu já joga nesse horário, e por isso não pode entrar nesta (RN-35). */
  outroJogo: OutroJogo | null;
  /** De onde o convidado sai se confirmar (RN-37). */
  vaiSairDe: OutroJogo[];
}

/** A resposta de quem cria uma partida. */
export interface PartidaCriada extends PartidaDaApi {
  /**
   * A partida já tinha sido criada num envio anterior com a mesma chave, e os dados mandados agora
   * são diferentes. A resposta traz a partida como ela é, sem as mudanças.
   */
  comOutrosDados: boolean;
}

export interface MinhasPartidas {
  /** Da mais perto para a mais longe. */
  proximas: PartidaDaApi[];
  /** Da mais recente para a mais antiga. */
  anteriores: PartidaDaApi[];
}

export type Periodo = 'manha' | 'tarde' | 'noite';

/** Os filtros da lista de jogos, no endereço de GET /partidas (RN-54). */
export interface FiltroDaLista {
  modalidade?: Modalidade;
  categoria?: Categoria;
  nivel?: Nivel;
  /** 'hoje', 'amanha', '7dias' ou uma data AAAA-MM-DD, em Chapecó. */
  dia?: string;
  periodo?: Periodo;
}
