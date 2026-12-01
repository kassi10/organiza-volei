# Fluxo: Depois do jogo

> Última atualização: 01/12/2026
>
> Legenda: **[DEFINIDO]** decidido com o dono do produto · **[PROPOSTA]** sugestão, ainda precisa de validação · **[FUTURO]** fora do MVP
>
> Este documento descreve o passo a passo em texto. As telas serão desenhadas depois, junto com os outros fluxos (D-29).

## 1. Para que serve

Depois do jogo, o app precisa saber duas coisas para manter o histórico de cada jogador justo (RN-52):

- se o jogo **aconteceu**;
- **quem faltou**.

Este fluxo cobre a pergunta aos admins, a marcação de faltas e a justificativa do jogador. No MVP não existe punição: tudo só fica registrado (RN-51).

## 2. Visão geral

```
ADMIN — logo depois do fim do jogo
  Aviso: "Como foi o jogo de quinta? Alguém faltou?"

  Página da partida
    O jogo aconteceu?
    [Sim]  [Não aconteceu]

    Sim → quem faltou?
      [ ] Ana
      [x] Carla      ← marcado como faltou
      [ ] Diego
      [Salvar]
      → "Carla será avisada e poderá justificar."  [Confirmar]

JOGADOR marcado como faltoso
  Aviso: "Você foi marcado como faltoso em Vôlei qui 04/12.
          Quer explicar o que aconteceu?"
  [ Ex.: tive um imprevisto no trabalho ]
  [Enviar justificativa]
```

## 3. A pergunta "O jogo aconteceu?"

### 3.1 Quando chega

- Os admins recebem o aviso "Como foi o jogo de quinta? Alguém faltou?" no **fim do jogo**, que é o início mais a duração (RN-97).
- Se o fim cair de madrugada, das 23h às 7h, o aviso chega às 7h.
- É **um aviso só**, sem lembrete.
- Partidas canceladas não recebem a pergunta.

### 3.2 Respostas

| Resposta | O que acontece |
|---|---|
| **Sim** | O app mostra a lista de quem estava confirmado, para marcar quem faltou (seção 4). Quem não for marcado ganha um jogo cumprido |
| **Não aconteceu** | Ninguém ganha jogo cumprido nem falta (RN-99) |

### 3.3 Se ninguém responder

| Como a partida terminou | Como conta |
|---|---|
| **Confirmada** | Como jogo que **aconteceu**, sem faltas |
| **Sem decisão**: estava aguardando decisão e virou Encerrada na hora do jogo (RN-17) | Como jogo que **não aconteceu**. É o mais provável quando ninguém decidiu se o jogo ia acontecer |

Essas são as respostas automáticas da RN-98.

### 3.4 Mudar a resposta

Dentro do prazo para marcar faltas (seção 4.1), qualquer admin pode mudar a resposta, por exemplo de "Não aconteceu" para "Sim", e marcar as faltas.

## 4. Marcar faltas

### 4.1 Quem pode e até quando

- Qualquer admin pode marcar e desmarcar faltas (RN-100).
- O prazo vai até **48 horas depois do jogo** (RN-49). **[DEFINIDO]** Dá para marcar a partir do início do jogo, e as 48 horas contam a partir do fim do jogo, que é o início mais a duração.
- **[DEFINIDO]** O admin não pode marcar falta para si mesmo.

### 4.2 Quem aparece na lista

Aparece quem estava **confirmado no início do jogo**, inclusive os admins que jogavam. Não aparece quem saiu antes, por exemplo por desistência, remoção ou falta de nova confirmação depois de uma mudança.

### 4.3 Como marcar

1. Todos aparecem desmarcados. O admin marca só quem faltou.
2. Ao tocar em **Salvar**, o app confirma: "Carla será avisada e poderá justificar."
3. A situação da pessoa passa a ser **Faltou**. Ela recebe um aviso por notificação push e e-mail (RN-50).
4. Se ninguém faltou, o admin não precisa marcar nada.

### 4.4 Desmarcar uma falta

- Dentro das 48 horas, qualquer admin pode desmarcar uma falta marcada por engano (RN-100).
- A falta some do histórico, e o jogo volta a contar como cumprido.
- A pessoa recebe um aviso: "A falta em Vôlei qui 04/12 foi retirada."

## 5. Justificar (jogador)

1. O aviso de falta leva à tela da justificativa: "Você foi marcado como faltoso em Vôlei qui 04/12. Quer explicar o que aconteceu?"
2. A pessoa escreve a justificativa e toca em **Enviar justificativa**.
3. A justificativa pode ser escrita **a qualquer momento**, mesmo depois das 48 horas, e pode ser **editada** (RN-101).
4. Ela aparece junto da falta no histórico, para o próprio jogador e para os admins das partidas em que ele pedir para entrar (RN-52).
5. Se a pessoa foi ao jogo e a falta foi um engano, ela pode dizer isso na justificativa. Dentro das 48 horas, o admin também pode desmarcar a falta.

## 6. Como fica o histórico

| O que aconteceu com a pessoa | O que entra no histórico |
|---|---|
| Estava confirmada, o jogo aconteceu e ela não foi marcada | +1 jogo cumprido |
| Estava confirmada e foi marcada como faltosa | +1 falta, com a justificativa, se houver. Não conta como jogo cumprido |
| Desistiu depois do prazo para desistir | +1 desistência tardia, com a justificativa, se houver (RN-79) |
| Desistiu dentro do prazo, saiu depois de uma mudança, foi removida ou o convite expirou | Nada |
| O jogo não aconteceu | Nada, para ninguém |

## 7. Situações especiais

- **Partida cancelada:** não recebe a pergunta e não gera histórico para ninguém (RN-90).
- **Admin que não jogou:** recebe a pergunta normalmente e pode marcar as faltas dos outros.
- **Pessoa que excluiu a conta:** as participações continuam registradas, mas sem o nome (RN-07).

## 8. Fora deste fluxo

- Minhas partidas: ver o [Fluxo: Minhas partidas e perfil](12-fluxo-minhas-partidas.md).

## 9. Regras relacionadas

RN-07, RN-17, RN-49 a RN-52, RN-79, RN-90 e RN-97 a RN-101.
