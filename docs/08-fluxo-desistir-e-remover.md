# Fluxo: Desistir e remover jogadores

> Última atualização: 23/12/2026
>
> Legenda: **[DEFINIDO]** decidido com o dono do produto · **[PROPOSTA]** sugestão, ainda precisa de validação · **[FUTURO]** fora do MVP
>
> Este documento descreve o passo a passo em texto. As telas serão desenhadas depois, junto com os outros fluxos (D-29).

> **Construído em 23/12/2026**, com uma diferença: a fila ainda não anda sozinha. Onde este documento diz que a vaga vai para a lista de espera, o admin é avisado e toca em **Oferecer a vaga** (RN-132 e D-122).

## 1. Para que serve

Este fluxo cobre as formas de sair de uma partida que dependem de uma decisão de alguém:

| Quem age | O quê | Seção |
|---|---|---|
| Jogador confirmado | **Desiste** da partida | 3 |
| Organizador que joga | **Desiste**, e a organização passa para outra pessoa | 4 |
| Admin | **Remove** um jogador confirmado ou da lista de espera | 5 |
| Admin | **Cancela o convite** de um fixo que ainda não confirmou | 6 |

Em todos os casos, se a pessoa ocupava uma vaga, ela vai para a lista de espera (RN-48). As saídas automáticas, como convite expirado ou confirmação em outra partida no mesmo horário, estão nos outros fluxos.

## 2. Visão geral

```
JOGADOR (confirmado)

Página da partida
  Você está confirmado
  Pode desistir sem registro até qua 03/12 às 20h
  [Desistir]

Desistir dentro do prazo
  "Sua vaga vai para a lista de espera."
  [Desistir]  [Voltar]

Desistir fora do prazo
  "O prazo terminou qua 03/12 às 20h. Se desistir agora,
   fica registrado como desistência tardia no seu histórico."
  Quer explicar o motivo? (opcional)
  [ Ex.: torci o tornozelo ]
  [Desistir mesmo assim]  [Voltar]

ORGANIZADOR QUE JOGA

Desistir, com co-organizador
  "Ao desistir, a organização passa para Bruno,
   que é co-organizador."
  [Desistir]  [Voltar]

Desistir, sem co-organizador
  "Ao desistir, a organização passa para Ana,
   que foi a primeira a entrar na partida."
  [Desistir]  [Voltar]

ADMIN

Página da partida
  Confirmados (10)
    Ana ............................ [Remover]
    Bruno (convite pendente) ....... [Cancelar convite]
  Lista de espera (2)
    Carla .......................... [Remover]

Remover
  "Ana não poderá pedir de novo nesta partida.
   A vaga vai para a lista de espera."
  [Remover]  [Voltar]
```

## 3. Desistir (jogador confirmado)

### 3.1 O prazo fica visível

Enquanto está confirmado, o jogador vê na página da partida até quando pode desistir sem registro, por exemplo "Pode desistir sem registro até qua 03/12 às 20h" (RN-46 e RN-78). Assim ninguém é pego de surpresa pela desistência tardia.

### 3.2 Dentro do prazo

1. O jogador toca em **Desistir**.
2. O app confirma: "Sua vaga vai para a lista de espera." Os botões são **Desistir** e **Voltar**.
3. A situação passa a ser **Desistiu** (RN-47). Isso não entra no histórico que os admins veem (RN-52).

### 3.3 Fora do prazo

1. O jogador toca em **Desistir**.
2. O app avisa: "O prazo terminou qua 03/12 às 20h. Se desistir agora, fica registrado como desistência tardia no seu histórico."
3. O jogador pode escrever uma **justificativa opcional**, por exemplo "torci o tornozelo" (RN-79).
4. Ao tocar em **Desistir mesmo assim**, a situação passa a ser **Desistiu tarde** (RN-47). O registro entra no histórico junto com a justificativa, como acontece com as faltas (RN-50 e RN-52).
5. No MVP não existe punição. A desistência tardia só fica registrada (RN-51).

### 3.4 Depois da desistência

- A vaga vai para a lista de espera (RN-48). Se a lista estiver vazia, a vaga fica aberta e os admins recebem o aviso com a mensagem pronta (RN-75).
- Os admins recebem um aviso, por exemplo "Ana desistiu de Vôlei qui 04/12. A vaga foi oferecida a Carla." (RN-80).
- Se a partida ficar abaixo do mínimo, vale a RN-19: antes do prazo para fechar, ela volta para Aberta; depois, vai para Aguardando decisão.
- Quem desistiu pode pedir para participar de novo. O pedido passa por aprovação, e a posição na lista de espera, se houver, segue a hora do pedido novo (RN-34).
- Depois que o jogo começa, o botão **Desistir** some. Quem não foi pode ser marcado como faltoso (RN-49).

## 4. Organizador que desiste

O organizador que joga pode desistir como qualquer confirmado, mas a partida não pode ficar sem organizador (RN-81).

1. Ao tocar em **Desistir**, o app mostra quem vai assumir, por exemplo "Ao desistir, a organização passa para Bruno, que é co-organizador."
2. A passagem é **automática e obrigatória**. O organizador não escolhe quem assume.
3. **Quem assume:**
   1. **Um co-organizador**, se houver, jogando ou não. **[DEFINIDO]** Se houver mais de um, assume quem virou co-organizador primeiro.
   2. **Se não houver co-organizador**, o confirmado que entrou na partida há mais tempo, sem contar o próprio organizador. Para os avulsos, conta a hora do pedido. Para os fixos, conta a hora do convite.
4. **O novo organizador** recebe um aviso e passa a ter todos os poderes de organizador, inclusive adicionar e remover co-organizadores. Se for um co-organizador, ele sai da lista de co-organizadores e vira o organizador. Se não quiser a função e estiver jogando, ele desiste também, e a organização passa adiante pela mesma regra.
5. Os admins recebem o aviso da desistência já com o nome de quem assumiu.
6. **Quem desistiu sai da partida de vez**, inclusive como admin. O novo organizador pode adicioná-lo de volta como co-organizador.
7. A regra do prazo vale para o organizador como para todos: depois do prazo, fica registrado como desistência tardia.
8. **Se não houver co-organizador nem outro confirmado**, o organizador não pode desistir. Ele só pode cancelar a partida.
9. **O organizador que criou a partida sem jogar** não ocupa vaga, então não tem do que desistir, e esta seção não vale para ele. Sair da organização sem jogar fica fora do MVP.

**[DEFINIDO]** O co-organizador que joga e desiste deixa só a vaga e continua como co-organizador (RN-82). Ser admin não depende de jogar (RN-23).

## 5. Remover (admin)

### 5.1 Quem pode remover quem

| Quem remove | Pode remover |
|---|---|
| Qualquer admin | Jogadores confirmados e pessoas da lista de espera que não são admins |
| Só o organizador | Co-organizadores (RN-22) |
| Ninguém | O organizador |

Para um co-organizador, o organizador tem duas opções:

- **Remover da organização:** a pessoa deixa de ser admin. Se estiver jogando, continua confirmada.
- **Remover da partida:** a pessoa deixa de ser admin e perde a vaga. Vale a mesma regra de qualquer remoção (seção 5.2).

### 5.2 Como funciona

1. Na página da partida, o admin toca em **Remover** ao lado do nome.
2. O app pede confirmação, porque a remoção não tem volta: "Ana não poderá pedir de novo nesta partida. A vaga vai para a lista de espera." (RN-68 e RN-84).
3. Ao confirmar:
   - a situação da pessoa passa a ser **Removido**;
   - se ela ocupava uma vaga, a vaga vai para a lista de espera (RN-48), e vale a RN-19 se a partida ficar abaixo do mínimo;
   - se ela estava na lista de espera, só sai da fila.
4. A pessoa recebe um **aviso neutro, sem motivo**, com sugestões de outros jogos com vaga no mesmo dia, como na recusa (RN-69 e RN-84):

```
Você não está mais na partida Vôlei de quadra, qui 04/12 às 20h.

Outros jogos com vaga nesse dia:
· Vôlei de areia · 19h · 2 vagas
[ Ver jogos ]
```

5. **A remoção não entra no histórico** (RN-84). Nem sempre a pessoa fez algo errado, e ela não teria como se explicar.

### 5.3 Remoção por engano

A remoção não tem volta pela regra da RN-68. Se foi engano, o admin pode adicionar a pessoa como fixo, se houver vaga, como na recusa (RN-33).

## 6. Cancelar convite (fixo que ainda não confirmou)

Serve para corrigir um convite, por exemplo quando o admin convidou a pessoa errada (RN-83).

1. Na lista de confirmados, o fixo que ainda não respondeu aparece como "convite pendente", com o botão **Cancelar convite**.
2. Ao cancelar, a vaga reservada pelo convite vai para a lista de espera (RN-27).
3. **Não fica registrado** e **não impede** a pessoa de pedir para participar depois.
4. **[DEFINIDO]** A pessoa não é avisada, e o convite sai do sino dela (D-128).

## 7. Avisos deste fluxo

Todos chegam por notificação push e e-mail, a qualquer hora:

| Aviso | Para quem |
|---|---|
| "Ana desistiu. A vaga foi oferecida a Carla." | Admins (RN-80) |
| "Você agora é o organizador de Vôlei qui 04/12." | Quem assumiu a organização (RN-81) |
| "Você não está mais na partida", com sugestões de outros jogos | Quem foi removido (RN-84) |
| **[DEFINIDO]** "Seu convite para Vôlei qui 04/12 foi cancelado." | Fixo com convite cancelado (RN-83) |

## 8. Situações especiais

- **Desistência na reta final**, a menos de 30 minutos do jogo: a vaga vai para toda a lista de espera ao mesmo tempo (RN-45).
- **Desistência de madrugada:** a oferta para a lista de espera só sai às 7h (RN-44). O aviso para os admins chega na hora.
- **Organizador desiste e quem assumiria está aguardando nova confirmação** depois de uma mudança: essa pessoa ainda ocupa a vaga e conta como confirmada (RN-20), então assume normalmente.

## 9. Fora deste fluxo

- Editar e cancelar a partida: ver o [Fluxo: Editar e cancelar](09-fluxo-editar-e-cancelar.md).
- Confirmar de novo depois de uma mudança: ver o [Fluxo: Editar e cancelar](09-fluxo-editar-e-cancelar.md).
- Marcar faltas e justificar: ver o [Fluxo: Depois do jogo](11-fluxo-depois-do-jogo.md).

## 10. Regras relacionadas

RN-19, RN-20, RN-22, RN-23, RN-27, RN-33, RN-34, RN-44 a RN-52, RN-68, RN-69, RN-75 e RN-78 a RN-84.
