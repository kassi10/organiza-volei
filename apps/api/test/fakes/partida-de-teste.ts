import type { DadosDaPartida } from '../../src/dominio/partida/criar-partida.js';
import type { Partida } from '../../src/dominio/partida/partida.js';

/** Quinta, 24/12/2026, às 20h em Chapecó, com quadra e posições definidas. */
export function dadosDaPartida(mudancas: Partial<DadosDaPartida> = {}): DadosDaPartida {
  return {
    modalidade: 'quadra',
    categoria: 'misto',
    nivel: { de: 'intermediario', ate: 'avancado' },
    formato: '6x6',
    jeitoDeJogar: 'posicoes',
    bloqueioContaToque: false,
    usaLibero: false,
    outrasRegras: '3 sets de 25',
    data: '2026-12-24',
    hora: '20:00',
    duracaoMin: 120,
    local: { quadra: 'Arena Exemplo', endereco: 'Rua Exemplo, 123' },
    vagas: 12,
    minimo: 10,
    organizadorJoga: true,
    posicoes: ['ponteiro', 'oposto'],
    prazoParaFechar: { horasAntes: 24 },
    prazoParaDesistir: { horasAntes: 24 },
    preco: '20',
    orientacoes: 'Levar água',
    publica: true,
    ...mudancas,
  };
}

/** A partida que sai de dadosDaPartida(), criada em 19/12/2026 ao meio-dia UTC. */
export function partidaDeTeste(mudancas: Partial<Partida> = {}): Partida {
  const criadaEm = new Date('2026-12-19T12:00:00Z');
  return {
    id: 'partida-1',
    codigo: 'abcde23456',
    organizadorId: 'pessoa-1',
    cidade: 'Chapecó',
    modalidade: 'quadra',
    categoria: 'misto',
    nivel: { de: 'intermediario', ate: 'avancado' },
    formato: '6x6',
    jeitoDeJogar: 'posicoes',
    bloqueioContaToque: false,
    usaLibero: false,
    outrasRegras: '3 sets de 25',
    inicio: new Date('2026-12-24T23:00:00Z'),
    duracaoMin: 120,
    local: { quadra: 'Arena Exemplo', endereco: 'Rua Exemplo, 123' },
    vagas: 12,
    minimo: 10,
    prazoParaFechar: new Date('2026-12-23T23:00:00Z'),
    prazoParaDesistir: new Date('2026-12-23T23:00:00Z'),
    precoCentavos: 2000,
    orientacoes: 'Levar água',
    publica: true,
    criadaEm,
    confirmados: [{ pessoaId: 'pessoa-1', posicoes: ['ponteiro', 'oposto'], desde: criadaEm }],
    convidados: [],
    coOrganizadores: [],
    ...mudancas,
  };
}
