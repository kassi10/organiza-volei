# Fluxo: Editar e cancelar a partida

> Última atualização: 19/12/2026
>
> Legenda: **[DEFINIDO]** decidido com o dono do produto · **[PROPOSTA]** sugestão, ainda precisa de validação · **[FUTURO]** fora do MVP
>
> Este documento descreve o passo a passo em texto. As telas serão desenhadas depois, junto com os outros fluxos (D-29).

## 1. Para que serve

Depois de criada, a partida pode mudar: a quadra só estava livre em outro horário, o preço mudou, choveu. Este fluxo cobre:

- o **admin editando** a partida (seção 3);
- os **confirmados confirmando de novo** quando a mudança afeta a decisão de jogar (seção 4);
- o **admin cancelando** a partida (seção 5).

## 2. Visão geral

```
ADMIN — editar
  Editar partida: uma página com os blocos
    O jogo · Quando e onde · Vagas e prazos · Detalhes
    No bloco O jogo, o formato, o jeito de jogar e as regras combinadas seguem a modalidade
  [Salvar]
   → "Mudar o horário vai pedir que 9 confirmados confirmem
      de novo até qua 03/12 às 20h."  [Salvar mudança] [Voltar]
   → [Compartilhar no grupo], com a mensagem pronta da mudança
  Página da partida: "Confirmaram de novo: 6 de 9"

JOGADOR — confirmar de novo
  Aviso: "Vôlei qui 04/12 mudou. Você continua?
          Responda até qua 03/12 às 20h."
  Página da partida
    A partida mudou
    Antes: qui 04/12 às 20h
    Agora: sex 05/12 às 20h
    [Continuo]  [Não posso mais]

ADMIN — cancelar
  "Todos serão avisados: 10 confirmados, 2 na lista de espera
   e 1 pedido pendente. Não dá para desfazer."
  Quer explicar o motivo? (opcional)
  [ Ex.: a quadra fechou por causa da chuva ]
  [Cancelar partida]  [Voltar]
   → [Compartilhar no grupo], com a mensagem pronta
```

## 3. Editar (admin)

### 3.1 Quem pode e quando

- Qualquer admin pode editar: o organizador e os co-organizadores (RN-22).
- Partidas **canceladas** ou **encerradas** não podem ser editadas (RN-89).
- A data e a hora não podem ir para o passado (RN-89).

### 3.2 A tela

Uma página só, com os mesmos blocos da criação: **O jogo**, **Quando e onde**, **Vagas e prazos** e **Detalhes** (D-54). Os campos são os mesmos do [fluxo de criar partida](04-fluxo-criar-partida.md). Não há os quatro passos, porque normalmente se muda um campo só.

### 3.3 O que cada mudança causa

| Campo | O que acontece |
|---|---|
| Data, horário ou duração | Todos os confirmados **confirmam de novo** (RN-20). A duração conta porque muda a hora de término, e o jogo pode passar a coincidir com outra partida da pessoa |
| Local | Todos os confirmados **confirmam de novo** (RN-20). Exceção: a primeira vez que o local é informado numa partida com local a definir gera só um aviso (RN-58) |
| Modalidade ou categoria | Todos os confirmados **confirmam de novo** (RN-20). A pessoa confirmou para outro tipo de jogo. Se a partida passa a pedir posição, o admin informa o jeito de jogar, e quem confirma de novo marca a posição (RN-113) |
| Jeito de jogar | Só um aviso para os participantes (RN-85 e RN-112). Ninguém confirma de novo só por isso. Se a partida passou a pedir posição, cada confirmado, cada pessoa da lista de espera e cada pedido pendente informa depois, sem perder o lugar. Quem ainda não informou aparece como "posição a informar" |
| Formato | Só um aviso (RN-118). O total de vagas não muda sozinho. Se a areia passa a 5x5 ou 6x6, o admin informa o jeito de jogar, e quem passou a precisar de posição informa depois (RN-113) |
| Bloqueio, líbero ou outras regras | Só um aviso para os participantes (RN-116 e RN-118). Se a partida deixa de usar líbero, o líbero some das posições |
| Nível | Só um aviso para os participantes (RN-85) |
| Preço | Só um aviso para os participantes (RN-20) |
| Orientações | Aviso só para os confirmados, que são os únicos que as veem além dos admins (RN-85 e D-92) |
| Total de vagas | **Aumentar:** as vagas novas vão primeiro para a lista de espera (RN-38). **Diminuir:** só até a soma de confirmados e convites pendentes (RN-15). **[DEFINIDO]** As vagas em oferta para a lista de espera também entram nessa soma |
| Mínimo | Sem aviso. A situação da partida é recalculada: pode ficar Confirmada (RN-18), ou voltar para Aberta ou Aguardando decisão (RN-19) (RN-85) |
| Prazo para fechar | Sem aviso para os jogadores. Não pode ir para o passado (RN-85) |
| Prazo para desistir | Depois que alguém confirmou, **só pode ser adiado**, nunca antecipado. Senão, alguém poderia virar desistência tardia de uma hora para outra (RN-86) |
| Visibilidade | Sem aviso (RN-85) |

### 3.4 Antes e depois de salvar

1. O admin toca em **Salvar**.
2. Se a mudança afeta alguém, o app mostra o efeito antes de concluir (RN-87):

```
Mudar o horário vai pedir que 9 confirmados confirmem
de novo até qua 03/12 às 20h.

[ Salvar mudança ]   [ Voltar ]
```

3. Depois de salvar, o app oferece **Compartilhar no grupo**, com a mensagem pronta da mudança (seção 6).

### 3.5 Acompanhar quem confirmou de novo

A página da partida mostra o andamento, por exemplo "Confirmaram de novo: 6 de 9". Na lista de confirmados, quem ainda não respondeu aparece como "aguardando confirmação".

## 4. Confirmar de novo (jogador)

### 4.1 Quem precisa confirmar

- Todos os **confirmados**, inclusive os admins que jogam (RN-20).
- **O admin que fez a mudança já fica confirmado de novo**, sem precisar responder (RN-88).
- Enquanto não responde, a pessoa fica **Aguardando reconfirmação**, continua ocupando a vaga e conta para o mínimo (RN-20).

### 4.2 Prazo para responder

- Até o **prazo para fechar**.
- Se a mudança acontecer depois desse prazo, até **2 horas antes do jogo** (RN-20).
- **[DEFINIDO]** Se a mudança acontecer a menos de 2 horas do jogo, até o **início do jogo**.
- O prazo aparece como horário, por exemplo "Responda até qua 03/12 às 20h", e não como contagem regressiva, como nas ofertas de vaga (D-42).

### 4.3 O aviso e a tela

O aviso chega por notificação push e e-mail: "Vôlei qui 04/12 mudou. Você continua? Responda até qua 03/12 às 20h." Na página da partida:

```
A partida mudou
Antes: qui 04/12 às 20h
Agora: sex 05/12 às 20h
Responda até qua 03/12 às 20h

[ Continuo ]   [ Não posso mais ]
```

- O "antes" é sempre a versão que a pessoa confirmou (RN-88).
- Se mudaram vários campos, todos aparecem no "antes" e no "agora".

### 4.4 Respostas

| Resposta | O que acontece |
|---|---|
| **Continuo** | A pessoa volta a ficar **Confirmada**. Se a mudança de modalidade fez a partida pedir posição, ela marca a posição nesta tela (RN-113) |
| **Não posso mais** | A pessoa sai como **Saiu após mudança**, **sem registro** de desistência. A vaga vai para a lista de espera (RN-20) |
| **Não respondeu até o prazo** | O mesmo que "Não posso mais": sai sem registro, e a vaga vai para a lista de espera (RN-20) |

### 4.5 Conflito com outra partida

O **Continuo** segue as regras de uma partida por horário (RN-35 a RN-37 e RN-88):

- Se a pessoa já está confirmada em outra partida no novo horário, o botão **Continuo** fica bloqueado, com o aviso "Você já está confirmado em [outra partida] nesse horário". Ela só pode sair desta partida, ou desistir da outra antes.
- Se ela tem pedido pendente, convite ou lugar na lista de espera de outra partida no novo horário, o aviso da RN-37 aparece na mesma tela, acima dos botões.

### 4.6 Várias mudanças seguidas

Se a partida muda de novo antes de a pessoa responder, vale **só a última mudança** (RN-88). O prazo é recalculado, e a tela mostra o "antes" (a versão que a pessoa confirmou) e o "agora" (a versão mais recente).

### 4.7 Quem só recebe um aviso

Estas pessoas não precisam confirmar de novo e **mantêm o lugar** (RN-20):

- fixos com convite pendente: confirmam pelo link já vendo os dados novos;
- quem está na lista de espera;
- quem tem pedido pendente.

Mudar o jeito de jogar também é só um aviso (RN-112). Quem passou a precisar de posição informa na página da partida, sem prazo, e mantém o lugar. Isso não entra em "Precisa de você" (RN-103).

## 5. Cancelar

### 5.1 Quem pode e quando

Qualquer admin pode cancelar a partida (RN-22), em qualquer situação, menos encerrada ou já cancelada. Cancelar também é uma das opções quando o prazo vence sem o mínimo (RN-16).

### 5.2 A tela

```
Cancelar a partida?

Todos serão avisados: 10 confirmados, 2 na lista de espera
e 1 pedido pendente. Não dá para desfazer.

Quer explicar o motivo? (opcional)
[ Ex.: a quadra fechou por causa da chuva ]

[ Cancelar partida ]   [ Voltar ]
```

- O motivo é **texto livre e opcional** (RN-90). Aqui o risco de briga é baixo, porque o aviso vai para quem estava no jogo e explica o que aconteceu.

### 5.3 O que acontece ao cancelar

- A partida passa para **Cancelada** e sai da lista de jogos.
- Todos são avisados por notificação push e e-mail, com o motivo, se o admin escreveu: confirmados, quem aguarda reconfirmação, fixos com convite pendente, lista de espera e quem tem pedido pendente (RN-20).
- **Ninguém fica com registro** de desistência (RN-90).
- Os pedidos pendentes são cancelados, a lista de espera é encerrada e as ofertas em andamento deixam de valer (RN-90).
- O app oferece **Compartilhar no grupo**, com a mensagem pronta do cancelamento (seção 6).
- Na página da partida cancelada, os admins veem o botão **Criar de novo** (RN-61), para remarcar.

## 6. Mensagens prontas

**Mudança que exige confirmar de novo:**

```
⚠️ Mudança no jogo
🏐 Vôlei de quadra · Misto
📅 Agora: sexta, 05/12, às 20h (era quinta, 04/12)
Quem estava confirmado precisa confirmar de novo pelo link
até qua 03/12 às 20h:
https://<endereço-do-app>/p/abc123
```

**Mudança que gera só aviso**, como o preço:

```
ℹ️ Atualização no jogo de quinta, 04/12, às 20h
💰 Agora: R$ 25 por pessoa (média)
https://<endereço-do-app>/p/abc123
```

**Cancelamento:**

```
❌ Jogo cancelado
🏐 Vôlei de quadra · Misto · quinta, 04/12, às 20h
Motivo: a quadra fechou por causa da chuva.      ← só se o admin escrever
```

## 7. Situações especiais

- **Informar o local pela primeira vez** numa partida com local a definir: só aviso, exceto se for depois do prazo para desistir (RN-58). Ver o [fluxo de criar partida](04-fluxo-criar-partida.md), seção 6.
- **Mudança que coloca o jogo a menos de 24 horas:** as ofertas de vaga passam a ter 10 minutos para aceitar, pela regra normal (RN-39).
- **Reverter uma mudança:** é tratado como uma mudança nova. Quem já saiu com "Não posso mais" não volta sozinho e precisa pedir para participar de novo.

## 8. Fora deste fluxo

- Decisão quando o prazo vence sem o mínimo: ver o [Fluxo: Prazo vencido sem o mínimo](10-fluxo-prazo-sem-minimo.md).
- Marcar faltas e justificar: ver o [Fluxo: Depois do jogo](11-fluxo-depois-do-jogo.md).

## 9. Regras relacionadas

RN-15, RN-16, RN-18 a RN-20, RN-22, RN-35 a RN-37, RN-39, RN-42, RN-58, RN-61, RN-85 a RN-90 e RN-107 a RN-118.
