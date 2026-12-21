import { BadRequestException } from '@nestjs/common';
import type { Posicao } from '@voleka/contratos';
import { lerOpcao } from './ler-corpo.js';

const POSICOES = [
  'levantador',
  'resto',
  'ponteiro',
  'central',
  'oposto',
  'libero',
  'qualquer',
] as const;

/** Confere só se são posições que existem. Se valem nesta partida, quem diz é o domínio. */
export function lerPosicoes(valor: unknown): Posicao[] {
  if (!Array.isArray(valor)) {
    throw new BadRequestException('As posições precisam ser uma lista');
  }
  return valor.map((posicao: unknown) => lerOpcao({ posicoes: posicao }, 'posicoes', POSICOES));
}
