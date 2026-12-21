import type { EnvioDeNotificacao } from '../portas/envio-de-notificacao.js';
import type { ExecutorDeTarefa } from '../portas/executor-de-tarefa.js';
import type { Inscricoes } from '../portas/inscricoes.js';
import { ENVIAR_NOTIFICACAO_DE_AVISO, type TipoDeAviso } from './avisos.js';
import type { MontarAviso } from './montar-aviso.js';

const VALIDADE_MAXIMA_S = 7 * 24 * 60 * 60;

interface Dependencias {
  inscricoes: Inscricoes;
  envio: EnvioDeNotificacao;
  montarAviso: MontarAviso;
}

/** Cada aparelho tem a sua tarefa: o erro de um não faz o outro receber duas vezes. */
export class EnviarNotificacaoDeAviso implements ExecutorDeTarefa {
  readonly tipo = ENVIAR_NOTIFICACAO_DE_AVISO;

  constructor(private readonly deps: Dependencias) {}

  async executar(dados: Record<string, unknown>, agora: Date): Promise<void> {
    const { inscricoes, envio, montarAviso } = this.deps;
    const pessoaId = String(dados.pessoaId);
    const aviso = { tipo: dados.aviso as TipoDeAviso, codigo: String(dados.codigo) };

    const inscricao = await inscricoes.porId(String(dados.inscricaoId));
    if (inscricao?.pessoaId !== pessoaId) {
      return; // Saiu da conta, ou outra pessoa entrou neste aparelho.
    }
    const conteudo = await montarAviso.executar(pessoaId, aviso, agora);
    if (!conteudo) {
      return;
    }
    const ateOJogo = Math.floor((conteudo.valeAte.getTime() - agora.getTime()) / 1000);
    const resultado = await envio.enviar(inscricao, {
      titulo: conteudo.titulo,
      texto: conteudo.jogo,
      rota: conteudo.botao.rota,
      etiqueta: `${aviso.codigo}-${aviso.tipo}`,
      validaPorSegundos: Math.min(ateOJogo, VALIDADE_MAXIMA_S),
    });
    if (resultado === 'sumiu') {
      await inscricoes.apagar(inscricao.id);
    }
  }
}
