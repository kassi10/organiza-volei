# Fluxo: Aprovar e recusar pedidos (admin)

> Última atualização: 19/12/2026
>
> Legenda: **[DEFINIDO]** decidido com o dono do produto · **[PROPOSTA]** sugestão, ainda precisa de validação · **[FUTURO]** fora do MVP
>
> Este documento descreve o passo a passo em texto. As telas serão desenhadas depois, junto com os outros fluxos (D-29).

## 1. Para que serve

O admin (organizador ou co-organizador) decide quem entra na partida (RN-28). Este fluxo vai do aviso de novos pedidos até cada pessoa ficar **Confirmada**, **na lista de espera** ou **Recusada**.

Ele serve para dois momentos:

- **Primeira partida do grupo:** todo mundo do grupo chega como pedido, e o admin aprova vários de uma vez (seção 7).
- **Avulsos:** pessoas de fora do grupo, que o admin talvez não conheça. Ele olha o histórico e a mensagem, pode conversar pelo WhatsApp e decide (seções 5 e 6).

## 2. Por onde começa

- **Aviso de novos pedidos**, por notificação push ou e-mail. Os pedidos chegam agrupados, por exemplo "5 novos pedidos em Vôlei qui 04/12" (RN-63).
- **Lembrete de pedidos parados** (seção 9).
- **Página da partida**, na visão do admin: a seção **Pedidos pendentes (N)**.

## 3. Visão geral

```
Aviso: "5 novos pedidos em Vôlei qui 04/12"
        ↓
Pedidos pendentes (5) · 3 vagas livres
  [x] Ana     18h02   Levantador · 12 jogos · 0 faltas
  [x] Bruno   18h05   Ponteiro · ainda não jogou pelo app
  [ ] Carla   18h10   Jogo em qualquer · 8 jogos · 2 faltas   💬 mensagem
  [x] Diego   18h11   Central · 5 jogos · 0 faltas
  [ Aprovar selecionados (3) ]
     → "3 ficam confirmados." [Confirmar]

Tocar num nome → detalhe do pedido
  Posição · Mensagem · histórico completo, com as justificativas
  Telefone [Conversar no WhatsApp]
  [Aprovar]  [Recusar]

Recusar
  "Carla não poderá pedir de novo nesta partida."
  O que ela recebe:
   (•) Mensagem padrão, sem motivo
   ( ) Time já fechado com o grupo
   ( ) Nível diferente do esperado
   ( ) Histórico de faltas ou desistências tardias
  [Recusar]  [Voltar]
```

## 4. Lista de pedidos pendentes

- No topo aparecem quantos pedidos estão pendentes e quantas vagas estão livres. Assim, o admin sabe se quem ele aprovar vai ficar confirmado ou ir para a lista de espera.
- Os pedidos aparecem na ordem em que foram feitos.
- Cada linha mostra:
  - o nome;
  - a hora do pedido;
  - a **posição**, quando a partida pede (RN-111);
  - o **resumo do histórico**: jogos cumpridos e faltas (RN-52). **[DEFINIDO]** As desistências tardias aparecem no resumo só quando houver alguma. Quem nunca jogou aparece como "ainda não jogou pelo app";
  - um ícone 💬 quando o pedido tem mensagem (RN-66).
- Todos vêm marcados para o **Aprovar selecionados** (RN-62). O admin desmarca quem não quer aprovar agora.
- Tocar no nome abre o detalhe do pedido.

### 4.1 Jogos cumpridos

**[DEFINIDO]** "Jogos cumpridos" são as partidas já encerradas que aconteceram, em que a pessoa estava confirmada e não foi marcada como faltosa (RN-52). Uma falta marcada depois do jogo, dentro das 48 horas (RN-49), tira aquele jogo da conta e soma uma falta.

## 5. Detalhe do pedido

| Informação | Detalhe |
|---|---|
| Nome e hora do pedido | |
| Posição | As posições marcadas, ou "jogo em qualquer", quando a partida pede (RN-108 e RN-111). Serve para o admin decidir. Não reserva vaga (RN-110) |
| Mensagem | A mensagem opcional que a pessoa escreveu (RN-66) |
| Histórico completo | Jogos cumpridos, faltas e desistências tardias, com as justificativas das faltas (RN-50 e RN-52) |
| Telefone | Visível porque a pessoa pediu para entrar (RN-04). O botão **Conversar no WhatsApp** abre uma conversa com ela, sem custo, e não usa a API paga do WhatsApp (D-08) |

Os botões são **Aprovar** e **Recusar**.

## 6. Aprovar um pedido

1. O admin toca em **Aprovar**. Não há confirmação, porque aprovar tem volta: se foi por engano, o admin pode remover a pessoa (seção 10).
2. O resultado depende das vagas (RN-30):
   - **Com vaga:** a pessoa fica **Confirmada** e passa a ver as orientações. Se a partida atingir o mínimo, ela fica Confirmada (RN-18).
   - **Sem vaga:** a pessoa vai para a **lista de espera**, e o botão aparece como **Aprovar para a lista de espera**. A posição na fila segue a hora do pedido, não a hora da aprovação (RN-30). Por isso, quem pediu antes fica na frente, mesmo que seja aprovado depois.
3. Ao ficar Confirmada, a pessoa sai dos pedidos, das listas de espera e dos convites de outras partidas no mesmo horário (RN-37).
4. A pessoa recebe o aviso por notificação push e e-mail.

O admin pode aprovar fora da ordem dos pedidos. Quem decide quem entra é ele.

## 7. Aprovar vários de uma vez

1. Na lista, o admin deixa marcados os pedidos que quer aprovar e toca em **Aprovar selecionados**.
2. Antes de concluir, o app mostra o resultado e pede confirmação:

```
Aprovar 5 pedidos?
3 ficam confirmados e 2 vão para a lista de espera.

[ Confirmar ]   [ Voltar ]
```

3. Os pedidos são aprovados na ordem em que foram feitos: enquanto houver vaga, as pessoas ficam Confirmadas, e as demais vão para a lista de espera nessa mesma ordem (RN-62). A posição não muda essa ordem (RN-110).
4. Quem foi desmarcado continua pendente.

## 8. Recusar um pedido

1. O admin toca em **Recusar**.
2. O app pede confirmação, porque recusar não tem volta. A pessoa não pode pedir de novo nesta partida (RN-33 e RN-69).
3. Na mesma tela, o admin escolhe o que a pessoa vai receber:
   - **Mensagem padrão, sem motivo**, que já vem marcada;
   - ou um dos **motivos prontos**:
     - "Time já fechado com o grupo";
     - "Nível diferente do esperado";
     - "Histórico de faltas ou desistências tardias".
4. Ao tocar em **Recusar**, a situação da pessoa passa a ser **Recusado**.

### 8.1 O que o jogador recusado recebe

Por notificação push e e-mail:

```
Seu pedido para Vôlei de quadra, qui 04/12 às 20h, não foi aceito.
Motivo: time já fechado com o grupo.          ← só se o admin escolher um motivo

Outros jogos com vaga nesse dia:
· Vôlei de areia · 19h · 2 vagas
· Vôlei de quadra · 21h · 1 vaga
[ Ver jogos ]
```

- As sugestões mostram partidas públicas com vaga no mesmo dia. Ficam de fora as partidas em que a pessoa já foi recusada ou que ela não poderia pedir (RN-33 e RN-35).
- Se não houver nenhuma partida no mesmo dia, aparece só o botão **Ver jogos**, que abre a lista de jogos.

## 9. Lembrete de pedidos parados

Um pedido pode ficar sem resposta até o jogo começar (RN-31), e o jogador fica sem saber se vai jogar. Por isso, os admins recebem lembretes (RN-70):

- Se um pedido espera resposta há **mais de 12 horas**, os admins recebem um lembrete, no máximo **um por dia** por partida.
- Nas **últimas 24 horas antes do jogo**, o lembrete sai quando um pedido completa **2 horas** sem resposta.
- O lembrete reúne todos os pedidos pendentes da partida, por exemplo: "3 pedidos esperando resposta em Vôlei qui 04/12".
- **Nunca de madrugada:** um lembrete que cairia entre 23h e 7h sai às 7h.

## 10. Situações especiais

- **Dois admins respondendo ao mesmo tempo:** vale a primeira resposta. O outro admin vê quem respondeu e quando, por exemplo "Aprovado por Ana às 18h20" (RN-71).
- **O jogador cancelou o pedido** enquanto o admin olhava a lista: o pedido aparece como "Cancelado pelo jogador" e não pode mais ser respondido (RN-32).
- **O jogador foi confirmado em outra partida no mesmo horário:** o pedido sai da lista automaticamente (RN-37).
- **O jogo começou:** os pedidos sem resposta são cancelados (RN-31).
- **A partida foi cancelada:** quem tem pedido pendente é avisado (RN-20).
- **Recusou por engano:** o admin pode adicionar a pessoa como fixo, se houver vaga (RN-33).
- **Aprovou por engano:** o admin pode remover a pessoa. Ver o [Fluxo: Desistir e remover](08-fluxo-desistir-e-remover.md) (RN-68 e RN-84).

## 11. Fora deste fluxo

- Lista de espera e ofertas de vaga: ver o [Fluxo: Lista de espera](07-fluxo-lista-de-espera.md).
- Remover jogadores da partida: ver o [Fluxo: Desistir e remover](08-fluxo-desistir-e-remover.md).
- Marcar faltas depois do jogo: ver o [Fluxo: Depois do jogo](11-fluxo-depois-do-jogo.md).

## 12. Regras relacionadas

RN-04, RN-18, RN-20, RN-28 a RN-33, RN-35, RN-37, RN-49, RN-50, RN-52, RN-62, RN-63, RN-66, RN-68, RN-69 a RN-71, RN-108, RN-110 e RN-111.
