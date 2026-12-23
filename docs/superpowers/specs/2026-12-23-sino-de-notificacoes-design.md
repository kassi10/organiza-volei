# Sino de notificações

> Aprovado pelo dono do produto em 23/12/2026.

**Por quê:** a pessoa quer ver dentro do app o que aconteceu, como um pedido aprovado ou um convite aceito, sem depender do e-mail.

## Abordagens
- **A. Sino no topo, ao lado do nome (escolhida).** Aparece em toda tela com menu e não aperta o menu de baixo.
- **B. Quarto item no menu de baixo.** Mais perto do polegar, mas ocupa um espaço fixo para um uso rápido.

## O que faz
- O sino mostra quantas notificações são novas. Tocar abre `/notificacoes`, com as últimas 30. Abrir a lista marca como lidas as que ela mostrou.
- Tocar numa notificação abre a partida. Num pedido novo, abre os pedidos.
- Entra tudo o que já gera aviso. **Só no sino**, para os admins: cada pedido, com o nome, e cada convite aceito.
- O nome das pessoas aparece no sino, porque quem vê já está dentro do app.
- As notificações duram 30 dias. O número é buscado ao abrir ou voltar para o app e ao trocar de tela.
- **Convite cancelado não avisa ninguém:** nem e-mail, nem notificação no celular, nem sino. O convite que estava no sino da pessoa também sai.

## Como
- A tabela `notificacoes` guarda o fato (tipo, partida, quem), na mesma transação da mudança. O texto é montado na leitura.
- `Avisos` grava no sino junto com as tarefas de e-mail e de celular.
- O relógio apaga as vencidas.

## Fora
Atualizar em tempo real, apagar uma notificação e escolher quais receber.
