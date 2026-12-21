import type { PartidaDaApi } from '@voleka/contratos';
import { formatarPreco } from '../../compartilhado/formatos';
import { formatarMomentoPorExtenso } from '../../compartilhado/partida/horario';
import {
  NOME_DA_CATEGORIA,
  NOME_DA_MODALIDADE,
  NOME_DO_JEITO,
  nomeDaFaixa,
  regrasDoJogo,
  textoDasVagas,
  textoDoMinimo,
} from '../../compartilhado/partida/nomes';

/** O texto pronto para o grupo do WhatsApp (documento 04, seção 5.3). */
export function mensagemDaPartida(partida: PartidaDaApi, link: string): string {
  const { jeitoDeJogar, precoCentavos, local } = partida;
  const jeito = jeitoDeJogar && jeitoDeJogar !== 'rodizio' ? NOME_DO_JEITO[jeitoDeJogar] : null;
  const regras = [...regrasDoJogo({ ...partida, jeitoDeJogar: null }), partida.outrasRegras]
    .filter(Boolean)
    .join(' · ');
  const onde = local
    ? [local.quadra, local.endereco].filter(Boolean).join(', ')
    : 'Local a definir (a quadra é reservada quando o time fechar)';

  return [
    '🏐 ' +
      [
        NOME_DA_MODALIDADE[partida.modalidade],
        partida.formato,
        NOME_DA_CATEGORIA[partida.categoria],
        nomeDaFaixa(partida.nivel),
      ].join(' · '),
    jeito && `🎯 ${jeito}`,
    regras && `📋 ${regras}`,
    `📅 ${formatarMomentoPorExtenso(partida.inicio)}`,
    `📍 ${onde}`,
    precoCentavos && `💰 ${formatarPreco(precoCentavos)} por pessoa (média)`,
    `👥 ${textoDasVagas(partida.vagas)} · ${textoDoMinimo(partida.faltamParaOMinimo)}`,
    `Confirme pelo link: ${link}`,
  ]
    .filter(Boolean)
    .join('\n');
}
