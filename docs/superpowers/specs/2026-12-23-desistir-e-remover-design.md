# Desistir, remover e oferecer a vaga — design curto

> 23/12/2026. Abordagem A escolhida pelo dono do produto em 23/12/2026. Desenho aprovado em 23/12/2026.

## Por quê

Hoje só quem espera resposta ou está na fila consegue sair de uma partida. Quem foi confirmado fica preso, e o admin não consegue tirar ninguém. Como a fila ainda não anda sozinha, cada saída também precisa de um jeito de chamar o próximo.

As regras de saída já estão no documento 08. Aqui fica só o que muda ou faltava decidir.

## O que entra

1. **Cancelar pedido e sair da fila:** já existem. Passam a pedir confirmação.
2. **Desistir**, para quem está confirmado (RN-46 a RN-48, RN-78 a RN-82).
3. **Remover**, para o admin tirar confirmados e pessoas da fila (RN-22, RN-68 e RN-84).
4. **Oferecer a vaga** ao primeiro da fila, com um toque do admin.

O aviso de convite (D-121) já foi feito à parte.

## Fora desta vez

- Fila automática, tempo curto para aceitar, madrugada e reta final (funcionalidade 7).
- Confirmar mesmo assim, prorrogar e cancelar a partida (funcionalidades 8 e 10). Abaixo do mínimo, a situação muda sozinha, como já acontece hoje.
- Mostrar o histórico de desistências (funcionalidade 12). Ele só começa a ser guardado.

## Seria um fracasso se

- Alguém fora da fila ficasse com a vaga de quem está nela.
- Uma partida ficasse sem organizador.
- Uma desistência tardia sumisse porque a pessoa pediu para entrar de novo.

## Abordagens consideradas

| Abordagem | Prós | Contras |
|---|---|---|
| **A. O admin oferece a vaga (escolhida)** | Reaproveita o convite, e ninguém fura a fila | Depende de o admin tocar |
| B. Fila automática primeiro | É o resultado final das regras | Outra funcionalidade inteira antes da desistência |
| C. Só abrir a vaga | A mais rápida | Quem está na fila é passado para trás |

## Como funciona

### Desistir

- A página mostra "Pode desistir sem registro até qua 23/12 às 20h" e o botão **Desistir**, que pede confirmação.
- Depois do prazo, a confirmação avisa do registro e aceita uma justificativa opcional, de até 200 letras.
- Vale até o jogo começar. Quem desistiu pode pedir de novo (RN-34).
- Se quem desiste é o organizador, a confirmação diz quem assume: o co-organizador mais antigo ou, sem ele, o confirmado que entrou primeiro. Quem assume é avisado. Sem ninguém para assumir, o app explica que não dá para desistir.
- O co-organizador que desiste continua na organização.
- **[ESCOLHA DO CLAUDE]** A desistência tardia fica guardada à parte do lugar na partida, porque um pedido novo substitui o lugar.

### Remover

- Na página da partida, cada confirmado e cada pessoa da fila ganha **Remover** para o admin. A confirmação diz que a pessoa não poderá pedir de novo.
- Só o organizador remove um co-organizador, que perde a vaga e a função. Ninguém remove o organizador nem a si mesmo.
- A pessoa recebe um aviso sem motivo, com outros jogos do mesmo dia. Para voltar, só se um admin a convidar.

### Oferecer a vaga

- Os admins passam a ver a fila na página da partida, em ordem. Com vaga livre, aparece **Oferecer a vaga a Carla**, sempre para a primeira.
- Carla vira convidada: a vaga fica guardada, ela recebe notificação e e-mail e responde **Vou** ou **Não vou**.
- O prazo é o mesmo do convite (RN-27). **Não vou**, ou deixar vencer, tira da fila, e a pessoa pode pedir de novo.
- **[ESCOLHA DO CLAUDE]** Se o admin cancela a oferta, Carla volta para o mesmo lugar da fila. A oferta não conta nos 3 convites da RN-123.
- **[ESCOLHA DO CLAUDE]** Para ninguém furar a fila, as vagas livres ficam guardadas para quem está nela. Um pedido aprovado ou um fixo novo só ocupa o que sobrar. Quem é aprovado sem sobra entra na fila pela hora do pedido, como hoje.

### Aviso de vaga aberta

- Sai para os admins quando alguém desiste, é removido, recusa o convite ou o deixa vencer. Quem fez a ação não recebe.
- O e-mail diz quem saiu e quem é o próximo da fila. **[ESCOLHA DO CLAUDE]** A notificação não diz nomes, porque aparece na tela bloqueada.

## Na página da partida (admin)

```
Confirmados (10)
  Ana ......................... [Remover]
Lista de espera (2)
  1º Carla .................... [Remover]
  2º Davi ..................... [Remover]
  [ Oferecer a vaga a Carla ]
```

## Por dentro

- Três situações novas: `desistiu`, `desistiu-tarde` e `removido`, com uma migração.
- Uma tabela nova para as desistências tardias: pessoa, partida, quando e justificativa.
- As contagens do painel passam a incluir quem foi aprovado e depois saiu.
- Cada regra tem teste no domínio, e os três caminhos têm teste ponta a ponta.
- Os documentos 02, 03, 07, 08 e 15 mudam junto.
