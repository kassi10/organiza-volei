import { codigosDeLogin } from '../../src/adaptadores/saida/postgres/esquema/codigos-de-login.js';
import { AgendaPostgres } from '../../src/adaptadores/saida/postgres/agenda-postgres.js';
import { CodigosPostgres } from '../../src/adaptadores/saida/postgres/codigos-postgres.js';
import { PessoasPostgres } from '../../src/adaptadores/saida/postgres/pessoas-postgres.js';
import { SessoesPostgres } from '../../src/adaptadores/saida/postgres/sessoes-postgres.js';
import { TransacaoPostgres } from '../../src/adaptadores/saida/postgres/transacao-postgres.js';
import { SegredosDoNode } from '../../src/adaptadores/saida/segredos/segredos-do-node.js';
import { AbrirSessao } from '../../src/aplicacao/login/abrir-sessao.js';
import { ConcluirLogin } from '../../src/aplicacao/login/concluir-login.js';
import { EntrarComCodigo } from '../../src/aplicacao/login/entrar-com-codigo.js';
import { PedirCodigo } from '../../src/aplicacao/login/pedir-codigo.js';
import { EmailFalso } from '../fakes/email-falso.js';
import { RelogioFalso } from '../fakes/relogio-falso.js';
import { type BancoDeTeste, iniciarBancoDeTeste } from './banco-de-teste.js';

const ANA = 'ana@exemplo.com';

describe('Código de login com o Postgres', () => {
  let teste: BancoDeTeste;
  let relogio: RelogioFalso;
  let email: EmailFalso;
  let codigos: CodigosPostgres;
  let pedirCodigo: PedirCodigo;
  let entrarComCodigo: EntrarComCodigo;

  beforeAll(async () => {
    teste = await iniciarBancoDeTeste();
  });

  afterAll(async () => {
    await teste?.parar();
  });

  beforeEach(async () => {
    await teste.limpar();
    relogio = new RelogioFalso('2026-12-19T12:00:00Z');
    email = new EmailFalso();
    codigos = new CodigosPostgres(teste.banco);
    const transacao = new TransacaoPostgres(teste.banco);
    const segredos = new SegredosDoNode('s'.repeat(32));
    const pessoas = new PessoasPostgres(teste.banco);
    const sessoes = new SessoesPostgres(teste.banco);
    const abrirSessao = new AbrirSessao({ relogio, sessoes, segredos });
    const concluirLogin = new ConcluirLogin({ relogio, pessoas, segredos, abrirSessao });
    const agenda = new AgendaPostgres(teste.banco);
    pedirCodigo = new PedirCodigo({ relogio, transacao, codigos, segredos, agenda, envio: email });
    entrarComCodigo = new EntrarComCodigo({ relogio, transacao, codigos, segredos, concluirLogin });
  });

  const todos = () => teste.banco.atual().select().from(codigosDeLogin);
  const pedir = (para = ANA) => pedirCodigo.executar({ email: para, ip: '203.0.113.7' });
  const entrar = (codigo: string) => entrarComCodigo.executar({ email: ANA, codigo });

  it('cinco erros gastam o código no banco de verdade', async () => {
    await pedir();
    const errado = email.ultimoCodigo() === '000000' ? '111111' : '000000';

    for (let i = 0; i < 5; i++) {
      await expect(entrar(errado)).rejects.toThrow(
        expect.objectContaining({ codigo: 'CODIGO_ERRADO' }),
      );
    }

    expect(await todos()).toEqual([expect.objectContaining({ tentativas: 5 })]);
    await expect(entrar(email.ultimoCodigo())).rejects.toThrow(
      expect.objectContaining({ codigo: 'CODIGO_VENCIDO' }),
    );
  });

  it('dez pedidos ao mesmo tempo para o mesmo e-mail enviam um código só', async () => {
    const pedidos = await Promise.allSettled(Array.from({ length: 10 }, () => pedir()));

    expect(pedidos.filter(({ status }) => status === 'fulfilled')).toHaveLength(1);
    expect(email.enviados).toHaveLength(1);
    expect(await todos()).toHaveLength(1);
  });

  it('o mesmo código enviado duas vezes ao mesmo tempo entra uma vez só', async () => {
    await pedir();
    const codigo = email.ultimoCodigo();

    const entradas = await Promise.allSettled([entrar(codigo), entrar(codigo)]);

    expect(entradas.map(({ status }) => status).sort()).toEqual(['fulfilled', 'rejected']);
  });

  it('conta por e-mail, por IP e no total, só depois do instante pedido', async () => {
    const guardar = (para: string, hashDoIp: string, criadoEm: string) =>
      codigos.guardar({
        email: para,
        hash: 'hash',
        hashDoIp,
        criadoEm: new Date(criadoEm),
        expiraEm: new Date('2026-12-19T13:00:00Z'),
      });
    await guardar(ANA, 'ip-1', '2026-12-19T11:00:00Z');
    await guardar(ANA, 'ip-2', '2026-12-19T11:30:00Z');
    await guardar('bia@exemplo.com', 'ip-2', '2026-12-19T11:40:00Z');

    const desde = new Date('2026-12-19T11:00:00Z');
    expect(await codigos.contar({ desde })).toBe(2);
    expect(await codigos.contar({ desde, email: ANA })).toBe(1);
    expect(await codigos.contar({ desde, hashDoIp: 'ip-2' })).toBe(2);
  });

  it('o código certo do último pedido entra, e o esquecido perde os dados', async () => {
    await pedir();
    relogio.avancarMinutos(2);
    await pedir();

    expect(await entrar(email.ultimoCodigo())).toMatchObject({ situacao: 'cadastro' });

    for (const { id } of await todos()) {
      await codigos.esquecer(id);
    }
    expect(await todos()).toEqual([
      expect.objectContaining({ email: null, hash: null, hashDoIp: null, usadoEm: null }),
      expect.objectContaining({
        email: null,
        hash: null,
        hashDoIp: null,
        usadoEm: relogio.agora(),
      }),
    ]);
  });

  it('apagar tira o código', async () => {
    await pedir();
    const [{ id }] = await todos();

    await codigos.apagar(id);

    expect(await todos()).toEqual([]);
  });
});
