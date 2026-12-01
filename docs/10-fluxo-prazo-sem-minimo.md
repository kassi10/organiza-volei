# Fluxo: Prazo vencido sem o mínimo

> Última atualização: 01/12/2026
>
> Legenda: **[DEFINIDO]** decidido com o dono do produto · **[PROPOSTA]** sugestão, ainda precisa de validação · **[FUTURO]** fora do MVP
>
> Este documento descreve o passo a passo em texto. As telas serão desenhadas depois, junto com os outros fluxos (D-29).

## 1. Para que serve

O prazo para fechar é o momento em que o organizador precisa saber se o jogo acontece. Com quadra reservada, é quando ele decide se mantém a reserva. Sem quadra, é quando ele decide se vai reservar (D-24).

Se o prazo vence sem o mínimo, o app não decide sozinho. Ele pergunta aos admins o que fazer (RN-16).

## 2. Quando acontece

A partida fica **Aguardando decisão** quando:

- o prazo para fechar vence sem atingir o mínimo (RN-16);
- a partida já tinha o mínimo, mas fica abaixo dele depois do prazo porque alguém saiu (RN-19).

## 3. Visão geral

```
ADMIN

Aviso: "O prazo de Vôlei qui 04/12 venceu com 8 confirmados
        (mínimo 10). O que fazer?"

Página da partida
  Aguardando decisão
  8 confirmados · mínimo 10 · jogo qui 04/12 às 20h
  [Confirmar mesmo assim]
  [Prorrogar o prazo]
  [Cancelar a partida]

Confirmar mesmo assim
  "O jogo vai acontecer com 8. Todos serão avisados."
  [Confirmar]  [Voltar]  → [Compartilhar no grupo]

Prorrogar o prazo
  Novo prazo: [2h] [6h] [12h] antes do jogo, ou data e hora
  [Prorrogar]  → [Compartilhar no grupo]:
                 "Faltam 2 para fechar o time de quinta!"

Cancelar a partida
  Igual ao fluxo de cancelar, com o motivo já sugerido:
  "Não fechou o mínimo de jogadores"

JOGADOR (confirmado)
  Página da partida: "Faltam 2 para o mínimo.
                      O organizador está decidindo se o jogo acontece."
  Recebe um aviso quando o admin decide
```

## 4. O aviso e a tela do admin

1. Quando a partida fica Aguardando decisão, todos os admins recebem um aviso por notificação push e e-mail, por exemplo: "O prazo de Vôlei qui 04/12 venceu com 8 confirmados (mínimo 10). O que fazer?" (RN-16).
2. O aviso leva à página da partida, que mostra quantos estão confirmados, qual é o mínimo, quando é o jogo e as três opções.
3. Qualquer admin pode decidir. Se dois decidirem ao mesmo tempo, vale a primeira decisão, e o outro vê quem decidiu e quando (RN-96).

## 5. As três decisões

### 5.1 Confirmar mesmo assim

1. O admin toca em **Confirmar mesmo assim**.
2. O app confirma: "O jogo vai acontecer com 8. Todos serão avisados." Os botões são **Confirmar** e **Voltar**.
3. A partida passa para **Confirmada**, e os participantes recebem o aviso de partida confirmada.
4. O app oferece **Compartilhar no grupo**, com a mensagem pronta (seção 8).
5. **A partida continua Confirmada mesmo que mais gente saia depois** (RN-92). O admin já aceitou jogar com menos gente, recebe o aviso de cada desistência (RN-80) e pode cancelar quando quiser.
6. Se o local ainda estiver a definir, os admins recebem o lembrete para reservar a quadra e informar o local (RN-57).

### 5.2 Prorrogar o prazo

1. O admin toca em **Prorrogar o prazo**.
2. Ele escolhe o novo prazo com as mesmas opções rápidas da criação (2h, 6h ou 12h antes do jogo) ou com data e hora exatas. As opções que já passaram ficam desativadas (RN-93).
3. O novo prazo precisa ser no futuro e antes do início do jogo.
4. A partida volta para **Aberta** e continua buscando jogadores.
5. Os confirmados recebem um aviso curto: "O prazo de Vôlei qui 04/12 foi prorrogado até qui 04/12 às 14h."
6. O app oferece **Compartilhar no grupo**, com a mensagem pronta para chamar mais gente (seção 8).
7. Dá para prorrogar mais de uma vez. Se o novo prazo também vencer sem o mínimo, a partida volta para Aguardando decisão.
8. **Os convites que expiraram no prazo original não voltam** (RN-93). O admin pode convidar de novo, se houver vaga (RN-25).

### 5.3 Cancelar a partida

Segue o [fluxo de cancelar](09-fluxo-editar-e-cancelar.md), seção 5. A única diferença é que o motivo já vem preenchido com "Não fechou o mínimo de jogadores", e o admin pode mudar o texto (RN-94).

## 6. Enquanto ninguém decide

- A partida continua na lista de jogos e recebe pedidos normalmente (RN-55). A lista de espera também funciona como sempre.
- **Se o mínimo for atingido**, por novas aprovações ou pela lista de espera, a partida fica **Confirmada sozinha** (RN-18), e a decisão deixa de ser necessária (RN-91).
- **Lembretes para os admins** (RN-95):
  - **2 horas** depois que a partida ficou Aguardando decisão, se ninguém tiver decidido;
  - **2 horas antes do jogo**, se continuar sem decisão;
  - nunca de madrugada: um lembrete que cairia entre 23h e 7h sai às 7h.
- **Se ninguém decidir até a hora do jogo**, a partida passa para **Encerrada**, sem cancelamento automático (RN-17).

## 7. O que o jogador vê

- **Confirmados:** a página da partida mostra "Faltam 2 para o mínimo. O organizador está decidindo se o jogo acontece." Eles recebem um aviso quando o admin decide, qualquer que seja a decisão (RN-16).
- **Quem está na lista de espera ou tem pedido pendente:** recebe o aviso se a partida for confirmada ou cancelada, como em qualquer partida (RN-20).
- **Quem vê a lista de jogos:** a partida aparece normalmente, com quantos faltam para o mínimo (RN-56).

## 8. Mensagens prontas

**Confirmar mesmo assim:**

```
✅ Jogo confirmado
🏐 Vôlei de quadra · Misto · quinta, 04/12, às 20h
📍 Arena Exemplo
Ainda dá para entrar: https://<endereço-do-app>/p/abc123
```

**Prorrogar:**

```
⏳ Faltam 2 para fechar o time de quinta!
🏐 Vôlei de quadra · Misto · quinta, 04/12, às 20h
Prazo até quinta, 04/12, às 14h
https://<endereço-do-app>/p/abc123
```

- A linha "Ainda dá para entrar" só aparece se houver vaga.

## 9. Fora deste fluxo

- Marcar faltas e justificar: ver o [Fluxo: Depois do jogo](11-fluxo-depois-do-jogo.md).
- Minhas partidas: ver o [Fluxo: Minhas partidas e perfil](12-fluxo-minhas-partidas.md).

## 10. Regras relacionadas

RN-16 a RN-20, RN-24, RN-25, RN-55 a RN-57, RN-71, RN-80 e RN-91 a RN-96.
