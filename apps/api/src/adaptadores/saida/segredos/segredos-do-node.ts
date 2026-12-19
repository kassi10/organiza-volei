import { createHash, createHmac, randomBytes, randomInt, randomUUID } from 'node:crypto';
import type { DadosDoCadastro, Segredos } from '../../../aplicacao/portas/segredos.js';
import { iguaisEmTempoConstante } from '../../iguais-em-tempo-constante.js';

const BYTES_DO_TOKEN = 32;
const DIGITOS_DO_CODIGO = 6;
const LETRAS_DO_LINK = 10;
/** Sem i, l, o, 0 e 1, que se confundem quando alguém digita o link. */
const ALFABETO_DO_LINK = 'abcdefghjkmnpqrstuvwxyz23456789';

/** Separa os usos do mesmo segredo: a assinatura de um nunca serve para outro. */
type Uso = 'codigo' | 'ip' | 'cadastro';

interface ConteudoDoCadastro {
  dados: DadosDoCadastro;
  expiraEm: number;
}

export class SegredosDoNode implements Segredos {
  constructor(private readonly segredo: string) {}

  novoId(): string {
    return randomUUID();
  }

  codigoDoLink(): string {
    return Array.from(
      { length: LETRAS_DO_LINK },
      () => ALFABETO_DO_LINK[randomInt(ALFABETO_DO_LINK.length)],
    ).join('');
  }

  novoToken(): string {
    return randomBytes(BYTES_DO_TOKEN).toString('base64url');
  }

  /** Sem segredo, porque um token aleatório de 32 bytes não dá para adivinhar. */
  hashDoToken(token: string): string {
    return createHash('sha256').update(token).digest('base64url');
  }

  novoCodigo(): string {
    return String(randomInt(10 ** DIGITOS_DO_CODIGO)).padStart(DIGITOS_DO_CODIGO, '0');
  }

  /** Com segredo: são só um milhão de códigos, e sem ele bastaria testar todos. */
  hashDoCodigo(email: string, codigo: string): string {
    return this.assinar('codigo', `${email}:${codigo}`);
  }

  hashDoIp(ip: string): string {
    return this.assinar('ip', ip);
  }

  iguais(a: string, b: string): boolean {
    return iguaisEmTempoConstante(a, b);
  }

  assinarCadastro(dados: DadosDoCadastro, expiraEm: Date): string {
    const conteudo: ConteudoDoCadastro = { dados, expiraEm: expiraEm.getTime() };
    const texto = Buffer.from(JSON.stringify(conteudo)).toString('base64url');
    return `${texto}.${this.assinar('cadastro', texto)}`;
  }

  abrirCadastro(token: string, agora: Date): DadosDoCadastro | null {
    const [texto, assinatura = ''] = token.split('.');
    // Só lê o conteúdo depois de conferir que foi este servidor que o escreveu.
    if (!this.iguais(assinatura, this.assinar('cadastro', texto))) {
      return null;
    }
    const { dados, expiraEm } = JSON.parse(
      Buffer.from(texto, 'base64url').toString(),
    ) as ConteudoDoCadastro;
    return agora.getTime() < expiraEm ? dados : null;
  }

  private assinar(uso: Uso, texto: string): string {
    return createHmac('sha256', this.segredo).update(`${uso}:${texto}`).digest('base64url');
  }
}
