import { participacaoDeTeste } from '../../../test/fakes/participacao-de-teste.js';
import { partidaDeTeste } from '../../../test/fakes/partida-de-teste.js';
import { aprovar } from './responder.js';
import { cancelarConvite, convidar, ehOferta, oferecerVaga } from './convidar.js';
import { pedir } from './pedir.js';
import { desistir, podeRemover, quemAssume, remover } from './sair-da-vaga.js';

const [ANA, BIA, CAIO, DUDA] = ['pessoa-1', 'pessoa-2', 'pessoa-3', 'pessoa-4'];
const AGORA = new Date('2026-12-20T12:00:00Z');
const PRAZO = new Date('2026-12-23T23:00:00Z');
const INICIO = new Date('2026-12-24T23:00:00Z');
const erro = (codigo: string) => expect.objectContaining({ codigo });
const partida = partidaDeTeste();
const confirmada = participacaoDeTeste({ situacao: 'confirmado', desde: AGORA });
const naFila = (pessoaId: string, hora: number) =>
  participacaoDeTeste({
    pessoaId,
    situacao: 'espera',
    pedidoEm: new Date(Date.UTC(2026, 11, 19, hora)),
  });

describe('desistir (RN-47)', () => {
  it('até o prazo não fica registro, e depois dele é desistência tardia', () => {
    expect(desistir(partida, confirmada, PRAZO).situacao).toBe('desistiu');
    const depois = new Date(PRAZO.getTime() + 1);
    expect(desistir(partida, confirmada, depois).situacao).toBe('desistiu-tarde');
  });

  it('repetir não muda nada, nem depois do prazo', () => {
    const saiu = desistir(partida, confirmada, AGORA);
    expect(desistir(partida, saiu, INICIO)).toBe(saiu);
  });

  it('só quem está confirmado, e antes de o jogo começar', () => {
    expect(() => desistir(partida, null, AGORA)).toThrow(erro('NAO_PARTICIPA'));
    expect(() => desistir(partida, participacaoDeTeste(), AGORA)).toThrow(erro('NAO_PARTICIPA'));
    expect(() => desistir(partida, confirmada, INICIO)).toThrow(erro('PARTIDA_JA_COMECOU'));
  });

  it('quem desistiu pode pedir de novo (RN-34)', () => {
    const saiu = desistir(partida, confirmada, AGORA);
    const pedido = pedir(partida, saiu, BIA, { posicoes: ['central'], mensagem: '' }, AGORA);
    expect(pedido).toMatchObject({ situacao: 'pendente', desde: null });
  });
});

describe('quem assume a organização (RN-81)', () => {
  const entrou = (pessoaId: string, mudancas: object) =>
    participacaoDeTeste({ pessoaId, situacao: 'confirmado', desde: AGORA, ...mudancas });
  const confirmadas = [
    entrou(ANA, { pedidoEm: null, desde: new Date(0) }),
    entrou(BIA, { pedidoEm: new Date('2026-12-19T15:00:00Z') }),
    entrou(CAIO, { pedidoEm: null, convidadoEm: new Date('2026-12-19T14:00:00Z') }),
  ];

  it('o co-organizador mais antigo, mesmo sem jogar', () => {
    const coOrganizadores = [
      { pessoaId: DUDA, desde: AGORA },
      { pessoaId: BIA, desde: PRAZO },
    ];
    expect(quemAssume({ ...partida, coOrganizadores }, confirmadas)).toBe(DUDA);
  });

  it('sem ele, quem pediu ou foi chamado primeiro', () => {
    expect(quemAssume(partida, confirmadas)).toBe(CAIO);
  });

  it('ninguém, se só o organizador está na partida', () => {
    expect(quemAssume(partida, confirmadas.slice(0, 1))).toBeNull();
  });
});

describe('remover (RN-22, RN-68 e RN-84)', () => {
  const comAjuda = partidaDeTeste({
    coOrganizadores: [
      { pessoaId: BIA, desde: AGORA },
      { pessoaId: CAIO, desde: AGORA },
    ],
  });

  it.each([
    ['o admin remove quem joga', BIA, DUDA, true],
    ['o organizador remove um co-organizador', ANA, BIA, true],
    ['um co-organizador não remove o outro', BIA, CAIO, false],
    ['ninguém remove o organizador', BIA, ANA, false],
    ['ninguém remove a si mesmo', BIA, BIA, false],
    ['quem não organiza não remove', DUDA, 'pessoa-5', false],
  ])('%s', (_nome, quem, pessoaId, pode) => {
    expect(podeRemover(comAjuda, pessoaId, quem)).toBe(pode);
  });

  it('tira da vaga e da fila, e a pessoa não pode pedir de novo', () => {
    const removida = remover(partida, confirmada, ANA, AGORA);
    expect(removida.situacao).toBe('removido');
    expect(remover(partida, naFila(BIA, 13), ANA, AGORA).situacao).toBe('removido');
    expect(remover(partida, removida, ANA, AGORA)).toBe(removida);
    const dados = { posicoes: ['central' as const], mensagem: '' };
    expect(() => pedir(partida, removida, BIA, dados, AGORA)).toThrow(
      erro('NAO_PODE_PEDIR_DE_NOVO'),
    );
  });

  it('só volta se um admin convidar', () => {
    const removida = remover(partida, confirmada, ANA, AGORA);
    const [volta] = convidar(partida, new Map([[BIA, removida]]), [BIA], ANA, AGORA);
    expect(volta.situacao).toBe('convidado');
  });

  it('recusa quem não pode, quem já saiu e o jogo começado', () => {
    expect(() => remover(partida, confirmada, CAIO, AGORA)).toThrow(erro('SO_QUEM_ORGANIZA'));
    expect(() =>
      remover(comAjuda, participacaoDeTeste({ ...confirmada, pessoaId: CAIO }), BIA, AGORA),
    ).toThrow(erro('NAO_PODE_REMOVER'));
    expect(() => remover(partida, null, ANA, AGORA)).toThrow(erro('NAO_ESTA_MAIS_NA_PARTIDA'));
    expect(() => remover(partida, confirmada, ANA, INICIO)).toThrow(erro('PARTIDA_JA_COMECOU'));
  });
});

describe('a vaga é da fila (D-122)', () => {
  const comUma = partidaDeTeste({ vagas: 2 });
  const fila = [naFila(BIA, 13), naFila(CAIO, 14)];

  it('oferece ao primeiro, que guarda o lugar e a conta dos convites', () => {
    const oferta = oferecerVaga(comUma, fila[0], fila, ANA, AGORA);
    expect(oferta).toEqual({
      ...fila[0],
      situacao: 'convidado',
      convidadoPor: ANA,
      convidadoEm: AGORA,
    });
    expect(ehOferta(oferta)).toBe(true);
    expect(cancelarConvite(comUma, oferta, ANA, AGORA)).toEqual(fila[0]);
  });

  it('dois toques não chamam duas pessoas', () => {
    const oferta = oferecerVaga(comUma, fila[0], fila, ANA, AGORA);
    expect(oferecerVaga(comUma, oferta, [fila[1]], ANA, AGORA)).toBe(oferta);
  });

  it('só o primeiro, só com vaga e só por quem organiza', () => {
    expect(() => oferecerVaga(comUma, fila[1], fila, ANA, AGORA)).toThrow(erro('FILA_MUDOU'));
    expect(() => oferecerVaga(comUma, null, fila, ANA, AGORA)).toThrow(erro('FILA_MUDOU'));
    const cheia = partidaDeTeste({ vagas: 1 });
    expect(() => oferecerVaga(cheia, fila[0], fila, ANA, AGORA)).toThrow(erro('SEM_VAGA'));
    expect(() => oferecerVaga(comUma, fila[0], fila, BIA, AGORA)).toThrow(erro('SO_QUEM_ORGANIZA'));
  });

  it('aprovar e convidar só usam o que sobra da fila', () => {
    const pedido = participacaoDeTeste({ pessoaId: DUDA });
    expect(aprovar(comUma, [pedido], ANA, AGORA, 1)[0].situacao).toBe('espera');
    expect(aprovar(comUma, [pedido], ANA, AGORA, 0)[0].situacao).toBe('confirmado');
    expect(() => convidar(comUma, new Map(), [DUDA], ANA, AGORA, 1)).toThrow(erro('VAGAS_DA_FILA'));
  });
});
