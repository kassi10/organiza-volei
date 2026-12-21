import { Logger } from '@nestjs/common';
import { errors, type JWTPayload, type JWTVerifyGetKey, jwtVerify } from 'jose';
import type { ContaGoogle, LoginGoogle } from '../../../aplicacao/portas/login-google.js';

export const CHAVES_DO_GOOGLE = new URL('https://www.googleapis.com/oauth2/v3/certs');

const EMISSORES = ['https://accounts.google.com', 'accounts.google.com'];

type DadosDoToken = JWTPayload & {
  sub: string;
  email: string;
  email_verified?: boolean;
  name?: string;
  /** O domínio da empresa, só nas contas do Google Workspace. */
  hd?: string;
};

/** Confere a credencial que o botão do Google entrega ao site. */
export class GoogleJwt implements LoginGoogle {
  private readonly logger = new Logger(GoogleJwt.name);

  constructor(
    private readonly clienteDoVoleka: string,
    private readonly chaves: JWTVerifyGetKey,
  ) {}

  async conferir(credencial: string): Promise<ContaGoogle | null> {
    try {
      const { payload } = await jwtVerify<DadosDoToken>(credencial, this.chaves, {
        issuer: EMISSORES,
        audience: this.clienteDoVoleka,
        algorithms: ['RS256'],
        requiredClaims: ['sub', 'email', 'exp'],
      });
      return {
        sub: payload.sub,
        email: payload.email,
        nome: payload.name ?? null,
        emailGarantido: googleGarante(payload),
      };
    } catch (erro) {
      // Só o código do erro: a credencial tem o nome e o e-mail da pessoa.
      const motivo = erro instanceof errors.JOSEError ? erro.code : 'sem resposta do Google';
      this.logger.warn(`Credencial do Google recusada: ${motivo}`);
      return null;
    }
  }
}

/**
 * O Google só garante quem é o dono do endereço no Gmail e nas contas de empresa:
 * https://developers.google.com/identity/gsi/web/guides/verify-google-id-token
 */
function googleGarante({ email, email_verified, hd }: DadosDoToken): boolean {
  return email_verified === true && (email.toLowerCase().endsWith('@gmail.com') || Boolean(hd));
}
