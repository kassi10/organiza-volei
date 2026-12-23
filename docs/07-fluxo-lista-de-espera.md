# Fluxo: Lista de espera e ofertas de vaga

> Última atualização: 19/12/2026
>
> Legenda: **[DEFINIDO]** decidido com o dono do produto · **[PROPOSTA]** sugestão, ainda precisa de validação · **[FUTURO]** fora do MVP
>
> Este documento descreve o passo a passo em texto. As telas serão desenhadas depois, junto com os outros fluxos (D-29).

> **Por enquanto (23/12/2026):** a oferta automática ainda não existe. O admin vê a lista na página da partida e oferece a vaga ao primeiro, com um toque (RN-132 e D-122).

## 1. Para que serve

Quando alguém sai da partida, a vaga precisa ser preenchida sem que o organizador tenha de correr atrás de substituto. A lista de espera faz isso sozinha: oferece a vaga para quem já foi aprovado, na ordem da fila (RN-38).

Este fluxo mostra o que o **jogador na fila** vê e faz, e o que o **admin** acompanha.

## 2. Como alguém entra na lista

- Quando o admin aprova um pedido e não há vaga, a pessoa vai para a lista de espera (RN-30).
- A posição na fila segue a **hora do pedido**, não a hora da aprovação (RN-30).
- Quem já está confirmado em outra partida no mesmo horário não pode entrar na lista (RN-35).
- A posição informada no pedido **não muda a fila**. A vaga continua indo para o primeiro da lista, qualquer que seja a posição (RN-110).

## 3. Quando uma vaga abre

Uma vaga abre quando:

- um confirmado desiste (RN-48);
- um fixo recusa o convite ou deixa o convite expirar (RN-27);
- alguém não confirma de novo depois de uma mudança de data, horário ou local (RN-20);
- um admin remove um confirmado;
- um confirmado é confirmado em outra partida no mesmo horário e sai desta (RN-37);
- um admin aumenta o total de vagas.

Em todos esses casos, a vaga vai primeiro para a lista de espera. Só se a lista estiver vazia ela fica aberta para novos pedidos (RN-42).

## 4. Visão geral

```
JOGADOR

Na lista de espera
  Página da partida: "Você é o 3º da lista de espera"  [Sair da lista]

Abriu uma vaga → oferta para o 1º da fila
  Aviso: "Abriu uma vaga em Vôlei qui 04/12! Aceite até 21h40."
  Página da partida:
    Vaga para você, aceite até 21h40
    [Aceitar vaga]   [Não quero]

  Aceitou ........ Confirmado
  Não quero ...... sai da lista de espera
  Não respondeu .. continua na fila e recebe a próxima vaga
                   (depois de 2 ofertas sem resposta, vai para o fim)

Reta final (menos de 30 min para o jogo)
  Aviso para toda a lista: "Abriu uma vaga! Fica com quem aceitar primeiro."
  Quem aceita depois: "A vaga já foi preenchida"

ADMIN

Página da partida
  Lista de espera (4)
    1. Ana ...... vaga oferecida, até 21h40
    2. Bruno
    3. Carla
    4. Diego
  [Remover] em cada nome

Vaga aberta com a lista vazia → aviso ao admin
  "Abriu uma vaga e não tem ninguém na espera"  [Compartilhar]
```

## 5. Na lista de espera (jogador)

- A página da partida mostra a **posição na fila**, por exemplo "Você é o 3º da lista de espera" (RN-72). Isso ajuda a pessoa a decidir se vale continuar esperando ou procurar outro jogo.
- O botão **Sair da lista** funciona a qualquer momento, **sem registro** de desistência (RN-73). Ao sair, a pessoa perde a posição. Para voltar, precisa fazer um pedido novo, que passa por aprovação.
- Enquanto está na fila, a pessoa pode pedir para participar de outras partidas, inclusive no mesmo horário (RN-36). Se ela for confirmada numa delas, sai desta lista automaticamente e é avisada (RN-37).
- Se a data, o horário ou o local da partida mudar, quem está na fila só recebe um aviso e mantém a posição (RN-20).

## 6. A oferta de vaga

### 6.1 Tempo para aceitar

| Quando a vaga abre | Tempo para aceitar |
|---|---|
| Faltam mais de 24 horas para o jogo | **2 horas**. O tempo para de contar na madrugada, das 23h às 7h (RN-39) |
| Faltam de 30 minutos a 24 horas para o jogo | **10 minutos** (RN-39) |
| Faltam menos de 30 minutos para o jogo | A vaga vai para **toda a lista ao mesmo tempo** e fica com quem aceitar primeiro (seção 7) |

- **Vaga aberta de madrugada:** a oferta fica guardada e só é enviada às 7h, ou 2 horas antes do jogo se ele começar até as 9h (RN-44).
- **O prazo aparece como horário, e não como contagem regressiva** (D-42). Com a pausa da madrugada, uma contagem confundiria. Exemplo: uma oferta de 2 horas enviada às 22h tem 1 hora até as 23h e mais 1 hora a partir das 7h. O aviso diz "aceite até 8h de amanhã".

### 6.2 O aviso e a tela da oferta

O aviso chega por notificação push e e-mail: "Abriu uma vaga em Vôlei qui 04/12! Aceite até 21h40." Ao tocar, a pessoa vai para a página da partida:

```
Vaga para você, aceite até 21h40

Ao aceitar, você sai de:                       ← só se houver
· Vôlei de areia, qui 04/12 às 19h (pedido pendente)

[ Aceitar vaga ]   [ Não quero ]
```

- O aviso da RN-37 aparece **na mesma tela**, acima dos botões. Assim a pessoa não precisa passar por uma etapa a mais enquanto o prazo corre.

### 6.3 Respostas

| Resposta | O que acontece |
|---|---|
| **Aceitar vaga** | A pessoa fica **Confirmada** e passa a ver as orientações. Ela sai das outras partidas no mesmo horário (RN-37). Se a partida atingir o mínimo, fica Confirmada (RN-18) |
| **Não quero** | A pessoa **sai da lista de espera** desta partida, sem registro de desistência. A vaga vai para o próximo da fila (RN-40) |
| **Não respondeu a tempo** | A vaga vai para o próximo. A pessoa **mantém a posição** e recebe a próxima vaga que abrir. Depois de **2 ofertas sem resposta**, vai para o **fim da fila** (RN-40) |

- Se a pessoa que recebeu a oferta for confirmada em outra partida no mesmo horário antes de responder, ela sai da fila (RN-37), e a oferta passa na hora para o próximo.

### 6.4 Várias vagas ao mesmo tempo

Se abrem várias vagas juntas, cada uma é oferecida a uma pessoa, em paralelo, para os primeiros da fila (RN-41). Exemplo: abrem 2 vagas, e a 1ª e a 2ª pessoa da fila recebem uma oferta cada.

## 7. Reta final

Se faltam **menos de 30 minutos** para o jogo, não dá tempo de esperar uma pessoa por vez (RN-45):

1. Todos da lista recebem o aviso ao mesmo tempo: "Abriu uma vaga em Vôlei qui 04/12! Fica com quem aceitar primeiro."
2. A vaga fica com quem tocar primeiro em **Aceitar vaga**.
3. Quem aceita depois vê "A vaga já foi preenchida" e **continua na mesma posição** da fila (RN-74).
4. Não responder **não conta** como oferta sem resposta para a regra das 2 ofertas, porque a vaga foi para todos ao mesmo tempo (RN-74).

## 8. Vaga aberta com a lista vazia

1. A vaga volta a ficar aberta para novos pedidos (RN-42).
2. Os admins recebem um aviso: "Abriu uma vaga em Vôlei qui 04/12 e não tem ninguém na espera." O aviso vem com o botão **Compartilhar** e a mensagem pronta (RN-75).
3. Sem esse aviso, a vaga ficaria aberta e ninguém do grupo ficaria sabendo.

## 9. Visão do admin

- A página da partida mostra a **lista de espera** na ordem da fila, com a situação de cada um, por exemplo "vaga oferecida, até 21h40".
- A fila **anda sozinha** (RN-38). O admin **não muda a ordem**, porque todos que estão nela já foram aprovados por ele (RN-76).
- O admin pode **remover** alguém da fila. A pessoa removida não pode pedir de novo nesta partida (RN-68).
- O admin não precisa fazer nada quando alguém aceita uma vaga. A lista de confirmados já se atualiza sozinha.

## 10. Registro das ofertas

O app guarda o resultado de cada oferta: **aceita**, **recusada** ou **sem resposta** (RN-77).

É esse número que vai mostrar se os avisos gratuitos dão conta. Se muitas ofertas expiram sem resposta, é sinal de que vale avaliar os avisos pagos pelo WhatsApp (ver "Quando reconsiderar o WhatsApp pago", no documento 03).

## 11. Situações especiais

- **Partida cancelada:** todos da lista de espera são avisados (RN-20).
- **O jogo começou:** a lista de espera é encerrada, e as ofertas em andamento deixam de valer.
- **A pessoa da fila desiste de esperar e depois quer voltar:** faz um pedido novo, que passa por aprovação. A posição na fila segue a hora do pedido novo.

## 12. Fora deste fluxo

- Desistir da partida: ver o [Fluxo: Desistir e remover](08-fluxo-desistir-e-remover.md).
- Confirmar de novo depois de uma mudança: ver o [Fluxo: Editar e cancelar](09-fluxo-editar-e-cancelar.md).
- Remover jogadores da partida: ver o [Fluxo: Desistir e remover](08-fluxo-desistir-e-remover.md).

## 13. Regras relacionadas

RN-18, RN-20, RN-27, RN-30, RN-35 a RN-45, RN-48, RN-68, RN-72 a RN-77 e RN-110.
