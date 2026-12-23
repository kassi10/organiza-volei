import { AgendaFalsa } from '../../../test/fakes/agenda-falsa.js';
import { EmailFalso } from '../../../test/fakes/email-falso.js';
import { EmailsDeAvisoEmMemoria } from '../../../test/fakes/emails-de-aviso-em-memoria.js';
import { inscricaoDeTeste } from '../../../test/fakes/inscricao-de-teste.js';
import { InscricoesEmMemoria } from '../../../test/fakes/inscricoes-em-memoria.js';
import { NotificacoesFalsas } from '../../../test/fakes/notificacoes-falsas.js';
import { participacaoDeTeste } from '../../../test/fakes/participacao-de-teste.js';
import { ParticipacoesEmMemoria } from '../../../test/fakes/participacoes-em-memoria.js';
import { partidaDeTeste } from '../../../test/fakes/partida-de-teste.js';
import { PartidasEmMemoria } from '../../../test/fakes/partidas-em-memoria.js';
import { pessoaDeTeste } from '../../../test/fakes/pessoa-de-teste.js';
import { PessoasEmMemoria } from '../../../test/fakes/pessoas-em-memoria.js';
import { RelogioFalso } from '../../../test/fakes/relogio-falso.js';
import { SinoEmMemoria } from '../../../test/fakes/sino-em-memoria.js';
import { TransacaoFalsa } from '../../../test/fakes/transacao-falsa.js';
import type { Partida } from '../../dominio/partida/partida.js';
import type { ExecutorDeTarefa } from '../portas/executor-de-tarefa.js';
import { MinhaParticipacao } from '../participacao/minha-participacao.js';
import { PedidosDaPartida } from '../participacao/pedidos-da-partida.js';
import { Avisos } from './avisos.js';
import { AvisosDosPedidos } from './avisos-dos-pedidos.js';
import { AvisarDosPedidos } from './avisar-dos-pedidos.js';
import { EnviarEmailDeAviso } from './enviar-email-de-aviso.js';
import { EnviarNotificacaoDeAviso } from './enviar-notificacao-de-aviso.js';
import { LembrarDosPedidos } from './lembrar-dos-pedidos.js';
import { MontarAviso } from './montar-aviso.js';

const [ANA, BIA, CAIO, DUDA] = ['pessoa-1', 'pessoa-2', 'pessoa-3', 'pessoa-4'];
const CODIGO = 'abcde23456';
const PEDIDO = { posicoes: ['central' as const], mensagem: 'Sou amiga do Bruno' };
const JOGO = 'Vôlei de quadra, qui 24/12';

describe('Avisos', () => {
  let relogio: RelogioFalso;
  let agenda: AgendaFalsa;
  let partidas: PartidasEmMemoria;
  let participacoes: ParticipacoesEmMemoria;
  let envio: EmailFalso;
  let emails: EmailsDeAvisoEmMemoria;
  let inscricoes: InscricoesEmMemoria;
  let notificacoes: NotificacoesFalsas;
  let sino: SinoEmMemoria;
  let minha: MinhaParticipacao;
  let pedidos: PedidosDaPartida;
  let executores: ExecutorDeTarefa[];

  beforeEach(async () => {
    relogio = new RelogioFalso('2026-12-19T12:00:00Z'); // 9h em Chapecó.
    agenda = new AgendaFalsa();
    partidas = new PartidasEmMemoria();
    participacoes = new ParticipacoesEmMemoria(partidas);
    envio = new EmailFalso();
    emails = new EmailsDeAvisoEmMemoria();
    const pessoas = new PessoasEmMemoria();
    for (const nome of ['Ana Souza', 'Bia Lima', 'Caio Reis', 'Duda Melo']) {
      const email = `${nome.split(' ')[0].toLowerCase()}@exemplo.com`;
      await pessoas.criar(pessoaDeTeste({ nome, email }));
    }
    await criar({ vagas: 3, minimo: 3 });

    inscricoes = new InscricoesEmMemoria();
    notificacoes = new NotificacoesFalsas();
    sino = new SinoEmMemoria();
    const avisos = new Avisos({ agenda, inscricoes, sino, comNotificacao: true });
    const deps = { agenda, partidas, participacoes, pessoas, avisos, relogio };
    const avisosDosPedidos = new AvisosDosPedidos(deps);
    const transacao = new TransacaoFalsa();
    minha = new MinhaParticipacao({ ...deps, transacao, avisosDosPedidos });
    pedidos = new PedidosDaPartida({ ...deps, transacao });
    executores = [
      new AvisarDosPedidos(deps),
      new LembrarDosPedidos({ ...deps, avisosDosPedidos }),
      new EnviarEmailDeAviso({
        ...deps,
        envio,
        emails,
        montarAviso: new MontarAviso(deps),
        origemDoSite: 'https://voleka.exemplo',
      }),
      new EnviarNotificacaoDeAviso({
        inscricoes,
        envio: notificacoes,
        montarAviso: new MontarAviso(deps),
      }),
    ];
  });

  const criar = (mudancas: Partial<Partida> = {}) =>
    partidas.criar(partidaDeTeste(mudancas), mudancas.id ?? 'chave-1');

  /** Leva o relógio até a hora e roda o que venceu, como o relógio da API faz a cada minuto. */
  async function passarAte(iso?: string): Promise<void> {
    if (iso) {
      relogio.definir(iso);
    }
    for (;;) {
      const agora = relogio.agora();
      const [tarefa] = agenda.tarefas
        .filter(({ venceEm }) => venceEm <= agora)
        .toSorted((a, b) => a.venceEm.getTime() - b.venceEm.getTime());
      if (!tarefa) {
        return;
      }
      agenda.tarefas = agenda.tarefas.filter((uma) => uma !== tarefa);
      await executores.find(({ tipo }) => tipo === tarefa.tipo)!.executar(tarefa.dados!, agora);
    }
  }
  const recebidos = () => envio.enviados.map(({ para, assunto }) => [para.split('@')[0], assunto]);

  it('no sino, cada pedido entra na hora, com o nome, e a resposta também (RN-133)', async () => {
    await minha.pedir(BIA, CODIGO, PEDIDO);
    await minha.pedir(CAIO, CODIGO, PEDIDO);
    await passarAte();
    await pedidos.aprovar(ANA, CODIGO, [BIA]);
    expect(sino.resumo()).toEqual([
      [ANA, 'pediu', BIA],
      [ANA, 'pediu', CAIO],
      [BIA, 'confirmado', null],
    ]);
  });

  describe('novos pedidos (RN-63)', () => {
    it('os pedidos feitos antes de o relógio passar chegam num aviso só', async () => {
      await minha.pedir(BIA, CODIGO, PEDIDO);
      await minha.pedir(BIA, CODIGO, PEDIDO);
      await minha.pedir(CAIO, CODIGO, PEDIDO);
      await passarAte();

      expect(recebidos()).toEqual([['ana', `2 pedidos esperando resposta em ${JOGO}`]]);
    });

    it('os dos 15 minutos seguintes chegam juntos, com o total', async () => {
      await minha.pedir(BIA, CODIGO, PEDIDO);
      await passarAte();
      relogio.definir('2026-12-19T12:05:00Z');
      await minha.pedir(CAIO, CODIGO, PEDIDO);
      relogio.definir('2026-12-19T12:10:00Z');
      await minha.pedir(DUDA, CODIGO, PEDIDO);
      await passarAte('2026-12-19T12:14:00Z');
      expect(recebidos()).toEqual([['ana', `1 pedido esperando resposta em ${JOGO}`]]);

      await passarAte('2026-12-19T12:15:00Z');
      expect(recebidos().slice(1)).toEqual([['ana', `3 pedidos esperando resposta em ${JOGO}`]]);
    });

    it('se ninguém mais espera resposta, não avisa', async () => {
      await minha.pedir(BIA, CODIGO, PEDIDO);
      await minha.sair(BIA, CODIGO);
      await passarAte();
      expect(recebidos()).toEqual([]);
    });

    it('o e-mail leva aos pedidos, sem dizer quem pediu nem a mensagem', async () => {
      await minha.pedir(BIA, CODIGO, PEDIDO);
      await passarAte();

      const [{ texto, html }] = envio.enviados;
      expect(texto).toContain(`https://voleka.exemplo/p/${CODIGO}/pedidos`);
      expect(html).toContain(`href="https://voleka.exemplo/p/${CODIGO}/pedidos"`);
      expect(texto + html).not.toMatch(/Bia|Bruno/);
    });

    it('as tarefas não guardam nome, e-mail, telefone nem mensagem', async () => {
      await inscricoes.guardar(BIA, inscricaoDeTeste(), relogio.agora());
      await minha.pedir(BIA, CODIGO, PEDIDO);
      await pedidos.recusar(ANA, CODIGO, BIA, 'nivel');
      expect(agenda.tarefas.length).toBeGreaterThan(2);
      for (const { dados } of agenda.tarefas) {
        expect(
          Object.keys(dados!).filter(
            (campo) => !['codigo', 'pessoaId', 'aviso', 'inscricaoId'].includes(campo),
          ),
        ).toEqual([]);
        expect(JSON.stringify(dados)).not.toMatch(/Bia|@|9999|Bruno/);
      }
    });
  });

  describe('lembrete de pedidos parados (RN-70)', () => {
    const lembretes = () => recebidos().slice(1);

    it('lembra depois de 12 horas, e depois uma vez por dia, enquanto houver pedido', async () => {
      await minha.pedir(BIA, CODIGO, PEDIDO);
      await passarAte();
      await passarAte('2026-12-19T23:59:00Z');
      expect(lembretes()).toEqual([]);

      await passarAte('2026-12-20T00:00:00Z'); // 21h em Chapecó.
      const lembrete = ['ana', `1 pedido esperando resposta em ${JOGO}`];
      expect(lembretes()).toEqual([lembrete]);

      await passarAte('2026-12-20T23:59:00Z');
      expect(lembretes()).toEqual([lembrete]);
      await passarAte('2026-12-21T00:00:00Z');
      expect(lembretes()).toEqual([lembrete, lembrete]);

      await pedidos.aprovar(ANA, CODIGO, [BIA]);
      envio.enviados.length = 0;
      await passarAte('2026-12-22T00:00:00Z');
      expect(recebidos().map(([quem]) => quem)).toEqual(['bia']);
      expect(agenda.tarefas).toEqual([]);
    });

    it('respondido o primeiro, o segundo pedido lembra na hora dele', async () => {
      await minha.pedir(BIA, CODIGO, PEDIDO);
      relogio.definir('2026-12-19T13:00:00Z');
      await minha.pedir(CAIO, CODIGO, PEDIDO);
      await pedidos.recusar(ANA, CODIGO, BIA, null);
      await passarAte();
      envio.enviados.length = 0;

      await passarAte('2026-12-20T00:59:00Z');
      expect(recebidos()).toEqual([]);
      await passarAte('2026-12-20T01:00:00Z');
      expect(recebidos()).toEqual([['ana', `1 pedido esperando resposta em ${JOGO}`]]);
    });

    it('respondido o mais urgente, os outros continuam com lembrete', async () => {
      const codigo = 'segunda222';
      await criar({ id: 'segunda', codigo, inicio: new Date('2026-12-21T23:00:00Z') });
      relogio.definir('2026-12-19T11:20:00Z');
      await minha.pedir(BIA, codigo, PEDIDO);
      await passarAte('2026-12-19T22:10:00Z');
      await minha.pedir(CAIO, codigo, PEDIDO);
      await passarAte('2026-12-19T23:20:00Z'); // O lembrete fala dos dois.
      await passarAte('2026-12-20T02:40:00Z');
      await pedidos.recusar(ANA, codigo, CAIO, null);
      await passarAte();
      envio.enviados.length = 0;

      for (let hora = Date.parse('2026-12-20T02:50:00Z'); ; hora += 10 * 60_000) {
        const iso = new Date(hora).toISOString();
        await passarAte(iso);
        if (envio.enviados.length > 0 || iso >= '2026-12-21T23:00') {
          break;
        }
      }
      expect(recebidos().map(([quem]) => quem)).toEqual(['ana']);
      expect(relogio.agora()).toEqual(new Date('2026-12-20T23:20:00Z'));
    });

    it('os lembretes não se multiplicam', async () => {
      await minha.pedir(BIA, CODIGO, PEDIDO);
      relogio.definir('2026-12-19T13:00:00Z');
      await minha.pedir(CAIO, CODIGO, PEDIDO);
      for (const dia of ['20', '21', '22']) {
        for (const hora of ['00', '01', '12']) {
          await passarAte(`2026-12-${dia}T${hora}:00:00Z`);
        }
      }
      expect(lembretes()).toHaveLength(3);
      expect(agenda.tarefas).toHaveLength(1);
    });
  });

  describe('a resposta', () => {
    it.each([
      ['Levar água', true],
      [null, false],
    ])('só fala nas orientações quando elas existem (%s)', async (orientacoes, fala) => {
      await criar({ id: 'outra', codigo: 'outra22222', orientacoes });
      await minha.pedir(BIA, 'outra22222', PEDIDO);
      agenda.tarefas = [];
      await pedidos.aprovar(ANA, 'outra22222', [BIA]);
      await passarAte();

      expect(envio.enviados).toHaveLength(1);
      expect(envio.enviados[0].texto.includes('As orientações do jogo')).toBe(fala);
    });

    it('cada um recebe a sua, e quem já estava sabe que o jogo fechou (RN-18 e RN-30)', async () => {
      await participacoes.salvar([
        participacaoDeTeste({ pessoaId: BIA, situacao: 'confirmado', desde: relogio.agora() }),
      ]);
      await minha.pedir(CAIO, CODIGO, PEDIDO);
      relogio.avancarMinutos(1);
      await minha.pedir(DUDA, CODIGO, PEDIDO);
      agenda.tarefas = [];

      await pedidos.aprovar(ANA, CODIGO, [CAIO, DUDA]);
      await passarAte();

      expect(recebidos().toSorted(([a], [b]) => a.localeCompare(b))).toEqual([
        ['bia', `Jogo confirmado: ${JOGO} às 20h`],
        ['caio', `Sua vaga está confirmada: ${JOGO} às 20h`],
        ['duda', `Você está na lista de espera: ${JOGO} às 20h`],
      ]);
      expect(envio.enviados[0].texto).toContain(`https://voleka.exemplo/p/${CODIGO}`);
    });

    it('o jogo que já estava fechado não avisa de novo', async () => {
      await criar({
        id: 'fechada',
        codigo: 'fechada222',
        minimo: 1,
        confirmados: [{ pessoaId: BIA, posicoes: [], desde: relogio.agora() }],
      });
      await minha.pedir(CAIO, 'fechada222', PEDIDO);
      agenda.tarefas = [];
      await pedidos.aprovar(ANA, 'fechada222', [CAIO]);
      await passarAte();
      expect(recebidos().map(([quem]) => quem)).toEqual(['caio']);
    });

    it('confere antes de enviar: quem saiu da espera não recebe', async () => {
      await participacoes.salvar([participacaoDeTeste({ pessoaId: BIA, situacao: 'pendente' })]);
      await pedidos.recusar(ANA, CODIGO, BIA, null);
      await participacoes.salvar([participacaoDeTeste({ pessoaId: BIA, situacao: 'cancelado' })]);
      await passarAte();
      expect(recebidos()).toEqual([]);
    });

    it('depois que o jogo começou, nenhum aviso sai', async () => {
      await minha.pedir(BIA, CODIGO, PEDIDO);
      await pedidos.aprovar(ANA, CODIGO, [BIA]);
      await passarAte('2026-12-24T23:00:00Z');
      expect(recebidos()).toEqual([]);
    });
  });

  describe('a recusa (RN-69)', () => {
    const recusar = async (motivo: 'time-fechado' | null) => {
      await participacoes.salvar([participacaoDeTeste({ pessoaId: BIA })]);
      await pedidos.recusar(ANA, CODIGO, BIA, motivo);
      await passarAte();
      return envio.enviados[0];
    };

    it('diz o motivo, se houver', async () => {
      const { assunto, texto } = await recusar('time-fechado');
      expect(assunto).toBe(`Seu pedido não foi aceito: ${JOGO} às 20h`);
      expect(texto).toContain('Motivo: time já fechado com o grupo.');
    });

    it('sem motivo, não fala em motivo, e sem outro jogo, leva à lista', async () => {
      const { texto } = await recusar(null);
      expect(texto).not.toMatch(/motivo/i);
      expect(texto).not.toContain('Outros jogos');
      expect(texto).toContain('https://voleka.exemplo/jogos');
    });

    it('sugere até 3 jogos públicos com vaga no mesmo dia que a pessoa poderia pedir', async () => {
      const noDia = (hora: string) => new Date(`2026-12-24T${hora}:00-03:00`);
      const outra = (codigo: string, mudancas: Partial<Partida>) =>
        criar({ id: codigo, codigo, inicio: noDia('21:00'), ...mudancas });
      await outra('privada222', { publica: false });
      await outra('lotada2222', { vagas: 1 });
      await outra('diadepois2', { inicio: new Date('2026-12-25T10:00:00-03:00') });
      await outra('daprpria22', { organizadorId: BIA });
      await outra('recusou222', {});
      await participacoes.salvar([
        participacaoDeTeste({ partidaId: 'recusou222', pessoaId: BIA, situacao: 'recusado' }),
      ]);
      await outra('terceira22', { inicio: noDia('22:00') });
      await outra('primeira22', { inicio: noDia('08:00'), modalidade: 'areia', vagas: 2 });
      await outra('segunda222', { inicio: noDia('19:30') });
      await outra('quarta2222', { inicio: noDia('23:00') });

      const { texto } = await recusar(null);

      expect(texto).toContain('Outros jogos com vaga nesse dia:');
      expect(texto.match(/\/p\/\w+/g)).toEqual(['/p/primeira22', '/p/segunda222', '/p/terceira22']);
      expect(texto).toContain('Vôlei de areia, às 8h, 1 vaga');
      expect(texto).toContain('Vôlei de quadra, às 19h30, 11 vagas');
    });

    it('não sugere jogo no horário em que a pessoa já está confirmada (RN-69 e RN-35)', async () => {
      const noDia = (hora: string) => new Date(`2026-12-24T${hora}:00-03:00`);
      const outra = (codigo: string, hora: string) =>
        criar({ id: codigo, codigo, inicio: noDia(hora) });
      await outra('confirmad2', '10:00');
      await participacoes.salvar([
        participacaoDeTeste({ partidaId: 'confirmad2', pessoaId: BIA, situacao: 'confirmado' }),
      ]);
      await outra('mesmahora2', '11:00');
      await outra('colada2222', '12:00');

      const { texto } = await recusar(null);

      expect(texto.match(/\/p\/\w+/g)).toEqual(['/p/colada2222']);
    });
  });

  describe('a notificação nos aparelhos', () => {
    const inscrever = (pessoaId: string, aparelho: string) =>
      inscricoes.guardar(pessoaId, inscricaoDeTeste(aparelho), relogio.agora());
    const avisados = () => notificacoes.enviadas.map(({ endereco }) => endereco.split('/').at(-1));
    const recusarBia = async () => {
      await participacoes.salvar([participacaoDeTeste({ pessoaId: BIA })]);
      await pedidos.recusar(ANA, CODIGO, BIA, 'nivel');
    };

    it('sai em cada aparelho da pessoa, com texto curto, e vale até o jogo', async () => {
      await inscrever(ANA, 'da-ana');
      await inscrever(BIA, 'celular');
      await inscrever(BIA, 'computador');
      await minha.pedir(BIA, CODIGO, PEDIDO);
      await pedidos.aprovar(ANA, CODIGO, [BIA]);
      relogio.definir('2026-12-24T22:00:00Z');
      await passarAte();

      expect(avisados()).toHaveLength(2);
      expect(new Set(avisados())).toEqual(new Set(['celular', 'computador']));
      expect(notificacoes.enviadas[0].notificacao).toEqual({
        titulo: 'Sua vaga está confirmada',
        texto: 'Vôlei de quadra, qui 24/12 às 20h',
        rota: `/p/${CODIGO}`,
        etiqueta: `${CODIGO}-confirmado`,
        validaPorSegundos: 3600,
      });
    });

    it('nunca espera mais de 7 dias no serviço do navegador', async () => {
      await criar({ id: 'longe', codigo: 'longe22222', inicio: new Date('2027-03-01T23:00:00Z') });
      await inscrever(ANA, 'da-ana');
      await minha.pedir(BIA, 'longe22222', PEDIDO);
      await passarAte();
      expect(notificacoes.enviadas[0].notificacao.validaPorSegundos).toBe(7 * 24 * 60 * 60);
    });

    it('o aparelho que passou para outra pessoa não recebe o aviso da anterior', async () => {
      await inscrever(BIA, 'celular');
      await recusarBia();
      await inscrever(CAIO, 'celular');
      await passarAte();
      expect(avisados()).toEqual([]);
    });

    it('o aparelho que não existe mais é esquecido, sem erro', async () => {
      await inscrever(BIA, 'celular');
      notificacoes.responder = () => 'sumiu';
      await recusarBia();
      await passarAte();
      expect(inscricoes.todas).toEqual([]);
    });

    it('um aparelho com erro não faz o outro receber duas vezes', async () => {
      await inscrever(BIA, 'quebrado');
      await inscrever(BIA, 'bom');
      await recusarBia();
      notificacoes.responder = (endereco) => {
        if (endereco.endsWith('quebrado')) {
          throw new Error('O serviço de notificação respondeu 500');
        }
        return 'entregue';
      };
      const tarefas = agenda.tarefas.filter(({ tipo }) => tipo === 'enviar-notificacao-de-aviso');
      expect(tarefas).toHaveLength(2);
      const executor = executores.find(({ tipo }) => tipo === 'enviar-notificacao-de-aviso')!;
      const desfechos = await Promise.allSettled(
        tarefas.map(({ dados }) => executor.executar(dados!, relogio.agora())),
      );
      expect(desfechos.map(({ status }) => status)).toEqual(['rejected', 'fulfilled']);
      expect(avisados()).toEqual(['bom']);
    });

    it('sem as chaves no servidor, só o e-mail é agendado', async () => {
      await inscrever(BIA, 'celular');
      const avisos = new Avisos({ agenda, inscricoes, sino, comNotificacao: false });
      await avisos.avisar([BIA], { tipo: 'confirmado', codigo: CODIGO }, relogio.agora());
      expect(agenda.tarefas.map(({ tipo }) => tipo)).toEqual(['enviar-email-de-aviso']);
    });

    it('sai mesmo com o limite de e-mails cheio (D-100)', async () => {
      emails.enviadosEm = Array.from({ length: 100 }, () => relogio.agora());
      await inscrever(BIA, 'celular');
      await recusarBia();
      await passarAte();
      expect(recebidos()).toEqual([]);
      expect(avisados()).toEqual(['celular']);
    });
  });

  describe('o limite de 100 e-mails em 24 horas (D-100)', () => {
    it('no 101º, tenta de novo a cada hora, até o jogo começar', async () => {
      emails.enviadosEm = Array.from({ length: 100 }, () => relogio.agora());
      await participacoes.salvar([participacaoDeTeste({ pessoaId: BIA })]);
      await pedidos.recusar(ANA, CODIGO, BIA, null);
      await passarAte();
      expect(recebidos()).toEqual([]);
      expect(agenda.tarefas).toMatchObject([{ venceEm: new Date('2026-12-19T13:00:00Z') }]);

      await passarAte('2026-12-20T12:00:00Z');
      expect(recebidos()).toHaveLength(1);
      expect(emails.enviadosEm).toHaveLength(101);
    });

    it('um e-mail que falhou não conta, e o erro chega ao relógio para tentar de novo', async () => {
      await participacoes.salvar([participacaoDeTeste({ pessoaId: BIA })]);
      await pedidos.recusar(ANA, CODIGO, BIA, null);
      envio.antesDeEnviar = () => {
        throw new Error('O Brevo respondeu 500');
      };
      await expect(passarAte()).rejects.toThrow('O Brevo respondeu 500');
      expect(emails.enviadosEm).toEqual([]);
    });
  });
});
