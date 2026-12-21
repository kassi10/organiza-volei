import { BadRequestException } from '@nestjs/common';
import type { NovaPartida } from '@voleka/contratos';
import { opcoesCoerentes } from '../../../dominio/partida/opcoes.js';
import { lerNumero, lerObjeto, lerOpcao, lerSimOuNao, lerTextos, ouNulo } from './ler-corpo.js';

const MODALIDADES = ['quadra', 'areia', 'futevolei'] as const;
const CATEGORIAS = ['masculino', 'feminino', 'misto'] as const;
/** Do mais baixo para o mais alto. */
const NIVEIS = ['iniciante', 'intermediario', 'avancado'] as const;
const FORMATOS = ['2x2', '4x4', '5x5', '6x6'] as const;
const JEITOS = ['rodizio', 'levantador', 'posicoes'] as const;
const POSICOES = [
  'levantador',
  'resto',
  'ponteiro',
  'central',
  'oposto',
  'libero',
  'qualquer',
] as const;
const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

/**
 * Confere só a forma do pedido. O site nunca manda errado, e por isso a resposta é um 400 sem
 * mensagem para a tela. Os valores que a pessoa digitou são conferidos pelo domínio.
 */
export function lerNovaPartida(corpoRecebido: unknown): NovaPartida {
  const corpo = lerObjeto(corpoRecebido, 'corpo');
  const { chave, ...textos } = lerTextos(
    corpo,
    'chave',
    'outrasRegras',
    'data',
    'hora',
    'preco',
    'orientacoes',
  );
  if (!UUID.test(chave)) {
    throw new BadRequestException('A chave precisa ser um UUID');
  }
  const opcoes = {
    modalidade: lerOpcao(corpo, 'modalidade', MODALIDADES),
    formato: lerOpcao(corpo, 'formato', FORMATOS),
    jeitoDeJogar: ouNulo(corpo, 'jeitoDeJogar', (c, campo) => lerOpcao(c, campo, JEITOS)),
    bloqueioContaToque: ouNulo(corpo, 'bloqueioContaToque', lerSimOuNao),
    usaLibero: ouNulo(corpo, 'usaLibero', lerSimOuNao),
  };
  if (!opcoesCoerentes(opcoes)) {
    throw new BadRequestException('As opções do jogo não combinam');
  }

  return {
    chave,
    ...textos,
    ...opcoes,
    categoria: lerOpcao(corpo, 'categoria', CATEGORIAS),
    nivel: ouNulo(corpo, 'nivel', lerNivel),
    duracaoMin: lerNumero(corpo, 'duracaoMin'),
    local: ouNulo(corpo, 'local', (c, campo) =>
      lerTextos(lerObjeto(c[campo], campo), 'quadra', 'endereco'),
    ),
    vagas: lerNumero(corpo, 'vagas'),
    minimo: lerNumero(corpo, 'minimo'),
    organizadorJoga: lerSimOuNao(corpo, 'organizadorJoga'),
    posicoes: lerPosicoes(corpo.posicoes),
    prazoParaFechar: lerPrazo(corpo, 'prazoParaFechar'),
    prazoParaDesistir: lerPrazo(corpo, 'prazoParaDesistir'),
    publica: lerSimOuNao(corpo, 'publica'),
  };
}

function lerNivel(corpo: Record<string, unknown>, campo: string): NovaPartida['nivel'] {
  const faixa = lerObjeto(corpo[campo], campo);
  const de = lerOpcao(faixa, 'de', NIVEIS);
  const ate = lerOpcao(faixa, 'ate', NIVEIS);
  if (NIVEIS.indexOf(de) > NIVEIS.indexOf(ate)) {
    throw new BadRequestException('A faixa de nível está ao contrário');
  }
  return { de, ate };
}

function lerPosicoes(valor: unknown): NovaPartida['posicoes'] {
  if (!Array.isArray(valor)) {
    throw new BadRequestException('As posições precisam ser uma lista');
  }
  return valor.map((posicao: unknown) => lerOpcao({ posicoes: posicao }, 'posicoes', POSICOES));
}

function lerPrazo(corpo: Record<string, unknown>, campo: string): NovaPartida['prazoParaFechar'] {
  const prazo = lerObjeto(corpo[campo], campo);
  return 'horasAntes' in prazo
    ? { horasAntes: lerNumero(prazo, 'horasAntes') }
    : lerTextos(prazo, 'data', 'hora');
}
