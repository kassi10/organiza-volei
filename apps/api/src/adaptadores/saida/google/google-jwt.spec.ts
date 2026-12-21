import { Logger } from '@nestjs/common';
import { createLocalJWKSet, exportJWK, generateKeyPair, type JWTPayload, SignJWT } from 'jose';
import { GoogleJwt } from './google-jwt.js';

const CLIENTE = 'voleka.apps.googleusercontent.com';
const ANA = { sub: '1234', email: 'ana@gmail.com', email_verified: true, name: 'Ana Souza' };

describe('GoogleJwt', () => {
  let google: GoogleJwt;
  let chaveDoGoogle: CryptoKey;
  let outraChave: CryptoKey;

  beforeAll(async () => {
    const par = await generateKeyPair('RS256');
    const jwk = { ...(await exportJWK(par.publicKey)), kid: 'chave-1', alg: 'RS256' };
    chaveDoGoogle = par.privateKey;
    outraChave = (await generateKeyPair('RS256')).privateKey;
    google = new GoogleJwt(CLIENTE, createLocalJWKSet({ keys: [jwk] }));
    vi.spyOn(Logger.prototype, 'warn').mockImplementation(() => {});
  });

  afterAll(() => {
    vi.restoreAllMocks();
  });

  function credencial(dados: JWTPayload = {}, chave = chaveDoGoogle): Promise<string> {
    const agora = Math.floor(Date.now() / 1000);
    const iss = 'https://accounts.google.com';
    return new SignJWT({ ...ANA, iss, aud: CLIENTE, iat: agora, exp: agora + 3600, ...dados })
      .setProtectedHeader({ alg: 'RS256', kid: 'chave-1' })
      .sign(chave);
  }

  it.each(['https://accounts.google.com', 'accounts.google.com'])(
    'aceita um token do Google (%s)',
    async (iss) => {
      expect(await google.conferir(await credencial({ iss }))).toEqual({
        sub: '1234',
        email: 'ana@gmail.com',
        nome: 'Ana Souza',
        emailGarantido: true,
      });
    },
  );

  it('sem nome na conta, devolve nome nulo', async () => {
    expect(await google.conferir(await credencial({ name: undefined }))).toMatchObject({
      nome: null,
    });
  });

  it('recusa um token feito para outro site', async () => {
    expect(await google.conferir(await credencial({ aud: 'outro-site' }))).toBeNull();
  });

  it('recusa um token que não é do Google', async () => {
    expect(await google.conferir(await credencial({ iss: 'https://exemplo.com' }))).toBeNull();
    expect(await google.conferir(await credencial({}, outraChave))).toBeNull();
  });

  it('recusa um token vencido ou sem prazo', async () => {
    const haUmaHora = Math.floor(Date.now() / 1000) - 3600;

    expect(await google.conferir(await credencial({ exp: haUmaHora }))).toBeNull();
    expect(await google.conferir(await credencial({ exp: undefined }))).toBeNull();
  });

  it.each(['', 'qualquer texto', 'a.b.c'])('recusa %j', async (texto) => {
    expect(await google.conferir(texto)).toBeNull();
  });

  it('se o Google não responder, recusa em vez de quebrar', async () => {
    const semGoogle = new GoogleJwt(CLIENTE, () => Promise.reject(new TypeError('fetch failed')));

    expect(await semGoogle.conferir(await credencial())).toBeNull();
  });

  it.each([
    ['ana@gmail.com', undefined, true, true],
    ['Ana@GMAIL.com', undefined, true, true],
    ['ana@empresa.com', 'empresa.com', true, true],
    ['ana@empresa.com', undefined, true, false],
    ['ana@gmail.com.exemplo.com', undefined, true, false],
    ['ana@gmail.com', undefined, false, false],
    ['ana@empresa.com', 'empresa.com', false, false],
  ])(
    '%s com hd %s e verificado %s: garantido = %s (D-88)',
    async (email, hd, email_verified, emailGarantido) => {
      expect(await google.conferir(await credencial({ email, hd, email_verified }))).toMatchObject({
        emailGarantido,
      });
    },
  );
});
