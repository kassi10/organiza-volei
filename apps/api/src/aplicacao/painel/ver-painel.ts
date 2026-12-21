import { situacaoDa } from '../../dominio/partida/situacao.js';
import type { Janela, Medicoes } from '../portas/medicoes.js';
import type { Partidas } from '../portas/partidas.js';
import type { Relogio } from '../portas/relogio.js';

const DIA_MS = 24 * 60 * 60 * 1000;

interface NumeroDaSemana {
  semana: number;
  anterior: number;
}

/** O mesmo formato de Painel, dos contratos, que a aplicação não importa. */
export interface PainelVisto {
  cadastros: { total: number; novos: NumeroDaSemana };
  ativos: { semana: number; mes: number };
  jogosAgora: { abertos: number; confirmados: number; aguardando: number };
  jogosCriados: NumeroDaSemana;
  organizadores: { total: number; recorrentes: number };
  pedidos: { feitos: NumeroDaSemana; aprovados: NumeroDaSemana };
}

interface Dependencias {
  relogio: Relogio;
  medicoes: Medicoes;
  partidas: Partidas;
}

/**
 * Os números do painel do root (RN-119 e D-120). A semana são os últimos 7 dias, sem fim, e a
 * anterior, os 7 antes dela. A situação dos jogos vem da mesma regra do resto do app.
 */
export class VerPainel {
  constructor(private readonly deps: Dependencias) {}

  async executar(): Promise<PainelVisto> {
    const { relogio, medicoes } = this.deps;
    const agora = relogio.agora();
    const diasAtras = (dias: number) => new Date(agora.getTime() - dias * DIA_MS);
    const semana: Janela = { de: diasAtras(7), ate: null };
    const anterior: Janela = { de: diasAtras(14), ate: diasAtras(7) };
    const naSemana = async (medir: (janela: Janela) => Promise<number>) => {
      const [daSemana, daAnterior] = await Promise.all([medir(semana), medir(anterior)]);
      return { semana: daSemana, anterior: daAnterior };
    };

    const [total, novos, ativosNaSemana, ativosNoMes, jogosAgora, jogosCriados, organizadores] =
      await Promise.all([
        medicoes.cadastros(),
        naSemana((janela) => medicoes.cadastrosNa(janela)),
        medicoes.ativosDesde(diasAtras(7)),
        medicoes.ativosDesde(diasAtras(30)),
        this.jogosAgora(agora),
        naSemana((janela) => medicoes.partidasCriadasNa(janela)),
        medicoes.organizadores(),
      ]);
    const [feitos, aprovados] = await Promise.all([
      naSemana((janela) => medicoes.pedidosFeitosNa(janela)),
      naSemana((janela) => medicoes.pedidosAprovadosNa(janela)),
    ]);

    return {
      cadastros: { total, novos },
      ativos: { semana: ativosNaSemana, mes: ativosNoMes },
      jogosAgora,
      jogosCriados,
      organizadores,
      pedidos: { feitos, aprovados },
    };
  }

  private async jogosAgora(agora: Date): Promise<PainelVisto['jogosAgora']> {
    const contagem = { abertos: 0, confirmados: 0, aguardando: 0 };
    for (const partida of await this.deps.partidas.naoComecaram(agora)) {
      const situacao = situacaoDa(partida, agora);
      if (situacao === 'aberta') {
        contagem.abertos++;
      } else if (situacao === 'confirmada') {
        contagem.confirmados++;
      } else if (situacao === 'aguardando') {
        contagem.aguardando++;
      }
    }
    return contagem;
  }
}
