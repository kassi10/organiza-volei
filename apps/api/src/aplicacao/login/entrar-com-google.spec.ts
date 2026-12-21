import { GoogleFalso } from '../../../test/fakes/google-falso.js';
import { pessoaDeTeste } from '../../../test/fakes/pessoa-de-teste.js';
import { PessoasEmMemoria } from '../../../test/fakes/pessoas-em-memoria.js';
import { RelogioFalso } from '../../../test/fakes/relogio-falso.js';
import { SessoesEmMemoria } from '../../../test/fakes/sessoes-em-memoria.js';
import { TransacaoFalsa } from '../../../test/fakes/transacao-falsa.js';
import { SegredosDoNode } from '../../adaptadores/saida/segredos/segredos-do-node.js';
import { AbrirSessao } from './abrir-sessao.js';
import { ConcluirLogin } from './concluir-login.js';
import { EntrarComGoogle } from './entrar-com-google.js';

describe('EntrarComGoogle (D-13)', () => {
  let google: GoogleFalso;
  let pessoas: PessoasEmMemoria;
  let sessoes: SessoesEmMemoria;
  let segredos: SegredosDoNode;
  let relogio: RelogioFalso;
  let entrar: EntrarComGoogle;

  beforeEach(() => {
    google = new GoogleFalso();
    pessoas = new PessoasEmMemoria();
    sessoes = new SessoesEmMemoria();
    segredos = new SegredosDoNode('s'.repeat(32));
    relogio = new RelogioFalso('2026-12-19T12:00:00Z');
    const abrirSessao = new AbrirSessao({ relogio, sessoes, segredos });
    const concluirLogin = new ConcluirLogin({ relogio, pessoas, segredos, abrirSessao });
    const transacao = new TransacaoFalsa();
    entrar = new EntrarComGoogle({ google, pessoas, transacao, concluirLogin });
  });

  const erro = (codigo: string) => expect.objectContaining({ codigo });

  it('quem já entrou com este Google entra, mesmo se o e-mail dele mudou', async () => {
    const ana = await pessoas.criar(pessoaDeTeste({ googleSub: 'google-ana' }));
    google.aceitar('credencial', { email: 'novo@empresa.com', emailGarantido: false });

    expect(await entrar.executar('credencial')).toEqual({
      situacao: 'dentro',
      token: expect.any(String),
      pessoa: ana,
    });
  });

  it('conta criada por e-mail é ligada ao Google quando ele garante o endereço', async () => {
    const ana = await pessoas.criar(pessoaDeTeste({ email: 'ana@gmail.com' }));
    google.aceitar('credencial', { email: 'Ana@Gmail.com' });

    expect(await entrar.executar('credencial')).toMatchObject({
      situacao: 'dentro',
      pessoa: { id: ana!.id, googleSub: 'google-ana' },
    });
    expect(await pessoas.porId(ana!.id)).toMatchObject({ googleSub: 'google-ana' });
  });

  it('se o endereço trocou de dono no Google, vale a conta Google de agora', async () => {
    const ana = await pessoas.criar(
      pessoaDeTeste({ email: 'ana@empresa.com', googleSub: 'google-antigo' }),
    );
    google.aceitar('credencial', { email: 'ana@empresa.com' });

    await entrar.executar('credencial');

    expect(await pessoas.porId(ana!.id)).toMatchObject({ googleSub: 'google-ana' });
  });

  it.each([true, false])(
    'sem garantia do endereço, pede o código (com conta: %s), e nada é gravado (D-88)',
    async (temConta) => {
      if (temConta) {
        await pessoas.criar(pessoaDeTeste({ email: 'ana@empresa.com' }));
      }
      const antes = structuredClone(pessoas.todas);
      google.aceitar('credencial', { email: 'ana@empresa.com', emailGarantido: false });

      await expect(entrar.executar('credencial')).rejects.toThrow(erro('CONFIRME_POR_CODIGO'));

      expect(pessoas.todas).toEqual(antes);
      expect(sessoes.todas).toEqual([]);
    },
  );

  it('primeiro acesso vai para o cadastro com o nome preenchido', async () => {
    google.aceitar('credencial');

    const resultado = await entrar.executar('credencial');

    expect(resultado).toMatchObject({ situacao: 'cadastro', nomeSugerido: 'Ana Souza' });
    const { tokenDeCadastro } = resultado as { tokenDeCadastro: string };
    expect(segredos.abrirCadastro(tokenDeCadastro, relogio.agora())).toEqual({
      email: 'ana@gmail.com',
      googleSub: 'google-ana',
      nomeSugerido: 'Ana Souza',
    });
  });

  it('credencial recusada', async () => {
    await expect(entrar.executar('outra')).rejects.toThrow(erro('GOOGLE_RECUSADO'));
  });
});
