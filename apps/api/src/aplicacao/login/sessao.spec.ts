import { pessoaDeTeste } from '../../../test/fakes/pessoa-de-teste.js';
import { PessoasEmMemoria } from '../../../test/fakes/pessoas-em-memoria.js';
import { RelogioFalso } from '../../../test/fakes/relogio-falso.js';
import { SessoesEmMemoria } from '../../../test/fakes/sessoes-em-memoria.js';
import { SegredosDoNode } from '../../adaptadores/saida/segredos/segredos-do-node.js';
import { AbrirSessao } from './abrir-sessao.js';
import { IdentificarSessao } from './identificar-sessao.js';
import { Sair } from './sair.js';

describe('Sessão', () => {
  let relogio: RelogioFalso;
  let sessoes: SessoesEmMemoria;
  let abrir: AbrirSessao;
  let identificar: IdentificarSessao;
  let sair: Sair;
  let pessoaId: string;

  beforeEach(async () => {
    relogio = new RelogioFalso('2026-01-01T12:00:00Z');
    sessoes = new SessoesEmMemoria();
    const pessoas = new PessoasEmMemoria();
    const segredos = new SegredosDoNode('s'.repeat(32));
    abrir = new AbrirSessao({ relogio, sessoes, segredos });
    identificar = new IdentificarSessao({ relogio, sessoes, segredos, pessoas });
    sair = new Sair({ sessoes, segredos });
    pessoaId = (await pessoas.criar(pessoaDeTeste()))!.id;
  });

  it('a sessão dura 90 dias sem uso', async () => {
    const token = await abrir.executar(pessoaId);

    relogio.definir('2026-04-01T12:00:00Z');
    expect(await identificar.executar(token)).toBeNull();

    relogio.definir('2026-04-01T11:59:00Z');
    expect(await identificar.executar(token)).toMatchObject({ id: pessoaId });
  });

  it('usar a sessão renova os 90 dias, no máximo uma vez por dia', async () => {
    const token = await abrir.executar(pessoaId);

    relogio.definir('2026-01-02T11:00:00Z');
    await identificar.executar(token);
    expect(sessoes.todas[0].expiraEm).toEqual(new Date('2026-04-01T12:00:00Z'));

    relogio.definir('2026-01-02T13:00:00Z');
    await identificar.executar(token);
    expect(sessoes.todas[0].expiraEm).toEqual(new Date('2026-04-02T13:00:00Z'));
  });

  it('depois de sair, o token não vale mais, e as outras sessões continuam', async () => {
    const celular = await abrir.executar(pessoaId);
    const computador = await abrir.executar(pessoaId);

    await sair.executar(celular);

    expect(await identificar.executar(celular)).toBeNull();
    expect(await identificar.executar(computador)).toMatchObject({ id: pessoaId });
  });

  it.each(['', 'desconhecido'])('o token %j devolve null', async (token) => {
    await abrir.executar(pessoaId);

    expect(await identificar.executar(token)).toBeNull();
  });

  it('entrar de novo apaga as sessões vencidas da pessoa', async () => {
    await abrir.executar(pessoaId);
    relogio.definir('2026-05-01T12:00:00Z');

    await abrir.executar(pessoaId);

    expect(sessoes.todas).toHaveLength(1);
  });

  it('guarda o token só como hash', async () => {
    const token = await abrir.executar(pessoaId);

    expect(JSON.stringify(sessoes.todas)).not.toContain(token);
  });
});
