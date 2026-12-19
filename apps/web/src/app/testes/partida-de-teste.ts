import type { PartidaDaApi } from '@voleka/contratos';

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
    souConfirmado: true,
    organizador: 'Ana Souza',
    confirmados: [{ nome: 'Ana Souza', posicoes: ['ponteiro', 'oposto'] }],
    orientacoes: 'Levar água',
    minha: {
      situacao: 'confirmado',
      posicoes: ['ponteiro', 'oposto'],
      pedidoEm: null,
      lugarNaEspera: null,
    },
    pedidosPendentes: 0,
    ...dados,
  };
}
