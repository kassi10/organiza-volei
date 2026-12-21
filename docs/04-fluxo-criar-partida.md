# Fluxo: Criar partida

> Última atualização: 19/12/2026
>
> Legenda: **[DEFINIDO]** decidido com o dono do produto · **[PROPOSTA]** sugestão, ainda precisa de validação · **[FUTURO]** fora do MVP
>
> Este documento descreve o passo a passo em texto. As telas serão desenhadas depois, junto com os outros fluxos (D-29).

## 1. Para que serve

O organizador quer **fechar o time até o prazo**. Este fluxo vai da ideia do jogo até o link da partida enviado no grupo do WhatsApp, tudo pelo celular e em poucos minutos.

Hoje uma partida começa de dois jeitos, e o app atende os dois (D-22):

| Jeito | Como acontece hoje | Como fica no app |
|---|---|---|
| **A. Primeiro o horário** | O organizador sugere um horário no grupo e vê quantos topariam. Se chegar no mínimo, procura uma quadra livre e reserva | Cria a partida com **local a definir**. Quando o time fecha, reserva a quadra e informa o local (seção 6) |
| **B. Primeiro a quadra** | O organizador reserva uma quadra e põe a lista no grupo. Se o time não fecha, cancela a reserva | Cria a partida já com o local. O prazo para fechar fica antes do limite para cancelar a quadra sem pagar |

## 2. Por onde começa

- Botão **Criar partida** na lista de partidas.
- Botão **Criar de novo** numa partida em que a pessoa é admin (seção 7).
- Quem não está logado passa antes pelo passo 0.
- **[DEFINIDO]** O que já foi preenchido fica guardado no aparelho por 24 horas, e some quando a pessoa sai da conta ou quando outra entra (D-95).

## 3. Visão geral

```
0. Entrar (só se não estiver logado)
   Google ou e-mail → nome, telefone, nascimento, termos

1. O jogo
   Modalidade · Categoria · Nível · Formato
   Jeito de jogar (quadra, ou areia 5x5 ou 6x6)
   Bloqueio conta toque (quadra e areia) · Usa líbero (quando pede posição)
   Outras regras (texto livre, opcional)

2. Quando e onde
   Data · Hora · Duração (2h)
   Já tem quadra reservada?
     Sim → nome da quadra e endereço
     Não → fica "local a definir"

3. Vagas e prazos
   Total de vagas · Mínimo · Você vai jogar? (sim)
   Com quadra: "Até quando você precisa decidir se mantém a quadra?"
   Sem quadra: "Até quando você precisa saber se o time fecha?"
   Prazo para desistir (24h antes)

4. Detalhes (opcionais) e revisão
   Preço médio · Orientações · Pública ou privada (pública)
   [Criar partida]

5. Partida criada
   [Compartilhar] → abre o WhatsApp com a mensagem pronta
   Adicionar fixos · Adicionar co-organizador
```

**[DEFINIDO]** Cada passo é uma tela curta, com os botões **Voltar** e **Continuar**, porque a pessoa preenche pelo celular (D-23). Embaixo, **Cancelar** joga fora a partida pela metade e volta para a tela de antes (D-118). Sair pelo menu deixa a partida guardada, como na D-95.

## 4. Passo a passo

### Passo 0 — Entrar

Só aparece para quem não está logado (RN-02).

1. A pessoa entra com a conta Google ou por e-mail (RN-03).
2. No primeiro acesso, completa o cadastro: nome, telefone (WhatsApp), data de nascimento, altura (opcional) e aceite dos termos de uso e da política de privacidade (RN-03, RN-05, RN-07 e RN-120). Quem entra pelo Google já recebe o nome preenchido.
3. Quem tem menos de 18 anos não consegue concluir o cadastro (RN-05).
4. Ao terminar, segue para o passo 1.

### Passo 1 — O jogo

| Campo | Como preencher | Padrão |
|---|---|---|
| Modalidade | Vôlei de quadra, vôlei de areia ou futevôlei | Nenhum |
| Categoria | Masculino, feminino ou misto | Nenhum |
| Nível esperado | Um nível, uma faixa (ex.: intermediário a avançado) ou "Livre" (RN-09) | Nenhum |
| Formato | Conforme a modalidade: 6x6 ou 4x4 na quadra; 2x2, 4x4, 5x5 ou 6x6 na areia; 2x2 ou 4x4 no futevôlei (RN-115) | 6x6 na quadra, 2x2 na areia e no futevôlei |
| Jeito de jogar | Aparece no vôlei de quadra e na areia 5x5 ou 6x6: rodízio completo, levantador definido ou posições definidas (RN-107 e RN-113) | Nenhum |
| Bloqueio conta toque | Sim ou não. Só no vôlei de quadra e na areia (RN-116) | Não na quadra, sim na areia |
| Usa líbero | Sim ou não. Só quando a partida pede posição (RN-116) | Não |
| Outras regras | Texto livre, visível para todos (RN-116) | Vazio |

- O formato, o jeito de jogar, o bloqueio e o líbero só aparecem depois da modalidade, e mudam se a modalidade ou o formato mudar.
- No rodízio completo, ninguém informa posição. No levantador definido e nas posições definidas, quem entra informa a posição (RN-109).
- Se "Usa líbero" for não, o líbero não aparece entre as posições (RN-116).
- No futevôlei, só o texto de outras regras aparece.

### Passo 2 — Quando e onde

| Campo | Como preencher | Padrão |
|---|---|---|
| Data | Calendário | Nenhum |
| Hora de início | Duas listas: horas e minutos de 5 em 5 (D-119) | Nenhum |
| Duração | Opções rápidas (1h, 1h30, 2h, 3h) ou outro valor | 2 horas |
| Já tem quadra reservada? | Sim ou Não | Nenhum |
| Nome da quadra | Só aparece se a resposta for "Sim" | Vazio |
| Endereço | Só aparece se a resposta for "Sim". Opcional (D-93) | Vazio |

- A data e a hora precisam estar no futuro, em até 1 ano (RN-121).
- Se a resposta for "Não", a partida fica com **local a definir** (seção 6).
- A cidade é fixa em Chapecó e não aparece no formulário.
- **[DEFINIDO]** O endereço é digitado livremente, e a partida mostra um link "Abrir no mapa", que é gratuito. A busca automática de endereços fica de fora porque costuma ser paga (D-07).

### Passo 3 — Vagas e prazos

| Campo | Como preencher | Padrão |
|---|---|---|
| Total de vagas | Número | **[DEFINIDO]** Pelo formato: 12 no 6x6, 10 no 5x5, 8 no 4x4 e 4 no 2x2 (RN-115) |
| Mínimo de jogadores | Número, no máximo igual ao total de vagas | **[DEFINIDO]** 4 no 2x2; nos outros formatos, o total de vagas menos 2 (RN-117) |
| Você vai jogar? | Sim ou Não | Sim (RN-60) |
| Prazo para fechar | A pergunta muda conforme a quadra (tabela abaixo) | 24 horas antes do jogo |
| Prazo para desistir | "Até quando os jogadores podem desistir sem ficar registrados como desistência tardia?" | 24 horas antes do jogo |

**Como o prazo para fechar é perguntado** (D-24):

| Situação | Pergunta | Dica abaixo do campo |
|---|---|---|
| Com quadra | "Até quando você precisa decidir se mantém a quadra?" | "Escolha um horário antes do limite para cancelar a quadra sem pagar." |
| Sem quadra | "Até quando você precisa saber se o time fecha?" | "Deixe tempo para reservar a quadra depois que o time fechar." |

- Se o organizador volta ao passo 1 e muda o formato, as vagas e o mínimo sugeridos acompanham o formato novo (RN-115 e RN-117).
- **[DEFINIDO]** Os dois prazos são escolhidos por opções rápidas, em horas antes do jogo (2h, 6h, 12h, 24h, 48h), ou com data e hora exatas. As opções que já passaram ficam desativadas.
- **Partida criada em cima da hora (RN-59):** se faltam menos de 24 horas para o jogo, os dois prazos vêm como 2 horas antes do jogo. **[DEFINIDO]** Se faltam menos de 2 horas, os prazos vêm vazios e o organizador escolhe um horário entre agora e o início do jogo.
- **Você vai jogar? (RN-60):** se a resposta for "Sim", o organizador fica Confirmado, ocupa uma vaga e conta para o mínimo.
  - Se ele já está confirmado em outra partida no mesmo horário, a opção fica bloqueada e o app mostra qual é a outra partida (RN-35).
  - Se ele tem pedido pendente, convite ou lugar na lista de espera de outra partida no mesmo horário, o app avisa que ele vai sair dela ao criar esta (RN-37).
  - **[DEFINIDO]** Se a partida pede posição, ele marca a dele neste passo (RN-109).
- Quando a partida é criada com o **Criar de novo**, este passo também mostra a lista de fixos sugeridos (seção 7).

### Passo 4 — Detalhes e revisão

| Campo | Como preencher | Padrão |
|---|---|---|
| Preço médio por pessoa | Valor em reais. Opcional (RN-10) | Vazio |
| Orientações | Texto livre: o que levar, onde estacionar, como pagar. Opcional. Só os confirmados e os admins veem (D-92) | Vazio |
| Visibilidade | **Pública:** aparece na lista de jogos de Chapecó. **Privada:** só chega nela quem recebe o link (RN-12) | Pública (D-26) |

- Quem ainda não reservou a quadra pode deixar o preço em branco e informar depois. Mudar o preço gera só um aviso (RN-20).
- Abaixo dos campos aparece um **resumo** de tudo, com um botão **Alterar** em cada bloco, e o botão **Criar partida**.

## 5. Partida criada

### 5.1 O que acontece ao criar

- O app gera o **link único** da partida (RN-14).
- A partida começa **Aberta**. Se o mínimo já for atingido na criação, começa **Confirmada** (RN-18).
- Se o organizador vai jogar, ele já aparece como Confirmado (RN-60).
- Os fixos sugeridos pelo **Criar de novo** viram convites e já ocupam vaga (RN-25 e RN-61).

Se a conexão cair na hora de criar, a pessoa toca de novo e continua sendo **uma partida só**. Se ela mudou algo antes de tocar de novo e o primeiro envio já tinha chegado, a partida fica com os dados do primeiro envio, e a tela avisa: "Esta partida já tinha sido criada. Confira os dados antes de compartilhar."

### 5.2 Tela da partida (visão do admin)

```
Partida criada!

[ Compartilhar ]        ← ação principal
  Copiar link · Copiar mensagem

Adicionar fixos
Adicionar co-organizador
```

- **Compartilhar** abre o WhatsApp com a mensagem pronta, e a pessoa escolhe o grupo ou o contato. Isso não usa a API paga do WhatsApp (D-08).
- **Adicionar fixos:** busca pessoas já cadastradas pelo nome ou pelo telefone (RN-24). Só funciona enquanto houver vaga, e o convite já ocupa a vaga (RN-25). O fixo confirma pelo mesmo link da partida (RN-26).
- **Adicionar co-organizador:** só o organizador vê essa opção (RN-22). A busca é igual à dos fixos.

### 5.3 Mensagem pronta

Exemplo com quadra:

```
🏐 Vôlei de quadra · 6x6 · Misto · Intermediário a avançado
🎯 Posições definidas
📋 Bloqueio não conta toque · Sem líbero
📅 Quinta, 04/12, às 20h
📍 Arena Exemplo, Rua Exemplo, 123
💰 R$ 20 por pessoa (média)
👥 12 vagas · faltam 9 para o mínimo
Confirme pelo link: https://<endereço-do-app>/p/abc123
```

Com local a definir, a linha do local muda para:

```
📍 Local a definir (a quadra é reservada quando o time fechar)
```

- A linha do preço só aparece se ele for informado.
- A linha do formato aparece sempre (RN-115).
- A linha do jeito de jogar só aparece quando a partida pede posição (RN-107 e RN-113).
- A linha das regras combinadas mostra o bloqueio e o líbero quando esses campos existem. O texto de outras regras entra se o organizador escreveu (RN-116).
- O endereço do app ainda não foi escolhido. O nome é Voleka (D-69), mas registrar o domínio tem custo e fica para depois (D-07).

## 6. Local a definir

Atende o jeito A da seção 1 (RN-57 e RN-58).

1. **Na criação:** no passo 2, a resposta "Não" para "Já tem quadra reservada?" deixa o local em aberto.
2. **Enquanto não há local:** a partida aparece na lista e no link como "Local a definir" e funciona normalmente. Ela recebe pedidos, confirmações e lista de espera.
3. **Quando o time fecha:** se a partida fica Confirmada ainda sem local, os admins recebem um lembrete: "Seu time fechou. Reserve a quadra e informe o local." **[DEFINIDO]** Se continuar sem local 24 horas antes do jogo, chega um novo lembrete.
4. **Ao informar o local:** o admin edita a partida e preenche o nome da quadra e o endereço.
   - Na primeira vez, todos recebem **só um aviso**, sem precisar confirmar de novo. O app gera uma mensagem pronta para o admin repassar no grupo.
   - **[DEFINIDO]** Se isso acontecer depois do prazo para desistir, todos os confirmados precisam confirmar de novo (RN-20). Assim, quem não puder ir àquele local sai sem ficar registrado como desistência tardia.
5. **Se a quadra só estiver livre em outro horário:** a mudança de horário segue a RN-20, e todos confirmam de novo.
6. **Se não houver quadra:** um admin cancela a partida, e todos são avisados (RN-20). **[DEFINIDO]** O app não cancela sozinho por falta de local, assim como não cancela quando o prazo vence (RN-17).

## 7. Criar de novo

Atende o grupo que joga toda semana sem precisar de partidas recorrentes, que ficaram fora do MVP (RN-11 e RN-61).

1. Numa partida em que a pessoa é admin, ela toca em **Criar de novo**.
2. O fluxo abre nos mesmos passos, já preenchido com tudo da partida anterior, **menos a data**. O jeito de jogar, o formato e as regras combinadas também são copiados (RN-114).
   - **[DEFINIDO]** A data sugerida é a próxima com o mesmo dia da semana da partida anterior, a partir de hoje.
   - **[DEFINIDO]** Os prazos são copiados como "horas antes do jogo". Por exemplo, um prazo de 24 horas antes continua sendo 24 horas antes na nova data.
3. No passo 3, aparece a lista **Convidar como fixos**, com quem estava confirmado na partida anterior. Todos vêm marcados, e o organizador desmarca quem não quiser convidar. A lista respeita o total de vagas (RN-25).
   - **[DEFINIDO]** Os co-organizadores da partida anterior também vêm sugeridos.
4. Quem cria passa a ser o **organizador** da nova partida.
5. As duas partidas são independentes e não formam uma série (RN-11).

## 8. Primeira partida: o grupo entra pelo link

Na primeira vez, ninguém do grupo tem cadastro, então ninguém pode ser adicionado como fixo (RN-24).

1. O organizador cria a partida e compartilha o link no grupo.
2. Cada pessoa abre o link, se cadastra e pede para participar (RN-14 e RN-28).
3. Os admins recebem os avisos de novos pedidos **agrupados**, como "5 novos pedidos" (RN-63).
4. Na lista de pedidos pendentes, o admin usa o **Aprovar todos** (RN-62):

```
Pedidos pendentes (5)

[x] Ana        pediu às 18h02   ainda não jogou pelo app
[x] Bruno      pediu às 18h05   ainda não jogou pelo app
[ ] Carla      pediu às 18h10   3 jogos · 1 falta
[x] Diego      pediu às 18h11   ainda não jogou pelo app
[x] Elisa      pediu às 18h15   ainda não jogou pelo app

[ Aprovar selecionados (4) ]
```

- Todos vêm marcados. O admin desmarca quem não quer aprovar, e quem foi desmarcado continua pendente.
- Cada pedido mostra o histórico da pessoa: jogos cumpridos, faltas e desistências tardias (RN-29 e RN-52).
- A aprovação segue a ordem dos pedidos: enquanto houver vaga, as pessoas ficam Confirmadas, e as demais vão para a lista de espera nessa mesma ordem (RN-30).

A partir da segunda partida, o **Criar de novo** já traz o grupo como fixos (seção 7).

## 9. Fora deste fluxo

Estes fluxos serão descritos em documentos próprios:

- Jogador pedindo para participar e confirmando presença como fixo: ver o [Fluxo: Entrar na partida](05-fluxo-entrar-na-partida.md).
- Aprovar e recusar pedidos, um a um: ver o [Fluxo: Aprovar e recusar pedidos](06-fluxo-aprovar-pedidos.md).
- Editar e cancelar a partida: ver o [Fluxo: Editar e cancelar](09-fluxo-editar-e-cancelar.md).
- Lista de espera e ofertas de vaga: ver o [Fluxo: Lista de espera](07-fluxo-lista-de-espera.md).
- Decisão quando o prazo vence sem o mínimo: ver o [Fluxo: Prazo vencido sem o mínimo](10-fluxo-prazo-sem-minimo.md).
- Marcar faltas depois do jogo: ver o [Fluxo: Depois do jogo](11-fluxo-depois-do-jogo.md).

## 10. Regras relacionadas

RN-02, RN-03, RN-05, RN-07, RN-09 a RN-15, RN-17, RN-18, RN-20, RN-22 a RN-30, RN-35 a RN-37, RN-52, RN-57 a RN-63, RN-107 a RN-109, RN-113 a RN-118 e RN-121.
