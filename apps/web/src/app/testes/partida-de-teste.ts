import type { ConfirmadoNaPartida, MeuLugar, OutroJogo, PartidaDaApi } from '@voleka/contratos';

/** Outra partida no mesmo horário: areia, uma hora antes, e a pessoa está confirmada. */
export function outroJogoDeTeste(dados: Partial<OutroJogo> = {}): OutroJogo {
  return {
    codigo: 'areia22222',
    modalidade: 'areia',
    formato: '2x2',
    inicio: '2026-12-24T22:00:00.000Z',
    duracaoMin: 120,
    situacao: 'confirmado',
    ...dados,
  };
}

/** Confirmado, e sem informar a posição. */
export function lugarDeTeste(dados: Partial<MeuLugar> = {}): MeuLugar {
  return {
    situacao: 'confirmado',
    posicoes: [],
    pedidoEm: null,
    lugarNaEspera: null,
    convidadoPor: null,
    conviteAte: null,
    ...dados,
  };
}

/** A Ana, que ninguém remove, e sem posição. */
export function confirmadoDeTeste(dados: Partial<ConfirmadoNaPartida> = {}): ConfirmadoNaPartida {
  return {
    pessoa: 'ana',
    nome: 'Ana Souza',
    eu: false,
    podeRemover: false,
    posicoes: [],
    ...dados,
  };
}

/** Quinta, 24/12/2026, às 20h em Chapecó, vista por quem criou e vai jogar. */
export function partidaDeTeste(dados: Partial<PartidaDaApi> = {}): PartidaDaApi {
  return {
    codigo: 'abcde23456',
    modalidade: 'quadra',
    categoria: 'misto',
    nivel: { de: 'intermediario', ate: 'avancado' },
    formato: '6x6',
    jeitoDeJogar: 'posicoes',
    bloqueioContaToque: false,
    usaLibero: false,
    outrasRegras: null,
    inicio: '2026-12-24T23:00:00.000Z',
    duracaoMin: 120,
    local: { quadra: 'Arena Exemplo', endereco: 'Rua Exemplo, 123' },
    vagas: 12,
    minimo: 10,
    quantosConfirmados: 1,
    vagasRestantes: 11,
    faltamParaOMinimo: 9,
    situacao: 'aberta',
    prazoParaFechar: '2026-12-23T23:00:00.000Z',
    prazoParaDesistir: '2026-12-23T23:00:00.000Z',
    precoCentavos: 2000,
    publica: true,
    souAdmin: true,
    souOrganizador: true,
    souConfirmado: true,
    organizador: 'Ana Souza',
    confirmados: [confirmadoDeTeste({ eu: true, posicoes: ['ponteiro', 'oposto'] })],
    fila: [],
    quemAssume: null,
    orientacoes: 'Levar água',
    minha: lugarDeTeste({ posicoes: ['ponteiro', 'oposto'] }),
    pedidosPendentes: 0,
    convidados: [],
    coOrganizadores: [],
    outroJogo: null,
    vaiSairDe: [],
    ...dados,
  };
}
