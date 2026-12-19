import { BadRequestException } from '@nestjs/common';

/** Lê os campos de texto do corpo do pedido. Campo ausente ou de outro tipo responde 400. */
export function lerTextos<Campo extends string>(
  corpo: unknown,
  ...campos: Campo[]
): Record<Campo, string> {
  const valores = (corpo ?? {}) as Record<string, unknown>;
  const errados = campos.filter((campo) => typeof valores[campo] !== 'string');
  if (errados.length > 0) {
    throw new BadRequestException(`Faltou o texto de: ${errados.join(', ')}`);
  }
  return Object.fromEntries(campos.map((campo) => [campo, valores[campo]])) as Record<
    Campo,
    string
  >;
}
