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
  JA_JOGA_NO_HORARIO: 'Você já está confirmado em outra partida nesse horário.',
  NAO_PODE_PEDIR_DE_NOVO: 'Você não pode pedir de novo nesta partida.',
  VOCE_ORGANIZA: 'Você organiza esta partida.',
  PEDIDO_JA_RESPONDIDO: 'Seu pedido já foi respondido.',
  NAO_PARTICIPA: 'Você não está nesta partida.',
  MUITOS_PEDIDOS: 'Você já fez muitos pedidos hoje. Tente de novo amanhã.',
  SO_QUEM_ORGANIZA: 'Só quem organiza a partida pode fazer isso.',
  SO_O_ORGANIZADOR: 'Só o organizador pode mudar quem organiza.',
  MUITOS_CO_ORGANIZADORES: 'Uma partida tem até 5 co-organizadores.',
  PARTIDA_ENCERRADA: 'Esta partida já terminou.',
  SEM_VAGA: 'Não há vaga para todas as pessoas escolhidas.',
  JA_ESTA_NA_PARTIDA: 'Esta pessoa já está na partida ou já pediu para entrar.',
  MUITOS_CONVITES:
    'Uma das pessoas já foi chamada 3 vezes para esta partida. Mande o link para ela pedir.',
  VAGAS_DA_FILA: 'As vagas livres são de quem está na lista de espera.',
  FILA_MUDOU: 'A lista de espera mudou. Confira de quem é a vez.',
  NINGUEM_PARA_ASSUMIR: 'Não há ninguém para assumir a organização.',
  NAO_ESTA_MAIS_NA_PARTIDA: 'Esta pessoa não está mais na partida.',
  NAO_PODE_REMOVER: 'Você não pode remover esta pessoa.',
  MUITAS_BUSCAS: 'Você procurou muitos telefones. Tente de novo em uma hora.',
  JA_CONFIRMOU: 'Esta pessoa já confirmou a presença.',
  CONVITE_NAO_VALE: 'Este convite não vale mais. Você pode pedir para participar.',
} as const;

export type CodigoDeErro = keyof typeof MENSAGENS;

export class ErroDeRegra extends Error {
  constructor(readonly codigo: CodigoDeErro) {
    super(MENSAGENS[codigo]);
    this.name = 'ErroDeRegra';
  }
}
