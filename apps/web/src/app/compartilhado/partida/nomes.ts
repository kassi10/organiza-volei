import type {
  Categoria,
  FaixaDeNivel,
  JeitoDeJogar,
  Modalidade,
  Nivel,
  OpcoesDoJogo,
  PartidaDaApi,
  Posicao,
  SituacaoDaPartida,
} from '@voleka/contratos';
import type { Tom } from '../situacao/situacao.component';

export const NOME_DA_MODALIDADE: Record<Modalidade, string> = {
  quadra: 'Vôlei de quadra',
  areia: 'Vôlei de areia',
  futevolei: 'Futevôlei',
};

/** Quando o resto da tela já fala de vôlei. */
export const NOME_CURTO_DA_MODALIDADE: Record<Modalidade, string> = {
  quadra: 'Quadra',
  areia: 'Areia',
  futevolei: 'Futevôlei',
};

export const NOME_DA_CATEGORIA: Record<Categoria, string> = {
  masculino: 'Masculino',
  feminino: 'Feminino',
  misto: 'Misto',
};

export const NOME_DO_NIVEL: Record<Nivel, string> = {
  iniciante: 'Iniciante',
  intermediario: 'Intermediário',
  avancado: 'Avançado',
};

export const NOME_DO_JEITO: Record<JeitoDeJogar, string> = {
  rodizio: 'Rodízio completo',
  levantador: 'Levantador definido',
  posicoes: 'Posições definidas',
};

export const NOME_DA_POSICAO: Record<Posicao, string> = {
  levantador: 'Levantador',
  resto: 'Resto do time',
  ponteiro: 'Ponteiro',
  central: 'Central',
  oposto: 'Oposto',
  libero: 'Líbero',
  qualquer: 'Jogo em qualquer',
};

export const SITUACAO: Record<SituacaoDaPartida, { nome: string; tom: Tom }> = {
  aberta: { nome: 'Aberta', tom: 'neutro' },
  confirmada: { nome: 'Confirmada', tom: 'sucesso' },
  aguardando: { nome: 'Aguardando decisão', tom: 'atencao' },
  encerrada: { nome: 'Encerrada', tom: 'neutro' },
};

/** O jeito de jogar só interessa antes de abrir a partida quando pede posição (RN-107). */
export function jeitoQuePedePosicao(jeito: JeitoDeJogar | null): string | null {
  return jeito && jeito !== 'rodizio' ? NOME_DO_JEITO[jeito] : null;
}

/** 'Ponteiro, oposto' */
export function nomeDasPosicoes(posicoes: readonly Posicao[]): string {
  return posicoes
    .map((posicao, i) =>
      i === 0 ? NOME_DA_POSICAO[posicao] : NOME_DA_POSICAO[posicao].toLowerCase(),
    )
    .join(', ');
}

/** '1 vaga' ou '11 vagas' */
export function textoDasVagas(vagas: number): string {
  return `${vagas} ${vagas === 1 ? 'vaga' : 'vagas'}`;
}

/** 'faltam 9 para o mínimo' ou 'time fechado' (RN-56) */
export function textoDoMinimo(faltam: number): string {
  if (faltam === 0) {
    return 'time fechado';
  }
  return `${faltam === 1 ? 'falta' : 'faltam'} ${faltam} para o mínimo`;
}

/** 'Vôlei de quadra, 6x6' */
export function nomeDoJogo({
  modalidade,
  formato,
}: Pick<OpcoesDoJogo, 'modalidade' | 'formato'>): string {
  return `${NOME_DA_MODALIDADE[modalidade]}, ${formato}`;
}

/** 'Misto, intermediário a avançado' */
export function publicoDoJogo({
  categoria,
  nivel,
}: {
  categoria: Categoria;
  nivel: FaixaDeNivel;
}): string {
  return `${NOME_DA_CATEGORIA[categoria]}, ${nomeDaFaixa(nivel).toLowerCase()}`;
}

/** 'Nível livre', 'Iniciante' ou 'Intermediário a avançado' */
export function nomeDaFaixa(nivel: FaixaDeNivel): string {
  if (!nivel) {
    return 'Nível livre';
  }
  const { de, ate } = nivel;
  return de === ate
    ? NOME_DO_NIVEL[de]
    : `${NOME_DO_NIVEL[de]} a ${NOME_DO_NIVEL[ate].toLowerCase()}`;
}

/** O papel e o lugar da pessoa na partida (documento 12, seção 5). */
export function etiquetasDe({ souAdmin, souOrganizador, minha }: PartidaDaApi): string[] {
  const etiquetas = souAdmin ? [souOrganizador ? 'Organizador' : 'Co-organizador'] : [];
  switch (minha?.situacao) {
    case 'confirmado':
      etiquetas.push('Confirmado');
      break;
    case 'convidado':
      etiquetas.push('Convite para confirmar');
      break;
    case 'pendente':
      etiquetas.push('Pedido pendente');
      break;
    case 'espera':
      etiquetas.push(`Lista de espera (${minha.lugarNaEspera}º)`);
      break;
  }
  return etiquetas;
}

/** As regras combinadas, menos o texto livre. Só as que existem naquele jogo (RN-116). */
export function regrasDoJogo({
  jeitoDeJogar,
  bloqueioContaToque,
  usaLibero,
}: Pick<OpcoesDoJogo, 'jeitoDeJogar' | 'bloqueioContaToque' | 'usaLibero'>): string[] {
  const regras: string[] = [];
  if (jeitoDeJogar) {
    regras.push(NOME_DO_JEITO[jeitoDeJogar]);
  }
  if (bloqueioContaToque !== null) {
    regras.push(bloqueioContaToque ? 'Bloqueio conta toque' : 'Bloqueio não conta toque');
  }
  if (usaLibero !== null) {
    regras.push(usaLibero ? 'Com líbero' : 'Sem líbero');
  }
  return regras;
}

/** As vagas livres são primeiro de quem está na lista de espera, que só o admin recebe (D-122). */
export function vagasParaNovos({
  vagasRestantes,
  fila,
}: Pick<PartidaDaApi, 'vagasRestantes' | 'fila'>): number {
  return Math.max(vagasRestantes - (fila?.length ?? 0), 0);
}
