import { MedicoesFalsas } from '../../../test/fakes/medicoes-falsas.js';
import { partidaDeTeste } from '../../../test/fakes/partida-de-teste.js';
import { PartidasEmMemoria } from '../../../test/fakes/partidas-em-memoria.js';
import { RelogioFalso } from '../../../test/fakes/relogio-falso.js';
import type { Partida } from '../../dominio/partida/partida.js';
import { VerPainel } from './ver-painel.js';

const AGORA = '2026-12-19T12:00:00Z';

describe('VerPainel', () => {
  let medicoes: MedicoesFalsas;
  let partidas: PartidasEmMemoria;
  let ver: VerPainel;

  beforeEach(() => {
    const relogio = new RelogioFalso(AGORA);
    medicoes = new MedicoesFalsas(relogio.agora());
    partidas = new PartidasEmMemoria();
    ver = new VerPainel({ relogio, medicoes, partidas });
  });

  let partidasCriadas = 0;
  const criar = async (mudancas: Partial<Partida>) => {
    partidasCriadas++;
    const id = `partida-${partidasCriadas}`;
    await partidas.criar(partidaDeTeste({ id, codigo: id, ...mudancas }), id);
  };

  it('pede a semana e a anterior com as bordas certas, e os ativos de 7 e 30 dias (D-120)', async () => {
    await ver.executar();

    const janelas = new Set(medicoes.janelas.map((janela) => JSON.stringify(janela)));
    expect([...janelas].map((janela) => JSON.parse(janela))).toEqual([
      { de: '2026-12-12T12:00:00.000Z', ate: null },
      { de: '2026-12-05T12:00:00.000Z', ate: '2026-12-12T12:00:00.000Z' },
    ]);
    expect(medicoes.instantes).toEqual([
      new Date('2026-12-12T12:00:00Z'),
      new Date('2026-11-19T12:00:00Z'),
    ]);
  });

  it('conta os jogos agora pela situação de cada partida (D-120)', async () => {
    await criar({}); // Aberta: 1 confirmado de um mínimo de 10, com prazo em 23/12.
    await criar({ minimo: 1 }); // Confirmada.
    await criar({ prazoParaFechar: new Date('2026-12-19T11:00:00Z') }); // Aguardando decisão.
    await criar({ inicio: new Date('2026-12-19T11:00:00Z') }); // Já começou: não conta.

    const { jogosAgora } = await ver.executar();

    expect(jogosAgora).toEqual({ abertos: 1, confirmados: 1, aguardando: 1 });
  });

  it('devolve os números das medições no lugar certo (D-120)', async () => {
    expect(await ver.executar()).toEqual({
      cadastros: { total: 1, novos: { semana: 2, anterior: 102 } },
      ativos: { semana: 7, mes: 30 },
      jogosAgora: { abertos: 0, confirmados: 0, aguardando: 0 },
      jogosCriados: { semana: 4, anterior: 104 },
      organizadores: { total: 5, recorrentes: 6 },
      pedidos: { feitos: { semana: 8, anterior: 108 }, aprovados: { semana: 9, anterior: 109 } },
    });
  });
});
