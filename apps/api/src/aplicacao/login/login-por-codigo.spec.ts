import { AgendaFalsa } from '../../../test/fakes/agenda-falsa.js';
import { CodigosEmMemoria } from '../../../test/fakes/codigos-em-memoria.js';
import { EmailFalso } from '../../../test/fakes/email-falso.js';
import { pessoaDeTeste } from '../../../test/fakes/pessoa-de-teste.js';
import { PessoasEmMemoria } from '../../../test/fakes/pessoas-em-memoria.js';
import { RelogioFalso } from '../../../test/fakes/relogio-falso.js';
import { SessoesEmMemoria } from '../../../test/fakes/sessoes-em-memoria.js';
import { TransacaoFalsa } from '../../../test/fakes/transacao-falsa.js';
import { SegredosDoNode } from '../../adaptadores/saida/segredos/segredos-do-node.js';
import { AbrirSessao } from './abrir-sessao.js';
import { ConcluirLogin } from './concluir-login.js';
import { EntrarComCodigo } from './entrar-com-codigo.js';
import { EsquecerCodigo } from './esquecer-codigo.js';
import { PedirCodigo } from './pedir-codigo.js';

const ANA = 'ana@exemplo.com';

describe('Login com código por e-mail (D-30)', () => {
  let relogio: RelogioFalso;
  let transacao: TransacaoFalsa;
  let codigos: CodigosEmMemoria;
  let pessoas: PessoasEmMemoria;
  let agenda: AgendaFalsa;
  let email: EmailFalso;
  let segredos: SegredosDoNode;
  let pedirCodigo: PedirCodigo;
  let entrarComCodigo: EntrarComCodigo;

  beforeEach(() => {
    relogio = new RelogioFalso('2026-12-19T12:00:00Z');
    transacao = new TransacaoFalsa();
    codigos = new CodigosEmMemoria();
    pessoas = new PessoasEmMemoria();
    agenda = new AgendaFalsa();
    email = new EmailFalso();
    segredos = new SegredosDoNode('s'.repeat(32));
    const abrirSessao = new AbrirSessao({ relogio, sessoes: new SessoesEmMemoria(), segredos });
    const concluirLogin = new ConcluirLogin({ relogio, pessoas, segredos, abrirSessao });
    pedirCodigo = new PedirCodigo({ relogio, transacao, codigos, segredos, agenda, envio: email });
    entrarComCodigo = new EntrarComCodigo({
      relogio,
      transacao,
      codigos,
      segredos,
      concluirLogin,
    });
  });

  const pedir = (para = ANA, ip = '203.0.113.7') => pedirCodigo.executar({ email: para, ip });
  const entrar = (codigo: string, de = ANA) => entrarComCodigo.executar({ email: de, codigo });
  const erro = (codigo: string) => expect.objectContaining({ codigo });
  const codigoErrado = () => (email.ultimoCodigo() === '000000' ? '111111' : '000000');

  describe('pedir', () => {
    it('envia um código de 6 dígitos', async () => {
      await pedir(' Ana@Exemplo.com ');

      const [enviado] = email.enviados;
      const codigo = email.ultimoCodigo();
      expect(codigo).toMatch(/^\d{6}$/);
      expect(enviado.para).toBe(ANA);
      expect(enviado.assunto).toBe(`${codigo} é o seu código do Voleka`);
      for (const corpo of [enviado.texto, enviado.html]) {
        expect(corpo).toContain(codigo);
        expect(corpo).toContain('vale por 10 minutos');
        expect(corpo).toContain('Se não foi você, ignore este e-mail');
      }
    });

    it('guarda só os hashes do código e do IP', async () => {
      await pedir();

      const guardado = JSON.stringify(codigos.todos);
      expect(guardado).not.toContain(email.ultimoCodigo());
      expect(guardado).not.toContain('203.0.113.7');
    });

    it('o e-mail sai depois de salvar', async () => {
      let salvoAntes = false;
      email.antesDeEnviar = () => {
        salvoAntes = !transacao.aberta && codigos.todos.length === 1;
      };

      await pedir();

      expect(salvoAntes).toBe(true);
    });

    it('recusa um e-mail que não existe', async () => {
      await expect(pedir('ana')).rejects.toThrow(erro('EMAIL_INVALIDO'));
      expect(email.enviados).toHaveLength(0);
    });

    it('se o envio falha, a pessoa pode pedir de novo na hora', async () => {
      const registro = vi.spyOn(console, 'error').mockImplementation(() => {});
      email.antesDeEnviar = () => {
        throw new Error('Brevo respondeu 500');
      };
      await expect(pedir()).rejects.toThrow(erro('EMAIL_NAO_ENVIADO'));
      expect(codigos.todos).toHaveLength(0);
      expect(registro).toHaveBeenCalledWith(expect.stringContaining('Brevo respondeu 500'));
      registro.mockRestore();

      email.antesDeEnviar = () => {};
      await pedir();
      expect(email.enviados).toHaveLength(1);
    });
  });

  describe('limites', () => {
    it('um por minuto para o mesmo e-mail', async () => {
      await pedir();

      relogio.definir('2026-12-19T12:00:59Z');
      await expect(pedir()).rejects.toThrow(erro('AGUARDE_PARA_REENVIAR'));

      relogio.definir('2026-12-19T12:01:00Z');
      await pedir();
      expect(email.enviados).toHaveLength(2);
    });

    it('cinco por hora para o mesmo e-mail', async () => {
      for (let i = 0; i < 5; i++) {
        await pedir();
        relogio.avancarMinutos(2);
      }
      await expect(pedir()).rejects.toThrow(erro('MUITOS_CODIGOS'));

      relogio.definir('2026-12-19T13:00:00Z');
      await pedir();
    });

    it('trinta por hora do mesmo IP', async () => {
      for (let i = 0; i < 30; i++) {
        await pedir(`pessoa${i}@exemplo.com`);
      }
      await expect(pedir()).rejects.toThrow(erro('MUITOS_CODIGOS'));

      await pedir(ANA, '203.0.113.8');
    });

    it('dez em 24 horas para o mesmo e-mail', async () => {
      for (let i = 0; i < 10; i++) {
        await pedir();
        relogio.avancarMinutos(20);
      }
      await expect(pedir()).rejects.toThrow(erro('MUITOS_CODIGOS_HOJE'));

      relogio.definir('2026-12-20T12:00:00Z');
      await pedir();
    });

    it('sessenta em 24 horas do mesmo IP, para uma pessoa só não acabar com a cota de todos', async () => {
      for (let i = 0; i < 60; i++) {
        await pedir(`pessoa${i}@exemplo.com`);
        relogio.avancarMinutos(3);
      }
      await expect(pedir()).rejects.toThrow(erro('MUITOS_CODIGOS_HOJE'));

      await pedir(ANA, '203.0.113.8');
    });

    it('duzentos em 24 horas no total', async () => {
      for (let i = 0; i < 200; i++) {
        await pedir(`pessoa${i}@exemplo.com`, `203.0.113.${i}`);
      }
      await expect(pedir(ANA, '198.51.100.1')).rejects.toThrow(erro('EMAIL_LOTADO'));

      relogio.definir('2026-12-20T12:00:00Z');
      await pedir(ANA, '198.51.100.1');
    });
  });

  describe('entrar', () => {
    it('código certo de quem tem conta entra', async () => {
      const ana = await pessoas.criar(pessoaDeTeste());
      await pedir();

      expect(await entrar(email.ultimoCodigo())).toEqual({
        situacao: 'dentro',
        token: expect.any(String),
        pessoa: ana,
      });
    });

    it('código certo de quem não tem conta vai para o cadastro, por 30 minutos', async () => {
      await pedir();

      const resultado = await entrar(email.ultimoCodigo(), ' Ana@Exemplo.com');

      expect(resultado).toEqual({
        situacao: 'cadastro',
        tokenDeCadastro: expect.any(String),
        nomeSugerido: null,
      });
      const { tokenDeCadastro } = resultado as { tokenDeCadastro: string };
      const dados = { email: ANA, googleSub: null, nomeSugerido: null };
      expect(segredos.abrirCadastro(tokenDeCadastro, new Date('2026-12-19T12:29:59Z'))).toEqual(
        dados,
      );
      expect(segredos.abrirCadastro(tokenDeCadastro, new Date('2026-12-19T12:30:00Z'))).toBeNull();
    });

    it('aceita o código com espaços', async () => {
      await pedir();
      const codigo = email.ultimoCodigo();

      expect(await entrar(` ${codigo.slice(0, 3)} ${codigo.slice(3)} `)).toMatchObject({
        situacao: 'cadastro',
      });
    });

    it('o código vale 10 minutos', async () => {
      await pedir();

      relogio.definir('2026-12-19T12:10:00Z');
      await expect(entrar(email.ultimoCodigo())).rejects.toThrow(erro('CODIGO_VENCIDO'));

      relogio.definir('2026-12-19T12:09:59Z');
      expect(await entrar(email.ultimoCodigo())).toMatchObject({ situacao: 'cadastro' });
    });

    it('o código só serve uma vez', async () => {
      await pedir();
      await entrar(email.ultimoCodigo());

      await expect(entrar(email.ultimoCodigo())).rejects.toThrow(erro('CODIGO_VENCIDO'));
    });

    it('pedir outro código invalida o anterior', async () => {
      await pedir();
      const anterior = email.ultimoCodigo();
      relogio.avancarMinutos(1);
      do {
        relogio.avancarMinutos(61);
        await pedir();
      } while (email.ultimoCodigo() === anterior);

      await expect(entrar(anterior)).rejects.toThrow(erro('CODIGO_ERRADO'));
      expect(await entrar(email.ultimoCodigo())).toMatchObject({ situacao: 'cadastro' });
    });

    it('depois de 5 erros, nem o código certo entra', async () => {
      await pedir();
      for (let i = 0; i < 5; i++) {
        await expect(entrar(codigoErrado())).rejects.toThrow(erro('CODIGO_ERRADO'));
      }

      await expect(entrar(email.ultimoCodigo())).rejects.toThrow(erro('CODIGO_VENCIDO'));
    });

    it.each(['', '48291', '4829130'])(
      'código incompleto (%j) não gasta uma das 5 tentativas',
      async (incompleto) => {
        await pedir();
        for (let i = 0; i < 5; i++) {
          await expect(entrar(incompleto)).rejects.toThrow(erro('CODIGO_ERRADO'));
        }

        expect(await entrar(email.ultimoCodigo())).toMatchObject({ situacao: 'cadastro' });
      },
    );

    it('o código de uma pessoa não serve para outra', async () => {
      await pedir();

      await expect(entrar(email.ultimoCodigo(), 'bia@exemplo.com')).rejects.toThrow(
        erro('CODIGO_VENCIDO'),
      );
    });
  });

  it('24 horas depois, o código é esquecido, e ficam só as datas (D-36)', async () => {
    await pedir();
    const [tarefa] = agenda.tarefas;
    expect(tarefa).toMatchObject({
      tipo: 'esquecer-codigo',
      venceEm: new Date('2026-12-20T12:00:00Z'),
    });

    const esquecer = new EsquecerCodigo(codigos);
    expect(esquecer.tipo).toBe('esquecer-codigo');
    await esquecer.executar(tarefa.dados!);

    expect(codigos.todos).toEqual([
      expect.objectContaining({
        email: null,
        hash: null,
        hashDoIp: null,
        criadoEm: new Date('2026-12-19T12:00:00Z'),
      }),
    ]);
  });
});
