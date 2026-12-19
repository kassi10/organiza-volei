# Fluxo: Entrar na partida (jogador)

> Última atualização: 19/12/2026
>
> Legenda: **[DEFINIDO]** decidido com o dono do produto · **[PROPOSTA]** sugestão, ainda precisa de validação · **[FUTURO]** fora do MVP
>
> Este documento descreve o passo a passo em texto. As telas serão desenhadas depois, junto com os outros fluxos (D-29).

## 1. Para que serve

Leva o jogador do momento em que ele abre uma partida até ficar **Confirmado** ou com o **pedido enviado**, pelo celular e em poucos toques.

Há dois tipos de jogador neste fluxo:

| Quem | Como chega | O que faz |
|---|---|---|
| **Fixo** | Pelo link que o admin compartilhou no grupo | Confirma a presença ou recusa o convite (RN-26) |
| **Avulso** | Pelo link ou pela lista de jogos de Chapecó | Pede para participar e espera a aprovação de um admin (RN-28) |

## 2. Por onde começa

- **Link da partida** compartilhado no WhatsApp. É a entrada principal.
- **Lista de jogos de Chapecó** (seção 4).
- **Avisos** de notificação push ou e-mail, que levam direto à página da partida.

## 3. Visão geral

```
Entrada
  Link no WhatsApp ─┐
  Lista de jogos ───┴→ Página da partida (não precisa de login)

Página da partida
  Modalidade · Formato · Categoria · Nível · Jeito de jogar · Regras · Dia e hora · Local · Preço
  Vagas restantes · faltam X para o mínimo
  [botão principal, que muda conforme quem abre]

Botão principal
  Fixo convidado ........ [Confirmar presença]  [Não vou]
  Qualquer outra pessoa . [Pedir para participar]
  Partida lotada ........ [Pedir lugar na lista de espera]
  Pedido já enviado ..... "Aguardando aprovação" · [Cancelar pedido]
  Confirmado ............ orientações do jogo · [Desistir]
  Confirmado em outra
   no mesmo horário ..... bloqueado, mostrando qual é a outra partida
  Recusado .............. "Você não pode pedir de novo nesta partida"
  Cancelada/encerrada ... só mostra a situação, sem botão

Sem login → Entrar (Google ou código por e-mail) → cadastro → a ação continua sozinha

Depois de pedir ou confirmar
  "Quer ser avisado?" → permitir notificações
  No iPhone: antes, adicionar o app à tela inicial
```

## 4. Lista de jogos

Qualquer pessoa pode ver a lista, sem login (RN-02).

- Mostra só partidas **públicas** e futuras, com situação Aberta, Confirmada ou Aguardando decisão, começando pela data mais próxima (RN-55).
- Cada partida aparece num cartão:

```
Qui, 04/12 · 20h às 22h
Vôlei de quadra · 6x6 · Misto · Intermediário a avançado · Posições definidas
📍 Arena Exemplo
3 vagas · faltam 2 para o mínimo
```

- Se o local ainda não foi informado, o cartão mostra "📍 Local a definir" (RN-57).
- Partida lotada aparece como "Lotada — entrar na lista de espera" (RN-55).
- **Filtros** por modalidade, categoria, nível e data/horário (RN-54). Uma partida com faixa de nível aparece no filtro de qualquer nível dentro da faixa (RN-09).
- O cartão mostra o formato (RN-115). Quando a partida pede posição, mostra também o jeito de jogar. Formato e jeito de jogar não são filtro (RN-54, RN-107 e RN-115).
  - **[DEFINIDO]** Data: "Hoje", "Amanhã", "Próximos 7 dias" ou uma data escolhida. Horário: "Manhã" (antes das 12h), "Tarde" (das 12h às 17h59) e "Noite" (a partir das 18h) (D-96).
- **[DEFINIDO]** Se nenhuma partida aparecer, a tela mostra "Nenhum jogo com vaga para esses filtros", um botão **Limpar filtros** e um convite para quem organiza: "Organiza um jogo? **Criar partida**".
- Tocar num cartão abre a página da partida.

## 5. Página da partida

### 5.1 O que aparece

| Informação | Sem login | Logado | Confirmado |
|---|---|---|---|
| Modalidade, formato, categoria e nível | Sim | Sim | Sim |
| Jeito de jogar, quando a partida pede posição (RN-107 e RN-113) | Sim | Sim | Sim |
| Regras combinadas: bloqueio, líbero e outras regras (RN-116) | Sim | Sim | Sim |
| Posição de cada confirmado, quando a partida pede (RN-111) | Não | Sim | Sim |
| Dia, hora e duração | Sim | Sim | Sim |
| Local, com link "Abrir no mapa", ou "Local a definir" | Sim | Sim | Sim |
| Preço médio por pessoa, se informado | Sim | Sim | Sim |
| Vagas restantes e quantos faltam para o mínimo (RN-56) | Sim | Sim | Sim |
| Situação da partida e se está lotada | Sim | Sim | Sim |
| Confirmados | Só a quantidade | Nomes e, se a partida pede, a posição (RN-06 e RN-111) | Nomes e posição |
| **[DEFINIDO]** Nome do organizador | Não | Sim | Sim |
| Orientações | Não | Não | Sim, e também os admins (D-92) |
| Telefone dos admins | Não | Não | Não (RN-64) |

**[DEFINIDO]** O nome do organizador segue a mesma regra dos nomes dos confirmados: só aparece para quem está logado.

### 5.2 Botão principal

O botão muda conforme quem abre a partida:

| Quem abre | O que aparece | O que acontece ao tocar |
|---|---|---|
| Pessoa sem login | **Quero jogar**, ou **Quero entrar na lista de espera** se a partida estiver lotada | Entrar e cadastro (seção 6). Depois, a ação continua sozinha |
| Fixo convidado | "Você foi convidado por [nome do admin]". **Confirmar presença** e **Não vou** | Seção 5.4 |
| Qualquer outra pessoa, com vaga | **Pedir para participar** | Seção 5.3 |
| Qualquer outra pessoa, partida lotada | **Pedir lugar na lista de espera** | Seção 5.3. Se for aprovada, entra na lista de espera (RN-30) |
| Quem tem pedido pendente | "Aguardando aprovação" e **Cancelar pedido** | Cancela o pedido enquanto ele não foi respondido (RN-32) |
| Quem está na lista de espera | "Você é o 3º da lista de espera" e **Sair da lista** | Ver o [fluxo da lista de espera](07-fluxo-lista-de-espera.md) (RN-72 e RN-73) |
| Confirmado | As orientações do jogo, até quando dá para desistir sem registro e **Desistir**. Se a partida pede posição e a pessoa ainda não informou, o botão **Informar posição** (RN-112) | Ver o [fluxo de desistência](08-fluxo-desistir-e-remover.md) (RN-47 e RN-78). A posição pode ser mudada depois (RN-110) |
| Confirmado em outra partida no mesmo horário | Botão bloqueado: "Você já está confirmado em [outra partida] nesse horário" | Nada (RN-35) |
| Recusado nesta partida | "Você não pode pedir de novo nesta partida" | Nada (RN-33) |
| Quem desistiu antes | **Pedir para participar** | O pedido passa por aprovação como qualquer outro (RN-34) |
| Admin da partida | A visão do admin | Ver o [fluxo de criar partida](04-fluxo-criar-partida.md) |
| Qualquer pessoa, partida cancelada ou encerrada | Só a situação, sem botão | Nada |

### 5.3 Pedir para participar

```
Pedir para participar

O organizador vai ver seu nome, seu telefone e seu
histórico de faltas e desistências tardias.

Em que posição você joga nesta partida?
[ ] Levantador  [ ] Ponteiro  [ ] Central
[ ] Oposto  [ ] Líbero  [ ] Jogo em qualquer
(só se a partida pede posição; o líbero só aparece se a partida usa líbero)

Quer dizer algo ao organizador? (opcional)
[ Ex.: sou amigo do Bruno ]

[ Enviar pedido ]
```

1. O app avisa o que os admins vão ver: nome, telefone e histórico de faltas e desistências tardias (RN-04 e RN-52).
2. Se a partida pede posição, a pessoa marca uma ou mais opções, ou só "jogo em qualquer" (RN-108 e RN-109). Sem isso, o pedido não é enviado. No rodízio completo, na areia 2x2 ou 4x4 e no futevôlei, esse campo não aparece. Se a partida não usa líbero, essa opção não aparece (RN-116).
3. A pessoa pode escrever uma mensagem curta e opcional para os admins (RN-66). Ela ajuda a aprovar quem o organizador não conhece, já que o nível do jogador ficou fora do MVP.
4. Ao tocar em **Enviar pedido**, a situação passa a ser **Pedido pendente** e os admins são avisados. Vários pedidos são agrupados num aviso só (RN-63).
5. Enquanto o pedido não for respondido, a pessoa pode cancelá-lo (RN-32). Se o jogo começar antes da resposta, o pedido é cancelado automaticamente (RN-31).
6. Quem ainda não está confirmado em nenhuma partida pode ter pedidos em várias partidas no mesmo horário (RN-36).
7. A posição não reserva vaga. Com vaga, o pedido aprovado confirma a pessoa; sem vaga, ela vai para a lista de espera, na ordem do pedido (RN-30 e RN-110).

### 5.4 Confirmar presença (fixo)

1. O fixo é reconhecido pela conta que o admin adicionou (RN-65). Se ele entrar com outra conta, é tratado como qualquer outra pessoa e precisa pedir para participar.
2. Antes de confirmar, se a pessoa tiver pedido pendente, convite ou lugar na lista de espera de outra partida no mesmo horário, o app avisa:

```
Ao confirmar, você sai de:
· Vôlei de areia, qui 04/12 às 19h (pedido pendente)

[ Confirmar mesmo assim ]   [ Voltar ]
```

   Ao confirmar, ela sai dessas partidas sem registro de desistência e recebe um aviso (RN-37).
3. **Confirmar presença:** se a partida pede posição, o fixo marca a dele antes de confirmar (RN-109). Depois, fica **Confirmada** e passa a ver as orientações. Se com isso a partida atingir o mínimo, ela fica Confirmada (RN-18).
4. **Não vou:** o convite fica **recusado**, sem registro de desistência, e a vaga vai para a lista de espera (RN-27). **[DEFINIDO]** Se mudar de ideia, a pessoa pode pedir para participar como qualquer outra (RN-65).
5. Se o fixo não responder até o prazo para fechar, o convite expira e a vaga é liberada (RN-27). Depois disso, a página mostra o botão de qualquer outra pessoa.

### 5.5 Informar a posição depois

Se o jeito de jogar muda e a partida passa a pedir posição, quem já está na partida recebe só um aviso e **mantém o lugar** (RN-112).

1. Na página da partida, o confirmado, quem está na lista de espera e quem tem pedido pendente veem **Informar posição**.
2. A pessoa marca as posições do mesmo jeito do pedido (RN-108). Até informar, o confirmado aparece como "posição a informar".
3. Depois de informada, a posição pode ser mudada a qualquer momento, sem nova aprovação (RN-110).
4. Informar a posição **não tem prazo** e não entra em "Precisa de você" (RN-103).

## 6. Entrar e cadastro

O login só é pedido quando a pessoa toca num botão de ação (RN-02).

1. **Google:** um toque. O nome já vem preenchido.
2. **E-mail:** a pessoa digita o e-mail, recebe um **código de 6 dígitos** e o digita na mesma tela (D-30). **[DEFINIDO]** O código vale por 10 minutos e pode ser reenviado.
3. **Primeiro acesso:** a pessoa completa o cadastro com nome, telefone (WhatsApp), data de nascimento, altura (opcional) e aceite dos termos de uso e da política de privacidade (RN-03, RN-05, RN-07 e RN-120). Quem tem menos de 18 anos não consegue concluir.
4. **A ação continua sozinha** (D-31). A pessoa volta para a página da partida, e o app segue de onde ela parou:
   - se ela é fixo convidado, a presença é confirmada. Se houver outra partida no mesmo horário, o aviso da seção 5.4 aparece antes;
   - se não é fixo, abre a tela do pedido (seção 5.3), já com o aviso e o campo de mensagem;
   - se ela é admin da partida, abre a visão do admin.

## 7. Depois de pedir ou confirmar: avisos

O pedido só funciona se o jogador souber da resposta. Por isso, logo depois do primeiro pedido ou da primeira confirmação, o app pergunta:

```
Quer ser avisado quando o organizador responder?

[ Permitir notificações ]   [ Agora não ]
```

- Para quem confirmou, a pergunta muda para "Quer ser avisado se o jogo mudar ou for cancelado?".
- **Android:** a notificação funciona direto pelo navegador.
- **iPhone:** a notificação só funciona com o app adicionado à tela inicial (iOS 16.4 ou mais novo). O app mostra o passo a passo, "Toque em Compartilhar e depois em Adicionar à Tela de Início", e pede para a pessoa abrir o app pelo ícone e permitir as notificações.
  - O app da tela inicial não compartilha o login com o Safari. Ao abrir pelo ícone, a pessoa entra de novo, e é por isso que o login por e-mail usa um código, e não um link (D-30).
- O **e-mail** é enviado sempre, com ou sem notificação.
- **[DEFINIDO]** Quem toca em "Agora não" recebe a pergunta de novo no próximo pedido.

## 8. Respostas que o jogador recebe

Todas chegam por notificação push e por e-mail ([03, seção 3](03-decisoes-e-pendencias.md)):

| O que aconteceu | Situação do jogador |
|---|---|
| Pedido aprovado, com vaga | **Confirmado**. Passa a ver as orientações |
| Pedido aprovado, sem vaga | **Na lista de espera**, na ordem do pedido (RN-30) |
| Pedido recusado | **Recusado**. Não pode pedir de novo nesta partida (RN-33). Recebe a mensagem padrão ou o motivo escolhido pelo admin, com sugestões de outros jogos no mesmo dia (RN-69) |
| Confirmado em outra partida no mesmo horário | Sai desta partida sem registro de desistência (RN-37) |

## 9. Situações especiais

- **Levar um amigo ("+1"):** não existe no MVP (RN-67). Quem quer levar alguém manda o link, e a pessoa pede para participar (P-08).
- **Partida privada:** só se chega a ela pelo link. O fluxo é o mesmo (RN-12 e RN-13).
- **Removido por um admin:** **[DEFINIDO]** segue a mesma regra de quem foi recusado e não pode pedir de novo nesta partida (RN-68).
- **Menor de 18 anos:** não consegue concluir o cadastro (RN-05).

## 10. Fora deste fluxo

Estes fluxos serão descritos em documentos próprios:

- Desistir da partida: ver o [Fluxo: Desistir e remover](08-fluxo-desistir-e-remover.md).
- Lista de espera e ofertas de vaga: ver o [Fluxo: Lista de espera](07-fluxo-lista-de-espera.md).
- Confirmar de novo depois de uma mudança: ver o [Fluxo: Editar e cancelar](09-fluxo-editar-e-cancelar.md).
- Justificar uma falta: ver o [Fluxo: Depois do jogo](11-fluxo-depois-do-jogo.md).
- Aprovar e recusar pedidos (admin): ver o [Fluxo: Aprovar e recusar pedidos](06-fluxo-aprovar-pedidos.md).
- Minhas partidas: ver o [Fluxo: Minhas partidas e perfil](12-fluxo-minhas-partidas.md).

## 11. Regras relacionadas

RN-02 a RN-07, RN-09, RN-12, RN-13, RN-18, RN-24, RN-26 a RN-28, RN-30 a RN-37, RN-47, RN-52, RN-54 a RN-57, RN-63 a RN-68 e RN-107 a RN-118.
