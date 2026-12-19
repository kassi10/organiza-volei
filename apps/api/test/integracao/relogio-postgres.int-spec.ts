import { setTimeout as esperar } from 'node:timers/promises';
import { AgendaPostgres } from '../../src/adaptadores/saida/postgres/agenda-postgres.js';
import { tarefasAgendadas } from '../../src/adaptadores/saida/postgres/esquema/tarefas-agendadas.js';
import { FilaPostgres } from '../../src/adaptadores/saida/postgres/fila-postgres.js';
import { TransacaoPostgres } from '../../src/adaptadores/saida/postgres/transacao-postgres.js';
import { ProcessarRelogio } from '../../src/aplicacao/relogio/processar-relogio.js';
import { RelogioFalso } from '../fakes/relogio-falso.js';
import { type BancoDeTeste, iniciarBancoDeTeste } from './banco-de-teste.js';

const AGORA = '2026-12-04T10:06:00.000Z';
const VENCIDA = new Date('2026-12-04T10:00:00Z');

describe('Relógio com o Postgres', () => {
  let teste: BancoDeTeste;
  let agenda: AgendaPostgres;
  let fila: FilaPostgres;

  beforeAll(async () => {
    teste = await iniciarBancoDeTeste();
    agenda = new AgendaPostgres(teste.banco);
    fila = new FilaPostgres(teste.banco);
  });

  afterAll(async () => {
    await teste?.parar();
  });

  beforeEach(async () => {
    await teste.limpar();
  });

  const tarefas = () => teste.banco.atual().select().from(tarefasAgendadas);

  function montar(executar: (dados: Record<string, unknown>) => Promise<void>): ProcessarRelogio {
    return new ProcessarRelogio({
      relogio: new RelogioFalso(AGORA),
      transacao: new TransacaoPostgres(teste.banco),
      fila,
      executores: [{ tipo: 'teste', executar }],
      monitor: { avisarExecucao: async () => {} },
    });
  }

  it('marca como feita a tarefa executada', async () => {
    await agenda.agendar({ tipo: 'teste', venceEm: VENCIDA });

    await montar(async () => {}).executar();

    expect(await tarefas()).toEqual([
      expect.objectContaining({ situacao: 'feita', executadaEm: new Date(AGORA) }),
    ]);
  });

  it('duas execuções ao mesmo tempo processam cada tarefa uma vez só', async () => {
    const numeros = Array.from({ length: 10 }, (_, numero) => numero);
    for (const numero of numeros) {
      await agenda.agendar({ tipo: 'teste', venceEm: VENCIDA, dados: { numero } });
    }
    const executadas: unknown[] = [];
    const executar = async (dados: Record<string, unknown>) => {
      await esperar(20);
      executadas.push(dados.numero);
    };

    const resultados = await Promise.all([
      montar(executar).executar(),
      montar(executar).executar(),
    ]);

    expect(executadas.toSorted((a, b) => Number(a) - Number(b))).toEqual(numeros);
    expect(resultados[0].processadas + resultados[1].processadas).toBe(10);
    // As duas trabalharam: uma não ficou esperando a trava da outra.
    expect(resultados.every((resultado) => resultado.processadas > 0)).toBe(true);
  });

  it('falha desfaz o que a tarefa gravou e conta a tentativa', async () => {
    await agenda.agendar({ tipo: 'teste', venceEm: VENCIDA });

    await montar(async () => {
      await agenda.agendar({ tipo: 'filha', venceEm: new Date('2026-12-05T10:00:00Z') });
      throw new Error('deu errado');
    }).executar();

    expect(await tarefas()).toEqual([
      expect.objectContaining({
        tipo: 'teste',
        situacao: 'pendente',
        tentativas: 1,
        ultimoErro: 'deu errado',
        venceEm: new Date('2026-12-04T10:07:00Z'),
        executadaEm: null,
      }),
    ]);
  });

  it('na quinta falha marca como falhou', async () => {
    await agenda.agendar({ tipo: 'teste', venceEm: VENCIDA });
    await teste.banco.atual().update(tarefasAgendadas).set({ tentativas: 4 });

    await montar(async () => {
      throw new Error('deu errado');
    }).executar();

    expect(await tarefas()).toEqual([
      expect.objectContaining({ situacao: 'falhou', tentativas: 5, ultimoErro: 'deu errado' }),
    ]);
  });

  it('a tarefa que se agenda de novo com a mesma chave não se perde', async () => {
    const proxima = new Date('2026-12-04T11:00:00Z');
    await agenda.agendar({ tipo: 'teste', chave: 'lembrete:1', venceEm: VENCIDA });

    await montar(() =>
      agenda.agendar({ tipo: 'teste', chave: 'lembrete:1', venceEm: proxima }),
    ).executar();

    const gravadas = await tarefas();
    expect(gravadas).toHaveLength(2);
    expect(gravadas).toContainEqual(
      expect.objectContaining({ situacao: 'feita', venceEm: VENCIDA }),
    );
    expect(gravadas).toContainEqual(
      expect.objectContaining({ situacao: 'pendente', venceEm: proxima }),
    );
  });

  it('registrar falha não mexe numa tarefa que outra execução já concluiu', async () => {
    await agenda.agendar({ tipo: 'teste', venceEm: VENCIDA });
    const [{ id }] = await tarefas();
    await fila.marcarFeita(id, new Date(AGORA));

    await fila.registrarFalha(id, 'atrasada', null);

    expect(await tarefas()).toEqual([
      expect.objectContaining({ situacao: 'feita', tentativas: 0, ultimoErro: null }),
    ]);
  });
});
