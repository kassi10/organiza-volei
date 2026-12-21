import { inscricaoDeTeste } from '../../../test/fakes/inscricao-de-teste.js';
import { InscricoesEmMemoria } from '../../../test/fakes/inscricoes-em-memoria.js';
import { RelogioFalso } from '../../../test/fakes/relogio-falso.js';
import { TransacaoFalsa } from '../../../test/fakes/transacao-falsa.js';
import { Aparelhos } from './aparelhos.js';

const [ANA, BIA] = ['pessoa-1', 'pessoa-2'];

describe('Aparelhos', () => {
  let relogio: RelogioFalso;
  let inscricoes: InscricoesEmMemoria;
  let aparelhos: Aparelhos;

  beforeEach(() => {
    relogio = new RelogioFalso('2026-12-19T12:00:00Z');
    inscricoes = new InscricoesEmMemoria();
    aparelhos = new Aparelhos({ relogio, inscricoes, transacao: new TransacaoFalsa() });
  });

  const donos = () => inscricoes.todas.map(({ pessoaId }) => pessoaId);

  it('o mesmo aparelho com outra pessoa troca de dono', async () => {
    await aparelhos.inscrever(ANA, inscricaoDeTeste());
    await aparelhos.inscrever(BIA, inscricaoDeTeste());
    expect(donos()).toEqual([BIA]);
  });

  it('uma pessoa não apaga o aparelho de outra', async () => {
    const { endereco } = inscricaoDeTeste();
    await aparelhos.inscrever(ANA, inscricaoDeTeste());
    await aparelhos.esquecer(BIA, endereco);
    expect(donos()).toEqual([ANA]);
    await aparelhos.esquecer(ANA, endereco);
    expect(donos()).toEqual([]);
  });

  it('guarda 10 por pessoa, e o que não aparece há mais tempo sai', async () => {
    await aparelhos.inscrever(BIA, inscricaoDeTeste('da-bia'));
    for (let i = 1; i <= 10; i++) {
      relogio.avancarMinutos(1);
      await aparelhos.inscrever(ANA, inscricaoDeTeste(`celular-${i}`));
    }
    relogio.avancarMinutos(1);
    await aparelhos.inscrever(ANA, inscricaoDeTeste('celular-1'));
    relogio.avancarMinutos(1);
    await aparelhos.inscrever(ANA, inscricaoDeTeste('celular-11'));

    const finais = inscricoes.todas.map(({ endereco }) => endereco.split('/').at(-1));
    expect(finais).toHaveLength(11);
    expect(finais).toEqual(expect.arrayContaining(['da-bia', 'celular-1', 'celular-11']));
    expect(finais).not.toContain('celular-2');
  });
});
