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

type Corpo = Record<string, unknown>;

/** Nunca repete o valor recebido, porque ele pode ser um dado da pessoa. */
export function valorErrado(campo: string): BadRequestException {
  return new BadRequestException(`Valor errado em: ${campo}`);
}

export function lerObjeto(valor: unknown, campo: string): Corpo {
  if (typeof valor !== 'object' || valor === null || Array.isArray(valor)) {
    throw valorErrado(campo);
  }
  return valor as Corpo;
}

export function lerNumero(corpo: Corpo, campo: string): number {
  const valor = corpo[campo];
  if (typeof valor !== 'number') {
    throw valorErrado(campo);
  }
  return valor;
}

export function lerSimOuNao(corpo: Corpo, campo: string): boolean {
  const valor = corpo[campo];
  if (typeof valor !== 'boolean') {
    throw valorErrado(campo);
  }
  return valor;
}

export function lerOpcao<Opcao extends string>(
  corpo: Corpo,
  campo: string,
  opcoes: readonly Opcao[],
): Opcao {
  const opcao = opcoes.find((uma) => uma === corpo[campo]);
  if (opcao === undefined) {
    throw valorErrado(campo);
  }
  return opcao;
}

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

export function lerUuid(corpo: Corpo, campo: string): string {
  const valor = corpo[campo];
  if (typeof valor !== 'string' || !UUID.test(valor)) {
    throw valorErrado(campo);
  }
  return valor.toLowerCase();
}

/** Só null é vazio. Um campo que não veio é um erro. */
export function ouNulo<T>(
  corpo: Corpo,
  campo: string,
  ler: (corpo: Corpo, campo: string) => T,
): T | null {
  return corpo[campo] === null ? null : ler(corpo, campo);
}
