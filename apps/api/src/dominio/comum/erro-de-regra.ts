/** O que a pessoa lê quando uma regra impede a ação. A API devolve o código e a mensagem. */
const MENSAGENS = {
  EMAIL_INVALIDO: 'Confira o e-mail.',
  NOME_INVALIDO: 'Escreva seu nome.',
  TELEFONE_INVALIDO: 'Digite um celular com DDD, como (49) 99999-9999.',
  DATA_INVALIDA: 'Confira a data de nascimento.',
  ALTURA_INVALIDA: 'Confira a altura, como 1,78.',
  MENOR_DE_18: 'O Voleka é só para maiores de 18 anos.',
  TERMOS_MUDARAM: 'Os termos mudaram. Recarregue a página e aceite de novo.',
  CODIGO_ERRADO: 'Código errado. Confira e tente de novo.',
  CODIGO_VENCIDO: 'Esse código não vale mais. Peça outro.',
  CADASTRO_VENCIDO: 'Demorou demais. Entre de novo para terminar o cadastro.',
  GOOGLE_RECUSADO: 'Não deu para entrar com o Google. Use o código por e-mail.',
  CONFIRME_POR_CODIGO: 'Para proteger sua conta, confirme este e-mail com um código.',
  AGUARDE_PARA_REENVIAR: 'Espere um minuto para pedir outro código.',
  MUITOS_CODIGOS: 'Muitos pedidos de código. Tente de novo em uma hora.',
  MUITOS_CODIGOS_HOJE: 'Muitos pedidos de código hoje. Tente de novo amanhã.',
  EMAIL_LOTADO: 'O login por e-mail chegou ao limite de hoje. Tente de novo amanhã.',
  EMAIL_NAO_ENVIADO: 'Não conseguimos enviar o código. Tente de novo.',
} as const;

export type CodigoDeErro = keyof typeof MENSAGENS;

export class ErroDeRegra extends Error {
  constructor(readonly codigo: CodigoDeErro) {
    super(MENSAGENS[codigo]);
    this.name = 'ErroDeRegra';
  }
}
