# Fluxo: Minhas partidas e perfil

> Última atualização: 19/12/2026
>
> Legenda: **[DEFINIDO]** decidido com o dono do produto · **[PROPOSTA]** sugestão, ainda precisa de validação · **[FUTURO]** fora do MVP
>
> Este documento descreve o passo a passo em texto. As telas serão desenhadas depois, junto com os outros fluxos (D-29).

## 1. Para que serve

É onde cada pessoa acompanha o que é dela no app:

- o que **precisa de uma resposta** dela, com prazo;
- os **próximos jogos**, pedidos e listas de espera;
- os **jogos anteriores** e o próprio **histórico**, onde ela justifica faltas e desistências tardias;
- o **perfil** e a **exclusão da conta** (RN-07).

## 2. Navegação

- Quem está logado vê três abas: **Jogos**, **Minhas partidas** e **Perfil** (RN-102).
- O app sempre abre em **Jogos**, a lista de jogos de Chapecó, porque é por ela que o avulso encontra partidas.
- Quando há algo pendente, aparece um aviso no topo da aba Jogos, por exemplo "2 coisas precisam de você →". Tocar no aviso leva a Minhas partidas.
- O botão **Criar partida** aparece em Jogos e em Minhas partidas.
- Quem não está logado e toca em Minhas partidas ou em Perfil vai para o login (RN-02).

## 3. Visão geral

```
Navegação (logado)
  [Jogos]  [Minhas partidas]  [Perfil]
  Na aba Jogos, se houver algo pendente:
    "2 coisas precisam de você →"

MINHAS PARTIDAS

Precisa de você                          ← o prazo mais próximo primeiro
  ⏰ Vaga para você · Vôlei qui 04/12 · aceite até 21h40
  ⏰ Confirme de novo · Areia sáb 06/12 · até sex 05/12 às 20h
  📋 3 pedidos para aprovar · Vôlei qui 04/12          (admin)
  ❓ O jogo aconteceu? · Vôlei ter 02/12               (admin)

Próximas
  qui 04/12 20h · Vôlei de quadra · Organizador · 9 de 12
  sáb 06/12 9h  · Vôlei de areia  · Confirmado
  dom 07/12 17h · Futevôlei       · Lista de espera (2º)
  dom 07/12 17h · Vôlei de areia  · Pedido pendente

Anteriores
  ter 02/12 · Vôlei de quadra · Cumprido
  sáb 29/11 · Futevôlei       · Faltou · [Justificar]
  qui 27/11 · Vôlei de quadra · Cancelada

Meu histórico
  12 jogos · 1 falta · 1 desistência tardia
  "Os organizadores veem isto quando você pede para entrar."
  Falta · sáb 29/11 · sem justificativa      [Justificar]
  Desistência tardia · qui 20/11 · "torci o tornozelo"  [Editar]

PERFIL
  Nome · Telefone · E-mail
  Notificações: ativadas, ou [Ativar] (no iPhone, primeiro adicionar à tela inicial)
  Termos de uso · Política de privacidade
  [Sair]  [Excluir minha conta]
```

## 4. Precisa de você

Reúne tudo o que espera uma resposta da pessoa e tem prazo, com **o prazo mais próximo primeiro** (RN-103). Cada item leva direto à tela onde a pessoa responde.

| Para quem | Item | Prazo | Leva para |
|---|---|---|---|
| Jogador | **Vaga para você** | O prazo da oferta (RN-39) | Tela da oferta ([fluxo 07](07-fluxo-lista-de-espera.md)) |
| Jogador | **Confirme de novo** | O prazo da nova confirmação (RN-20) | Tela de "antes e agora" ([fluxo 09](09-fluxo-editar-e-cancelar.md)) |
| Fixo | **Convite para confirmar** | O prazo para fechar, ou 2 horas antes do jogo (RN-27) | Página da partida ([fluxo 05](05-fluxo-entrar-na-partida.md)) |
| Admin | **Pedidos para aprovar** | O início do jogo (RN-31) | Lista de pedidos ([fluxo 06](06-fluxo-aprovar-pedidos.md)) |
| Admin | **Decidir: o prazo venceu sem o mínimo** | O início do jogo (RN-17) | As três opções ([fluxo 10](10-fluxo-prazo-sem-minimo.md)) |
| Admin | **Informar o local**: o time fechou e o local está a definir | O início do jogo | Edição da partida (RN-57) |
| Admin | **O jogo aconteceu?** | 48 horas depois do fim do jogo (RN-49) | Pergunta e faltas ([fluxo 11](11-fluxo-depois-do-jogo.md)) |

- Faltas e desistências tardias sem justificativa **não** aparecem aqui, porque não têm prazo. Elas ficam em Meu histórico (seção 7).
- Informar a posição depois que o jeito de jogar muda também **não** aparece aqui, porque não tem prazo (RN-112). A pessoa faz isso na página da partida.
- Se não houver nada pendente, a seção não aparece.

## 5. Próximas

Uma lista só, por data, com todas as partidas futuras em que a pessoa está envolvida. Cada linha tem uma **etiqueta** com o papel ou a situação dela:

| Etiqueta | Quando |
|---|---|
| **Organizador** ou **Co-organizador** | A pessoa é admin. A linha também mostra quantos estão confirmados, por exemplo "9 de 12" |
| **Confirmado** | Ocupa uma vaga |
| **Convite para confirmar** | Foi adicionada como fixo e ainda não respondeu |
| **Aguardando nova confirmação** | A partida mudou, e ela ainda não respondeu |
| **Vaga oferecida** | Recebeu uma oferta da lista de espera |
| **Lista de espera (2º)** | Está na fila, com a posição (RN-72) |
| **Pedido pendente** | Pediu para entrar e aguarda aprovação |

- Um admin que também joga tem as duas etiquetas, por exemplo "Organizador · Confirmado".
- Pedidos recusados ou cancelados, convites recusados e saídas **somem** da lista.
- Tocar numa linha abre a página da partida.

## 6. Anteriores

Mostra as partidas já encerradas ou canceladas em que a pessoa **estava confirmada** ou que ela **organizou**, da mais recente para a mais antiga, com o resultado:

| Resultado | Quando |
|---|---|
| **Cumprido** | O jogo aconteceu, e ela não foi marcada como faltosa |
| **Faltou** | Foi marcada como faltosa. Mostra o botão **Justificar** ou **Editar justificativa** |
| **Não aconteceu** | O admin informou que o jogo não aconteceu, ou a partida terminou sem decisão (RN-98) |
| **Cancelada** | A partida foi cancelada |
| **Organizador** | Ela organizou a partida sem jogar |

## 7. Meu histórico

- Mostra **o mesmo resumo que os organizadores veem** (RN-52 e RN-104): jogos cumpridos, faltas e desistências tardias.
- Logo abaixo, o aviso: "Os organizadores veem isto quando você pede para entrar."
- Em seguida, a lista de faltas e desistências tardias, cada uma com a justificativa ou com o botão **Justificar**. Uma justificativa já escrita pode ser **editada** (RN-79 e RN-101).

## 8. Perfil

| Campo | Pode editar? |
|---|---|
| Nome | Sim |
| Telefone (WhatsApp) | Sim |
| E-mail | Não. Vem do login (Google ou e-mail) |
| Altura (opcional, RN-120) | Sim |
| Data de nascimento | **Não**, para proteger a regra dos 18 anos (RN-05 e RN-105) |

Também ficam no perfil:

- **Notificações:** mostra se estão ativadas. Se não estiverem, aparece o botão **Ativar**. No iPhone, ele mostra antes o passo a passo para adicionar o app à tela inicial (ver o [fluxo 05](05-fluxo-entrar-na-partida.md), seção 7).
- Links para os **termos de uso** e a **política de privacidade** (RN-07 e P-07).
- **Sair** da conta.
- **Excluir minha conta** (seção 9).

## 9. Excluir a conta

1. A pessoa toca em **Excluir minha conta**.
2. O app mostra as consequências e pede confirmação (RN-106):

```
Excluir sua conta?

· Você sai de todas as partidas futuras: 2 confirmadas,
  1 lista de espera e 1 pedido pendente. Isso não gera registro.
· Você organiza Vôlei qui 04/12. A organização passa para Bruno.
· Seus dados pessoais são apagados. Suas participações em jogos
  passados continuam, mas sem o seu nome.

Não dá para desfazer.

[ Excluir minha conta ]   [ Voltar ]
```

3. Ao confirmar:
   - a pessoa sai de todas as partidas futuras, sem registro de desistência. As vagas vão para a lista de espera;
   - os pedidos pendentes são cancelados, e ela sai das listas de espera;
   - **se ela organiza alguma partida**, a organização passa para outra pessoa pela regra da RN-81: primeiro um co-organizador, depois o confirmado que entrou primeiro. Se ninguém puder assumir, a partida é cancelada, e todos são avisados;
   - se ela é co-organizadora, só deixa de ser admin;
   - os dados pessoais são apagados, e as participações passadas continuam registradas sem o nome (RN-07).
4. Se a pessoa entrar de novo depois, com o mesmo Google ou e-mail, começa uma conta nova, sem histórico.

## 10. Regras relacionadas

RN-02, RN-05, RN-07, RN-17, RN-20, RN-27, RN-31, RN-39, RN-49, RN-52, RN-57, RN-72, RN-79, RN-81, RN-98, RN-101 e RN-102 a RN-106.
