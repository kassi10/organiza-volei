import type {
  Categoria,
  FaixaDeNivel,
  JeitoDeJogar,
  Modalidade,
  Nivel,
  OpcoesDoJogo,
  Posicao,
} from '@voleka/contratos';

export const NOME_DA_MODALIDADE: Record<Modalidade, string> = {
  quadra: 'Vôlei de quadra',
  areia: 'Vôlei de areia',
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
