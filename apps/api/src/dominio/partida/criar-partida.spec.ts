import { dadosDaPartida, partidaDeTeste } from '../../../test/fakes/partida-de-teste.js';
import { criarPartida, type DadosDaPartida } from './criar-partida.js';

const AGORA = new Date('2026-12-19T12:00:00Z');
const QUEM = { id: 'partida-1', codigo: 'abcde23456', organizadorId: 'pessoa-1' };

const criar = (mudancas: Partial<DadosDaPartida> = {}, agora = AGORA) =>
  criarPartida(dadosDaPartida(mudancas), QUEM, agora);
const recusa = (mudancas: Partial<DadosDaPartida>, codigo: string) =>
  expect(() => criar(mudancas)).toThrow(expect.objectContaining({ codigo }));

describe('criarPartida', () => {
  it('RN-01 e RN-60: quem cria é o organizador e, se vai jogar, já está confirmado', () => {
    expect(criar()).toEqual(partidaDeTeste());
  });

  it('RN-60: se não vai jogar, não ocupa vaga, e a posição é ignorada', () => {
    expect(criar({ organizadorJoga: false, posicoes: [] }).confirmados).toEqual([]);
    expect(criar({ organizadorJoga: false, posicoes: ['resto'] }).confirmados).toEqual([]);
  });

  it('RN-109: quem vai jogar numa partida que pede posição precisa marcar a dele', () => {
    recusa({ posicoes: [] }, 'POSICAO_INVALIDA');

    const rodizio = { jeitoDeJogar: 'rodizio', usaLibero: null, posicoes: [] } as const;
    expect(criar({ ...rodizio, posicoes: [] }).confirmados).toEqual([
      { pessoaId: 'pessoa-1', posicoes: [], desde: AGORA },
    ]);
  });

  it('os campos opcionais podem ficar vazios', () => {
    const partida = criar({ outrasRegras: ' ', preco: '', orientacoes: '', nivel: null });

    expect(partida).toMatchObject({
      outrasRegras: null,
      precoCentavos: null,
      orientacoes: null,
      nivel: null,
    });
  });

  describe('local (RN-57)', () => {
    it('sem quadra reservada, fica a definir', () => {
      expect(criar({ local: null }).local).toBeNull();
    });

    it('com quadra, precisa do nome, e o endereço é opcional (D-93)', () => {
      expect(criar({ local: { quadra: ' Arena ', endereco: ' ' } }).local).toEqual({
        quadra: 'Arena',
        endereco: null,
      });
      recusa({ local: { quadra: '  ', endereco: 'Rua Exemplo' } }, 'QUADRA_INVALIDA');
    });
  });

  describe('horário', () => {
    it.each([
      ['ilegível', { data: '24/12' }, 'HORARIO_INVALIDO'],
      ['no passado', { data: '2026-12-18' }, 'HORARIO_PASSADO'],
      ['exatamente agora', { data: '2026-12-19', hora: '09:00' }, 'HORARIO_PASSADO'],
      ['mais de 1 ano à frente', { data: '2027-12-20' }, 'DATA_LONGE'],
    ])('%s é recusado', (_nome, mudancas, codigo) => {
      recusa(mudancas, codigo);
    });

    it('até 1 ano à frente é aceito', () => {
      expect(criar({ data: '2027-12-19', hora: '09:00' }).inicio).toEqual(
        new Date('2027-12-19T12:00:00Z'),
      );
    });
  });

  describe('limites (RN-121)', () => {
    it.each([
      [{ duracaoMin: 29 }, 'DURACAO_INVALIDA'],
      [{ duracaoMin: 481 }, 'DURACAO_INVALIDA'],
      [{ duracaoMin: 90.5 }, 'DURACAO_INVALIDA'],
      [{ vagas: 1, minimo: 1 }, 'VAGAS_INVALIDAS'],
      [{ vagas: 41 }, 'VAGAS_INVALIDAS'],
      [{ vagas: 12.5 }, 'VAGAS_INVALIDAS'],
      [{ vagas: Number.NaN }, 'VAGAS_INVALIDAS'],
      [{ minimo: 1 }, 'MINIMO_INVALIDO'],
      [{ minimo: 13 }, 'MINIMO_INVALIDO'],
      [{ minimo: 9.5 }, 'MINIMO_INVALIDO'],
      [{ outrasRegras: 'a'.repeat(501) }, 'TEXTO_LONGO'],
      [{ orientacoes: 'a'.repeat(1001) }, 'TEXTO_LONGO'],
      [{ local: { quadra: 'a'.repeat(81), endereco: '' } }, 'TEXTO_LONGO'],
      [{ local: { quadra: 'Arena', endereco: 'a'.repeat(201) } }, 'TEXTO_LONGO'],
    ])('recusa %.60j', (mudancas, codigo) => {
      recusa(mudancas, codigo);
    });

    it('os limites exatos são aceitos', () => {
      expect(criar({ duracaoMin: 30, vagas: 2, minimo: 2 })).toMatchObject({ vagas: 2 });
      expect(criar({ duracaoMin: 480, vagas: 40, minimo: 40 })).toMatchObject({ vagas: 40 });
    });
  });

  describe('prazos', () => {
    it('em horas antes do jogo, ou com data e hora', () => {
      const partida = criar({
        prazoParaFechar: { horasAntes: 48 },
        prazoParaDesistir: { data: '2026-12-24', hora: '12:30' },
      });

      expect(partida.prazoParaFechar).toEqual(new Date('2026-12-22T23:00:00Z'));
      expect(partida.prazoParaDesistir).toEqual(new Date('2026-12-24T15:30:00Z'));
    });

    it.each([
      ['vencido', { data: '2026-12-19', hora: '08:59' }],
      ['igual a agora', { data: '2026-12-19', hora: '09:00' }],
      ['no início do jogo', { horasAntes: 0 }],
      ['depois do início', { data: '2026-12-24', hora: '20:01' }],
      ['horas negativas', { horasAntes: -1 }],
      ['horas demais', { horasAntes: 1e300 }],
      ['ilegível', { data: 'amanhã', hora: '12:00' }],
    ])('%s é recusado', (_nome, prazo) => {
      recusa({ prazoParaFechar: prazo }, 'PRAZO_PARA_FECHAR_INVALIDO');
      recusa({ prazoParaDesistir: prazo }, 'PRAZO_PARA_DESISTIR_INVALIDO');
    });
  });

  it('opções que não combinam são um erro do programa, e não da pessoa', () => {
    expect(() => criar({ formato: '2x2' })).toThrow('Opções do jogo que não combinam');
  });
});
