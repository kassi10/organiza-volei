import { sql } from 'drizzle-orm';
import { AgendaPostgres } from '../../src/adaptadores/saida/postgres/agenda-postgres.js';
import { tarefasAgendadas } from '../../src/adaptadores/saida/postgres/esquema/tarefas-agendadas.js';
import { type BancoDeTeste, iniciarBancoDeTeste } from './banco-de-teste.js';

describe('AgendaPostgres', () => {
  let teste: BancoDeTeste;
  let agenda: AgendaPostgres;

  beforeAll(async () => {
    teste = await iniciarBancoDeTeste();
    agenda = new AgendaPostgres(teste.banco);
  });

  afterAll(async () => {
    await teste?.parar();
  });

  beforeEach(async () => {
    await teste.limpar();
  });

  const tarefas = () => teste.banco.atual().select().from(tarefasAgendadas);

  it('agenda uma tarefa pendente', async () => {
    await agenda.agendar({ tipo: 'teste', venceEm: new Date('2026-12-04T10:00:00Z') });

    expect(await tarefas()).toEqual([
      expect.objectContaining({
        tipo: 'teste',
        chave: null,
        venceEm: new Date('2026-12-04T10:00:00Z'),
        dados: {},
        situacao: 'pendente',
        tentativas: 0,
      }),
    ]);
  });

  it('agendar com a mesma chave substitui a tarefa pendente', async () => {
    await agenda.agendar({
      tipo: 'antiga',
      chave: 'oferta:1',
      venceEm: new Date('2026-12-04T10:00:00Z'),
      dados: { versao: 1 },
    });
    await agenda.agendar({
      tipo: 'nova',
      chave: 'oferta:1',
      venceEm: new Date('2026-12-04T11:00:00Z'),
      dados: { versao: 2 },
    });

    expect(await tarefas()).toEqual([
      expect.objectContaining({
        tipo: 'nova',
        venceEm: new Date('2026-12-04T11:00:00Z'),
        dados: { versao: 2 },
        situacao: 'pendente',
      }),
    ]);
  });

  it('a tarefa substituída recomeça a contagem de tentativas', async () => {
    const tarefa = { tipo: 'teste', chave: 'oferta:1', venceEm: new Date('2026-12-04T10:00:00Z') };
    await agenda.agendar(tarefa);
    await teste.banco.atual().update(tarefasAgendadas).set({ tentativas: 4, ultimoErro: 'x' });

    await agenda.agendar(tarefa);

    expect(await tarefas()).toEqual([expect.objectContaining({ tentativas: 0, ultimoErro: null })]);
  });

  it('cancelar marca a tarefa pendente como cancelada', async () => {
    await agenda.agendar({
      tipo: 'teste',
      chave: 'oferta:1',
      venceEm: new Date('2026-12-04T10:00:00Z'),
    });

    await agenda.cancelar('oferta:1');

    expect((await tarefas()).map((tarefa) => tarefa.situacao)).toEqual(['cancelada']);
  });

  it('cancelar sem tarefa pendente não faz nada', async () => {
    await expect(agenda.cancelar('oferta:1')).resolves.toBeUndefined();

    expect(await tarefas()).toEqual([]);
  });

  it('guarda o instante exato, qualquer que seja o fuso do processo', async () => {
    expect(process.env.TZ).toBe('America/Sao_Paulo');

    await agenda.agendar({ tipo: 'teste', venceEm: new Date('2026-12-04T02:30:00.000Z') });

    const [tarefa] = await tarefas();
    expect(tarefa.venceEm.toISOString()).toBe('2026-12-04T02:30:00.000Z');
    // E o próprio banco concorda sobre qual é o instante.
    const { rows } = await teste.banco
      .atual()
      .execute<{ utc: string }>(
        sql`SELECT to_char(vence_em AT TIME ZONE 'UTC', 'YYYY-MM-DD HH24:MI') AS utc FROM tarefas_agendadas`,
      );
    expect(rows[0].utc).toBe('2026-12-04 02:30');
  });
});
