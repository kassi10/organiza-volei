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
  HORARIO_INVALIDO: 'Confira a data e a hora do jogo.',
  HORARIO_PASSADO: 'Esse horário já passou. Escolha outro.',
  DATA_LONGE: 'Escolha uma data em até 1 ano.',
  DURACAO_INVALIDA: 'A duração vai de 30 minutos a 8 horas.',
  QUADRA_INVALIDA: 'Escreva o nome da quadra.',
  VAGAS_INVALIDAS: 'O total de vagas vai de 2 a 40.',
  MINIMO_INVALIDO: 'O mínimo vai de 2 até o total de vagas.',
  POSICAO_INVALIDA: 'Marque sua posição, ou só "Jogo em qualquer".',
  PRAZO_PARA_FECHAR_INVALIDO: 'Esse prazo precisa ficar entre agora e o início do jogo.',
  PRAZO_PARA_DESISTIR_INVALIDO: 'Esse prazo precisa ficar entre agora e o início do jogo.',
  PRECO_INVALIDO: 'Confira o preço, como 20 ou 20,50.',
  TEXTO_LONGO: 'Um dos textos ficou longo demais.',
  MUITAS_PARTIDAS: 'Você já criou muitas partidas hoje. Tente de novo amanhã.',
  PARTIDA_NAO_ENCONTRADA: 'Não achamos essa partida. Confira o link.',
  PARTIDA_JA_COMECOU: 'Este jogo já começou.',
  NAO_PODE_PEDIR_DE_NOVO: 'Você não pode pedir de novo nesta partida.',
  VOCE_ORGANIZA: 'Você organiza esta partida.',
  PEDIDO_JA_RESPONDIDO: 'Seu pedido já foi respondido.',
  NAO_PARTICIPA: 'Você não está nesta partida.',
  MUITOS_PEDIDOS: 'Você já pediu para entrar em muitas partidas hoje. Tente de novo amanhã.',
  SO_QUEM_ORGANIZA: 'Só quem organiza a partida pode fazer isso.',
} as const;

export type CodigoDeErro = keyof typeof MENSAGENS;

export class ErroDeRegra extends Error {
  constructor(readonly codigo: CodigoDeErro) {
    super(MENSAGENS[codigo]);
    this.name = 'ErroDeRegra';
  }
}
