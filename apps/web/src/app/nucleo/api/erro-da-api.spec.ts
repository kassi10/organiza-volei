import { HttpErrorResponse } from '@angular/common/http';
import { codigoDe, mensagemDe } from './erro-da-api';

describe('erros da API', () => {
  const regra = new HttpErrorResponse({
    status: 422,
    error: { codigo: 'EMAIL_INVALIDO', mensagem: 'Confira o e-mail.' },
  });

  it('uma regra mostra a mensagem que veio da API', () => {
    expect(mensagemDe(regra)).toBe('Confira o e-mail.');
    expect(codigoDe(regra)).toBe('EMAIL_INVALIDO');
  });

  it.each([new HttpErrorResponse({ status: 0 }), new Error('demorou demais')])(
    'sem resposta, avisa que está sem conexão',
    (erro) => {
      expect(mensagemDe(erro)).toBe('Sem conexão. Tente de novo.');
      expect(codigoDe(erro)).toBeNull();
    },
  );

  it.each([null, 'Bad gateway', { statusCode: 500, message: 'Internal server error' }])(
    'se o servidor falha, não mostra o texto técnico',
    (error) => {
      expect(mensagemDe(new HttpErrorResponse({ status: 500, error }))).toBe(
        'Algo deu errado. Tente de novo.',
      );
    },
  );
});
