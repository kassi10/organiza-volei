# Regras de Negócio

> Última atualização: 21/12/2026
>
> Legenda: **[DEFINIDO]** decidido com o dono do produto · **[PROPOSTA]** sugestão, ainda precisa de validação · **[FUTURO]** fora do MVP
>
> Regras novas recebem o próximo número livre, mesmo quando entram no meio do documento. Assim, as referências antigas continuam valendo.

## 1. Glossário

| Termo | Significado |
|---|---|
| **Partida** | Um jogo com data e horário definidos. O local pode ficar a definir (RN-57) |
| **Link da partida** | O endereço único de cada partida, que é compartilhado no WhatsApp |
| **Organizador** | Quem criou a partida, ou quem assumiu a organização quando o organizador desistiu (RN-81). É o admin principal |
| **Co-organizador** | Outro admin da partida, com os mesmos poderes do organizador, exceto adicionar ou remover admins |
| **Admin** | Organizador ou co-organizador |
| **Jogador fixo** | Jogador já cadastrado que o admin adiciona à partida (normalmente alguém do próprio grupo). Ele só precisa confirmar a presença |
| **Jogador avulso** | Qualquer outra pessoa que abre o link ou encontra a partida na lista. Precisa pedir para participar |
| **Vaga** | Lugar na partida. Fica ocupada por quem confirmou e por convites que ainda não foram respondidos |
| **Mínimo** | Quantidade de confirmados para o jogo acontecer |
| **Prazo para fechar** | Data e hora limite para a partida atingir o mínimo |
| **Prazo para desistir** | Até quanto tempo antes do jogo dá para desistir sem ser marcado como desistência tardia |
| **Lista de espera** | Fila de pessoas aprovadas que aguardam uma vaga |
| **Oferta de vaga** | Aviso enviado a alguém da lista de espera, com um tempo limite para aceitar a vaga |
| **Madrugada** | Das 23h às 7h |
| **Jeito de jogar** | No vôlei de quadra, e na areia 5x5 ou 6x6: rodízio completo, levantador definido ou posições definidas (RN-107 e RN-113) |
| **Posição na partida** | A função que a pessoa informa nesta partida, quando o jeito de jogar pede. Não é uma vaga reservada (RN-110) |
| **Formato** | Quantos jogam de cada lado: 6x6, 5x5, 4x4 ou 2x2, conforme a modalidade (RN-115) |
| **Regras combinadas** | O que o grupo combinou para aquele jogo: se o bloqueio conta toque, se usa líbero e um texto livre (RN-116) |

## 2. Usuários e acesso

- **RN-01 [DEFINIDO]** Qualquer pessoa cadastrada pode criar uma partida e passa a ser o organizador dela.
- **RN-02 [DEFINIDO]** Ver a lista de partidas e os detalhes de uma partida não exige login. Pedir para participar, confirmar presença ou criar partida exige.
  - **[DEFINIDO]** O login só é pedido quando a pessoa toca num botão de ação. Depois do login ou do cadastro, a ação continua sem a pessoa precisar tocar no botão de novo.
- **RN-03 [DEFINIDO]** O login é feito com a conta Google ou por e-mail. O cadastro exige nome e telefone (WhatsApp).
  - **[DEFINIDO]** Pelo e-mail, a pessoa recebe um código de 6 dígitos e o digita no próprio app. Não se usa link de login por e-mail (D-30).
- **RN-04 [DEFINIDO]** O telefone só fica visível para os admins das partidas em que a pessoa está inscrita ou pediu para entrar.
  - **[DEFINIDO]** Antes de pedir para participar, o app avisa que os admins vão ver o nome, o telefone e o histórico de faltas e desistências tardias da pessoa (RN-52). Quando a partida pede posição, o aviso também diz que a posição marcada aparece para quem está logado se a pessoa for confirmada (RN-111).
- **RN-64 [DEFINIDO]** O telefone dos admins não aparece para os jogadores. As dúvidas sobre o jogo devem estar respondidas nas orientações.
- **RN-05 [DEFINIDO]** Só maiores de 18 anos podem se cadastrar.
  - **[DEFINIDO]** O cadastro pede a data de nascimento. Ainda falta confirmar com um advogado se isso basta (pendência P-06).
- **RN-06 [DEFINIDO]** Os nomes dos confirmados aparecem só para quem está logado. Sem login, aparece apenas a quantidade de confirmados.
  - **[DEFINIDO]** Quando a partida pede posição, quem está logado também vê a posição de cada confirmado (RN-111). Sem login, a posição não aparece.
- **RN-07 [DEFINIDO]** No cadastro, a pessoa aceita os termos de uso e a política de privacidade. Ela pode excluir a própria conta quando quiser.
  - **[DEFINIDO]** Ao excluir a conta, os dados pessoais são apagados. As participações em partidas passadas continuam registradas, mas sem o nome da pessoa.
- **RN-08 [FUTURO]** O jogador terá um nível (iniciante, intermediário ou avançado). Quem define esse nível ainda está em aberto.
- **RN-102 [DEFINIDO]** Quem está logado vê três abas: **Jogos**, **Minhas partidas** e **Perfil**. O menu delas fica sempre à vista, também fora das abas, menos no login e nos textos legais (D-118). O app sempre abre em Jogos. Quando há algo pendente, aparece um aviso no topo que leva a Minhas partidas.
- **RN-133 [DEFINIDO]** Quem está logado vê um **sino** no cabeçalho, com quantas notificações são novas (D-127). Ele abre a lista das últimas 30.
  - Entram os mesmos avisos que vão por e-mail e pelo celular. Os pedidos entram um a um, com o nome.
  - **Só no sino**, os admins veem quem aceitou o convite.
  - Abrir a lista marca como lidas as que ela mostrou. Tocar numa delas abre a partida ou os pedidos.
  - Cada notificação dura 30 dias.
- **RN-103 [DEFINIDO]** Em Minhas partidas, a seção **Precisa de você** reúne tudo o que espera uma resposta da pessoa e tem prazo, com o prazo mais próximo primeiro:
  - para o jogador: oferta de vaga, nova confirmação e convite de fixo;
  - para o admin: pedidos para aprovar, decisão de prazo vencido sem o mínimo, local a definir com o time já fechado e a pergunta "O jogo aconteceu?".
  - Faltas e desistências tardias sem justificativa não entram, porque não têm prazo. Elas ficam no histórico.
- **RN-105 [DEFINIDO]** No perfil, nome, telefone e altura podem ser editados. O e-mail vem do login. A **data de nascimento não pode ser editada**, para proteger a regra dos 18 anos (RN-05).
- **RN-120 [DEFINIDO]** O cadastro também pergunta a **altura**, em metros. Ela é **opcional** e pode ser posta, mudada ou apagada no perfil. Por enquanto só a própria pessoa vê (pendência P-11).
- **RN-119 [DEFINIDO]** Existe um usuário **root**: o dono do produto. Ele entra pelo login normal, sem senha especial, e é reconhecido pelo e-mail confirmado. O root vê o **painel**: só números de cadastros, uso, jogos, organizadores e pedidos, sem nenhum dado de uma pessoa (D-120). Fora isso, segue as mesmas regras de visibilidade de todos (RN-04, RN-06 e RN-52). Cada poder novo entra com a funcionalidade que ele controla, por decisão nova (D-87).
- **RN-106 [DEFINIDO]** Ao **excluir a conta**, o app mostra as consequências e pede confirmação:
  - a pessoa sai de todas as partidas futuras, sem registro de desistência, e as vagas vão para a lista de espera;
  - os pedidos pendentes são cancelados, e ela sai das listas de espera;
  - se ela organiza alguma partida, a organização passa adiante pela regra da RN-81. Se ninguém puder assumir, a partida é cancelada, e todos são avisados;
  - se ela é co-organizadora, só deixa de ser admin;
  - os dados pessoais são apagados, como diz a RN-07. Se ela entrar de novo depois, começa uma conta nova, sem histórico.

## 3. Partida

### 3.1 Dados da partida

| Campo | Obrigatório | Regra |
|---|---|---|
| Modalidade | Sim | Vôlei de quadra, vôlei de areia ou futevôlei |
| Categoria | Sim | Masculino, feminino ou misto |
| Nível esperado | Sim | Um nível ou uma faixa (ex.: intermediário a avançado). A opção "Livre" aceita todos os níveis |
| Formato | Sim | Conforme a modalidade (RN-115) |
| Jeito de jogar | Sim, quando a partida pede | Rodízio completo, levantador definido ou posições definidas (RN-107). Vale no vôlei de quadra e na areia 5x5 ou 6x6 (RN-113) |
| Bloqueio conta toque | Sim, no vôlei de quadra e na areia | Sim ou não (RN-116). Não aparece no futevôlei |
| Usa líbero | Sim, quando a partida pede posição | Sim ou não (RN-116) |
| Outras regras | Não | Texto livre, visível para todos (RN-116) |
| Local | Não | Nome da quadra e endereço, que é opcional (D-93). Pode ficar "a definir" (RN-57) |
| Cidade | Sim | No MVP, fixa em Chapecó |
| Data e hora de início | Sim | Precisa ser no futuro |
| Duração | Sim | Em minutos. **[DEFINIDO]** Padrão de 2 horas. Serve para saber se duas partidas acontecem no mesmo horário (RN-37) |
| Preço médio por pessoa | Não | Só informativo. O app não cobra nada |
| Total de vagas | Sim | Número máximo de jogadores. Na criação, vem preenchido pelo formato (RN-115) |
| Mínimo de jogadores | Sim | Menor ou igual ao total de vagas. Na criação, vem sugerido (RN-117) |
| Prazo para fechar | Sim | Antes do início da partida. Padrão de 24 horas antes do jogo. O organizador pode mudar. Partida criada em cima da hora: RN-59 |
| Prazo para desistir | Sim | Padrão de 24 horas antes do jogo. O organizador pode mudar. Partida criada em cima da hora: RN-59 |
| Orientações | Não | Texto livre: o que levar, onde estacionar, como pagar etc. Só os confirmados e os admins veem (D-92) |
| Visibilidade | Sim | Pública (aparece na lista) ou privada (só pelo link) |

- **RN-09 [DEFINIDO]** Modalidade, categoria e nível servem de filtro na busca. Uma partida com faixa de nível aparece no filtro de qualquer nível dentro da faixa.
- **RN-121 [DEFINIDO]** Cada campo tem um limite, para pegar erro de digitação, e cada pessoa cria no máximo **20 partidas em 24 horas** (D-91):
  - **duração:** de 30 minutos a 8 horas;
  - **vagas:** de 2 a 40, com o mínimo a partir de 2;
  - **data:** em até 1 ano;
  - **preço:** até R$ 1.000;
  - **textos:** nome da quadra até 80 letras, endereço até 200, outras regras até 500 e orientações até 1.000.
- **RN-10 [DEFINIDO]** O preço é uma média informada pelo organizador. O pagamento acontece fora do app.
- **RN-11 [DEFINIDO]** No MVP cada partida é única, sem recorrência. O modelo de dados deve permitir agrupar partidas numa série recorrente no futuro.
- **RN-12 [DEFINIDO]** A partida pode ser **pública** ou **privada**. A privada não aparece na lista nem na busca: só chega nela quem recebe o link.
- **RN-13 [DEFINIDO]** Na partida privada valem as mesmas regras de aprovação, lista de espera e desistência da pública.
- **RN-14 [DEFINIDO]** Cada partida tem **um único link**. Quem abre o link:
  - se é um jogador fixo convidado, **confirma a presença**;
  - se é qualquer outra pessoa, **pede para participar**. Quem ainda não tem cadastro precisa se cadastrar antes.
- **RN-15 [DEFINIDO]** O admin não pode reduzir o total de vagas para menos do que a soma de confirmados e convites pendentes.
- **RN-57 [DEFINIDO]** A partida pode ser criada com **local a definir**, para quem primeiro vê quantos do grupo topam e só depois reserva a quadra. Ela aparece na lista e no link como "Local a definir" e funciona normalmente: recebe pedidos, confirmações e lista de espera.
  - **[DEFINIDO]** Quando a partida fica Confirmada ainda sem local, os admins recebem um lembrete para reservar a quadra e informar o local.
  - **[DEFINIDO]** Se continuar sem local 24 horas antes do jogo, os admins recebem um novo lembrete.
  - **[DEFINIDO]** O app não cancela a partida sozinho por falta de local, assim como não cancela quando o prazo vence (RN-17). Se não houver quadra, um admin cancela.
- **RN-58 [DEFINIDO]** Quando um admin informa o local **pela primeira vez**, os participantes, a lista de espera e quem tem pedido pendente recebem **só um aviso**, sem precisar confirmar de novo. O app gera uma mensagem pronta para o admin repassar no grupo. As mudanças seguintes de local seguem a RN-20.
  - **[DEFINIDO]** Se o local for informado depois do prazo para desistir, todos os confirmados precisam confirmar de novo, como na RN-20. Assim, quem não puder ir àquele local sai sem ficar registrado como desistência tardia.
- **RN-59 [DEFINIDO]** Se a partida é criada quando faltam menos de 24 horas para o jogo, os prazos padrão para fechar e para desistir passam a ser **2 horas antes do jogo**.
  - **[DEFINIDO]** Se faltam menos de 2 horas, o app não sugere prazo: o organizador escolhe um horário entre agora e o início do jogo.

### 3.2 Situação da partida

| Situação | Quando |
|---|---|
| **Aberta** | Ainda não atingiu o mínimo e o prazo para fechar não venceu |
| **Confirmada** | Atingiu o mínimo, ou um admin decidiu confirmar mesmo abaixo do mínimo |
| **Aguardando decisão** | O prazo para fechar venceu sem atingir o mínimo |
| **Cancelada** | Cancelada por um admin |
| **Encerrada** | O horário do jogo já passou. Depois do jogo, os admins informam se ele aconteceu (RN-97) |

Ter vaga ou não é uma informação separada da situação. Uma partida aberta, confirmada ou aguardando decisão pode estar **lotada**: nesse caso, os novos pedidos aprovados vão para a lista de espera.

- **RN-16 [DEFINIDO]** Se o prazo para fechar vence sem o mínimo, a partida fica **Aguardando decisão** e os admins são avisados. **Qualquer admin** pode escolher entre:
  1. confirmar mesmo assim;
  2. prorrogar o prazo;
  3. cancelar.
  - **[DEFINIDO]** Enquanto a partida aguarda decisão, os confirmados veem que o organizador está decidindo se o jogo acontece. Eles recebem um aviso quando o admin decide, qualquer que seja a decisão.
- **RN-17 [DEFINIDO]** Se nenhum admin decidir até o horário do jogo, a partida passa para **Encerrada**. Ela não é cancelada automaticamente.
- **RN-91 [DEFINIDO]** Se a partida atinge o mínimo enquanto aguarda decisão, por novas aprovações ou pela lista de espera, ela fica Confirmada sozinha (RN-18), e a decisão deixa de ser necessária.
- **RN-92 [DEFINIDO]** A partida **confirmada mesmo assim** continua Confirmada, mesmo que mais gente saia depois. O admin já aceitou jogar com menos gente, recebe o aviso de cada desistência (RN-80) e pode cancelar quando quiser.
- **RN-93 [DEFINIDO]** Para **prorrogar**, o admin escolhe o novo prazo com as opções rápidas da criação ou com data e hora exatas. O novo prazo precisa ser no futuro e antes do jogo.
  - A partida volta para **Aberta**, os confirmados recebem um aviso, e o app oferece a mensagem pronta para chamar mais gente no grupo.
  - Dá para prorrogar mais de uma vez.
  - Os convites que expiraram no prazo original não voltam. O admin pode convidar de novo, se houver vaga.
- **RN-94 [DEFINIDO]** Ao **cancelar** uma partida que aguarda decisão, o motivo já vem preenchido com "Não fechou o mínimo de jogadores", e o admin pode mudar o texto (RN-90).
- **RN-95 [DEFINIDO]** Se ninguém decide, os admins recebem um lembrete 2 horas depois que a partida ficou aguardando decisão e outro 2 horas antes do jogo. Nunca de madrugada: um lembrete que cairia entre 23h e 7h sai às 7h.
- **RN-96 [DEFINIDO]** Se dois admins decidem ao mesmo tempo, vale a primeira decisão. O outro vê quem decidiu e quando.
- **RN-18 [DEFINIDO]** Ao atingir o mínimo, a partida passa para **Confirmada** automaticamente e continua aceitando pedidos enquanto houver vaga.
- **RN-19 [DEFINIDO]** Se a partida já tinha o mínimo e fica abaixo dele porque alguém saiu, seja por desistência, remoção ou qualquer outra saída:
  - antes do prazo para fechar, ela volta para **Aberta** e busca jogadores de novo;
  - depois do prazo para fechar, ela vai para **Aguardando decisão** (RN-16).
- **RN-20 [DEFINIDO]** Mudanças na partida:
  - **Data, horário, duração, local, modalidade ou categoria:** todos os confirmados precisam **confirmar de novo** e são avisados. Quem não aceita a mudança sai da partida **sem** registro de desistência. Exceção: a primeira vez que o local é informado numa partida criada com local a definir (RN-58).
  - **Preço ou outros campos:** os participantes só recebem um aviso. O efeito de cada campo está na RN-85.
  - **Cancelamento:** todos os participantes, a lista de espera e quem tem pedido pendente são avisados.
  - **[DEFINIDO]** Quem precisa confirmar de novo tem até o prazo para fechar. Se a mudança acontecer depois desse prazo, tem até 2 horas antes do jogo. Enquanto não responde, a pessoa continua ocupando a vaga e contando para o mínimo. Se não responder a tempo, perde a vaga, sem registro de desistência, e a vaga vai para a lista de espera.
  - **[DEFINIDO]** Quem está na lista de espera ou com pedido pendente só recebe um aviso da mudança e mantém a posição. O mesmo vale para os fixos com convite pendente.
  - **[DEFINIDO]** Se a mudança acontecer a menos de 2 horas do jogo, quem precisa confirmar de novo tem até o início do jogo.
- **RN-85 [DEFINIDO]** Efeito das mudanças nos outros campos:
  - **nível:** só um aviso para os participantes;
  - **orientações:** aviso só para os confirmados;
  - **total de vagas:** se aumentar, as vagas novas vão primeiro para a lista de espera; se diminuir, só até o limite da RN-15;
  - **mínimo:** sem aviso, e a situação da partida é recalculada pelas RN-18 e RN-19;
  - **prazo para fechar:** sem aviso para os jogadores, e não pode ir para o passado;
  - **visibilidade:** sem aviso;
  - **jeito de jogar:** os participantes recebem só um aviso. Quem passou a precisar de posição informa depois, sem perder a vaga (RN-112);
  - **formato, bloqueio, líbero ou outras regras:** só um aviso. Mudar o formato não altera o total de vagas sozinho (RN-118).
  - **[DEFINIDO]** Ao diminuir o total de vagas, as vagas em oferta para a lista de espera também contam no limite da RN-15.
- **RN-86 [DEFINIDO]** Depois que alguém confirmou, o **prazo para desistir só pode ser adiado**, nunca antecipado. Senão, alguém poderia virar desistência tardia de uma hora para outra.
- **RN-87 [DEFINIDO]** Antes de salvar uma mudança que afeta alguém, o app mostra o efeito, por exemplo: "Mudar o horário vai pedir que 9 confirmados confirmem de novo até qua 03/12 às 20h". Depois de salvar, oferece a mensagem pronta para o grupo.
- **RN-88 [DEFINIDO]** Ao confirmar de novo:
  - a pessoa vê o "antes", que é a versão que ela confirmou, e o "agora";
  - se a partida mudar de novo antes da resposta, vale só a última mudança, e o prazo é recalculado;
  - o admin que fez a mudança já fica confirmado de novo;
  - valem as regras de uma partida por horário (RN-35 a RN-37): quem já está confirmado em outra partida no novo horário não pode continuar, só sair.
- **RN-89 [DEFINIDO]** Partidas canceladas ou encerradas não podem ser editadas, e a data e a hora não podem ir para o passado.
- **RN-90 [DEFINIDO]** Ao cancelar, o app pede confirmação, mostrando quantas pessoas serão avisadas. O admin pode escrever um **motivo opcional**, em texto livre, que vai no aviso.
  - Ninguém fica com registro de desistência.
  - Os pedidos pendentes são cancelados, a lista de espera é encerrada e as ofertas em andamento deixam de valer.
  - O app oferece a mensagem pronta do cancelamento e, na partida cancelada, o botão "Criar de novo" (RN-61).

### 3.3 Admins

- **RN-21 [DEFINIDO]** Uma partida pode ter mais de um admin.
- **RN-22 [DEFINIDO]** Só o organizador pode adicionar ou remover co-organizadores. Qualquer admin pode cancelar a partida e decidir sobre ela quando o prazo vence sem o mínimo (RN-16).
  - **[DEFINIDO]** Só o organizador remove outro admin, seja da organização, seja da partida. Ninguém remove o organizador.
  - **[DEFINIDO]** O co-organizador pode sair da organização sozinho (D-109). Cada partida tem até 5 co-organizadores (D-111).
- **RN-23 [DEFINIDO]** Um admin também pode jogar a partida e, se jogar, ocupa uma vaga normalmente.
- **RN-60 [DEFINIDO]** Na criação, a opção "Você vai jogar?" já vem marcada. Se ficar marcada, o organizador começa **Confirmado**, ocupa uma vaga e conta para o mínimo. Valem as regras de uma partida por horário (RN-35 a RN-37):
  - se ele já está confirmado em outra partida no mesmo horário, a opção fica bloqueada;
  - se tem pedido pendente, convite ou lugar na lista de espera de outra partida no mesmo horário, ele sai dela, e o app avisa isso antes de criar a partida.
  - **[DEFINIDO]** Se a partida pede posição, o organizador que vai jogar informa a dele na criação (RN-109).

### 3.4 Criar de novo

- **RN-61 [DEFINIDO]** A partir de uma partida existente, o admin pode **criar de novo**: abre uma partida nova com os mesmos dados, menos a data. Quem cria passa a ser o organizador da partida nova.
  - **[DEFINIDO]** O app sugere como fixos as pessoas que estavam confirmadas na partida anterior. O organizador pode desmarcar quem quiser, e a lista respeita o total de vagas (RN-25).
  - **[DEFINIDO]** As duas partidas são independentes e não formam uma série (RN-11).
  - **[DEFINIDO]** Qualquer admin da partida anterior pode usar o "Criar de novo", não só o organizador.
  - **[DEFINIDO]** A data sugerida é a próxima com o mesmo dia da semana da partida anterior, a partir de hoje. Os prazos são copiados como "horas antes do jogo".
  - **[DEFINIDO]** Os co-organizadores da partida anterior também vêm sugeridos.

## 4. Entrada na partida

### 4.1 Jogador fixo (adicionado pelo admin)

- **RN-24 [DEFINIDO]** Só um jogador **já cadastrado** pode ser adicionado como fixo. O admin encontra a pessoa pelo nome ou pelo telefone.
  - **[DEFINIDO]** Pelo nome, só aparece quem já esteve numa partida com ele, e quem pediu ou foi chamado nesta partida, até quem foi recusado. Pelo telefone completo, aparece qualquer pessoa cadastrada (D-105). A busca nunca mostra o telefone (D-106).
  - **[DEFINIDO]** Só vira fixo quem está fora da partida. Quem tem pedido pendente é aprovado no pedido, e quem está na lista de espera continua na ordem dela (D-108).
- **RN-25 [DEFINIDO]** O admin só pode adicionar um fixo se houver vaga. O convite já ocupa a vaga.
- **RN-123 [DEFINIDO]** Cada pessoa pode ser chamada até **3 vezes** para a mesma partida, contando os convites cancelados (D-112).
- **RN-26 [DEFINIDO]** O fixo não passa por aprovação. Ele confirma a presença ao abrir o link da partida, que o admin compartilha no grupo do WhatsApp. O app gera uma mensagem pronta com o link para facilitar.
  - **[DEFINIDO]** Quem é convidado também recebe um aviso por notificação e e-mail, com o prazo para responder (D-121). O admin que convida a si mesmo não recebe.
- **RN-27 [DEFINIDO]** O convite reserva a vaga até o prazo para fechar. Se o fixo não confirmar até lá, ou recusar o convite, a vaga é liberada e oferecida à lista de espera. Recusar o convite não gera registro de desistência.
  - **[DEFINIDO]** Se o convite for feito depois do prazo para fechar, a vaga fica reservada até 2 horas antes do jogo. Se for feito nas últimas 2 horas, até o jogo começar (D-107).
- **RN-65 [DEFINIDO]** O fixo é reconhecido pela conta que o admin adicionou. Se a pessoa entrar com outra conta, é tratada como qualquer outra e precisa pedir para participar.
  - **[DEFINIDO]** Quem recusou o convite, ou deixou o convite expirar, pode pedir para participar como qualquer outra pessoa.

### 4.2 Jogador avulso (pedido de participação)

- **RN-28 [DEFINIDO]** Quem não é fixo pede para participar, e **um admin precisa aprovar** antes de a pessoa entrar.
- **RN-29 [DEFINIDO]** O admin pode aprovar ou recusar qualquer pedido. Para decidir, ele pode ver o histórico da pessoa: jogos cumpridos, faltas e desistências tardias (RN-52).
- **RN-30 [DEFINIDO]** Quando o admin aprova:
  - se há vaga, o jogador fica **Confirmado**;
  - se não há vaga, o jogador entra na **lista de espera**, na ordem em que fez o pedido.
- **RN-31 [DEFINIDO]** Pedidos ainda sem resposta são cancelados automaticamente quando a partida começa.
- **RN-32 [DEFINIDO]** O jogador pode cancelar o próprio pedido enquanto ele não for respondido.
- **RN-33 [DEFINIDO]** Quem foi **recusado** não pode pedir de novo na mesma partida. Só entra se um admin depois o adicionar como fixo, e desde que haja vaga.
- **RN-34 [DEFINIDO]** Quem **desistiu** pode pedir de novo. O pedido novo passa por aprovação como qualquer outro.
- **RN-62 [DEFINIDO]** Na lista de pedidos pendentes, o admin pode **aprovar todos de uma vez**. Todos vêm marcados, e ele desmarca quem não quer aprovar. Quem foi desmarcado continua pendente. A aprovação segue a ordem dos pedidos: enquanto houver vaga, as pessoas ficam Confirmadas, e as demais vão para a lista de espera nessa mesma ordem (RN-30).
  - **[DEFINIDO]** Antes de concluir, o app mostra o resultado e pede confirmação. Por exemplo: "3 ficam confirmados e 2 vão para a lista de espera".
- **RN-63 [DEFINIDO]** Os avisos de novos pedidos para os admins chegam **agrupados**, por exemplo: "5 novos pedidos".
  - **[DEFINIDO]** O primeiro pedido gera um aviso na hora. Os pedidos seguintes da mesma partida, nos próximos 15 minutos, chegam juntos num único aviso com o total de pendentes.
- **RN-66 [DEFINIDO]** O pedido pode levar uma **mensagem curta e opcional** para os admins. Ela ajuda a aprovar quem o organizador não conhece, já que o nível do jogador ficou fora do MVP.
- **RN-122 [DEFINIDO]** A mensagem do pedido tem até **200 letras**, e cada pessoa faz no máximo **20 pedidos em 24 horas**, sendo **até 3 na mesma partida**. Os cancelados também contam (D-102).
- **RN-67 [DEFINIDO]** Cada vaga é de uma pessoa com conta própria. Não existe "+1": quem quer levar alguém manda o link, e a pessoa pede para participar (P-08).
- **RN-68 [DEFINIDO]** Quem foi **removido** por um admin segue a mesma regra de quem foi recusado: não pode pedir de novo na mesma partida (RN-33).
- **RN-69 [DEFINIDO]** Antes de recusar, o app pede **confirmação**, porque a recusa não tem volta (RN-33). Na mesma tela, o admin escolhe o que a pessoa recebe:
  - uma **mensagem padrão, sem motivo**, que já vem marcada;
  - ou um **motivo pronto**: "Time já fechado com o grupo", "Nível diferente do esperado" ou "Histórico de faltas ou desistências tardias".
  - **[DEFINIDO]** O aviso de recusa também sugere outros jogos públicos com vaga no mesmo dia, sem incluir partidas em que a pessoa já foi recusada ou que ela não poderia pedir (RN-35).
- **RN-70 [DEFINIDO]** Os admins recebem um **lembrete de pedidos parados**:
  - quando um pedido espera resposta há mais de 12 horas, no máximo um lembrete por dia por partida;
  - nas últimas 24 horas antes do jogo, quando um pedido completa 2 horas sem resposta.
  - **[DEFINIDO]** O lembrete reúne todos os pedidos pendentes da partida e nunca sai de madrugada: o que cairia entre 23h e 7h sai às 7h.
- **RN-71 [DEFINIDO]** Se dois admins respondem ao mesmo pedido ao mesmo tempo, vale a primeira resposta. O outro vê quem respondeu e quando.

### 4.3 Uma partida confirmada por horário

- **RN-35 [DEFINIDO]** Quem está confirmado numa partida **não pode** pedir para participar, entrar na lista de espera nem confirmar presença em outra partida **no mesmo horário**.
- **RN-36 [DEFINIDO]** Quem ainda não está confirmado em nenhuma pode pedir para participar de várias ao mesmo tempo.
- **RN-37 [DEFINIDO]** No momento em que a pessoa fica confirmada numa partida, ela **sai automaticamente** dos pedidos pendentes, das listas de espera e dos convites das outras, e é avisada disso. Isso vale para os três jeitos de ficar confirmado: aprovação com vaga, aceitar uma oferta de vaga ou confirmar como fixo. Essa saída não gera registro de desistência.
  - **[DEFINIDO]** "No mesmo horário" quer dizer partidas cujos horários (início + duração) se sobrepõem. Partidas em outros dias ou horários não são afetadas.

### 4.4 Situações de um participante

| Situação | Significado |
|---|---|
| **Convidado** | Adicionado como fixo, ainda não confirmou |
| **Convite recusado** | O fixo recusou o convite |
| **Convite expirado** | O fixo não confirmou até o prazo |
| **Convite cancelado** | O admin cancelou o convite antes de o fixo responder (RN-83) |
| **Pedido pendente** | Pediu para entrar e aguarda aprovação |
| **Pedido cancelado** | O próprio jogador cancelou, o jogo começou sem resposta, ou ele foi confirmado em outra partida no mesmo horário |
| **Recusado** | O admin recusou o pedido |
| **Confirmado** | Ocupa uma vaga |
| **Aguardando reconfirmação** | A data, o horário, a duração, o local, a modalidade ou a categoria mudou, e ele ainda não confirmou de novo |
| **Saiu após mudança** | Não aceitou a mudança, ou não respondeu a tempo |
| **Na lista de espera** | Aprovado, aguardando vaga |
| **Vaga oferecida** | Uma vaga abriu e ele tem um tempo limite para aceitar |
| **Saiu da lista de espera** | Saiu por vontade própria, recusou uma oferta de vaga ou foi confirmado em outra partida no mesmo horário |
| **Desistiu** | Saiu dentro do prazo para desistir |
| **Desistiu tarde** | Saiu depois do prazo para desistir |
| **Removido** | Retirado por um admin |
| **Faltou** | Estava confirmado e não apareceu (marcado pelo admin) |

## 5. Lista de espera

- **RN-38 [DEFINIDO]** Quando uma vaga abre, o **primeiro da lista de espera recebe uma oferta**. Ele não entra automaticamente: precisa aceitar a vaga.
- **RN-39 [DEFINIDO]** Tempo para aceitar a oferta:
  - **2 horas**, se faltar mais de 24 horas para o jogo;
  - **10 minutos**, nas últimas 24 horas antes do jogo.
  - **[DEFINIDO]** Nas ofertas de 2 horas, o tempo para de contar durante a madrugada. Exemplo: uma oferta enviada às 22h tem 1 hora até as 23h e mais 1 hora a partir das 7h.
- **RN-40 [DEFINIDO]** Se a pessoa não aceita a vaga, ela é oferecida ao próximo da fila:
  - quem **não respondeu** a tempo **mantém a posição** na fila e recebe a próxima vaga que abrir. Depois de **2 ofertas sem resposta**, vai para o **fim da fila**;
  - quem **recusou** a vaga **sai da lista de espera** desta partida.
- **RN-41 [DEFINIDO]** Se várias vagas abrem ao mesmo tempo, elas são oferecidas em paralelo aos primeiros da fila, uma vaga para cada pessoa.
- **RN-42 [DEFINIDO]** Se a lista de espera estiver vazia, a vaga volta a ficar aberta para novos pedidos.
- **RN-43 [DEFINIDO]** Cada vaga é oferecida a uma pessoa por vez, exceto na reta final (RN-45).
- **RN-72 [DEFINIDO]** Quem está na lista de espera vê a **posição** dele na fila.
- **RN-73 [DEFINIDO]** Quem está na lista de espera pode **sair a qualquer momento**, sem registro de desistência. Para voltar, precisa fazer um pedido novo, que passa por aprovação.
- **RN-75 [DEFINIDO]** Se uma vaga abre e a lista de espera está vazia, os admins recebem um aviso com a mensagem pronta para compartilhar o link de novo no grupo (RN-42).
- **RN-132 [DEFINIDO]** Enquanto a oferta automática (RN-38 a RN-45) não existe, **o admin oferece a vaga** ao primeiro da lista de espera (D-122).
  - A oferta funciona como um convite: guarda a vaga, avisa a pessoa e vence no prazo da RN-27. Quem não aceita ou não responde sai da lista e pode pedir de novo (D-123).
  - As vagas livres são primeiro de quem está na lista. Um pedido aprovado ou um fixo novo só ocupa o que sobrar.
- **RN-76 [DEFINIDO]** O admin **não muda a ordem** da lista de espera, porque todos que estão nela já foram aprovados por ele. Ele pode remover alguém da fila (RN-68).
- **RN-77 [DEFINIDO]** O app guarda o resultado de cada oferta: aceita, recusada ou sem resposta. Esse número mostra se os avisos gratuitos dão conta (ver o documento 03, seção 3).

### 5.1 Vaga aberta de madrugada

- **RN-44 [DEFINIDO]** Se uma vaga abre durante a madrugada (23h às 7h), a oferta **fica guardada e só é enviada às 7h**.
  - Exceção: se o jogo começa **até as 9h**, a oferta é enviada **2 horas antes do jogo**. Ou seja, a oferta sai às 7h ou 2 horas antes do jogo, o que vier primeiro.
  - Se esse horário já passou, a oferta é enviada na hora.
  - A regra da reta final (RN-45) continua valendo.
  - Essa espera vale **só para ofertas da lista de espera**. Os outros avisos, que não têm tempo limite, chegam a qualquer hora.

  | Vaga abre | Jogo | Oferta enviada |
  |---|---|---|
  | 2h | Mesmo dia, 20h | 7h |
  | 2h | Mesmo dia, 9h | 7h |
  | 2h | Mesmo dia, 7h30 | 5h30 |
  | 2h | Mesmo dia, 6h | 4h |
  | 4h30 | Mesmo dia, 6h | Na hora (4h já passou) |

### 5.2 Vaga aberta na reta final

- **RN-45 [DEFINIDO]** Se faltam **menos de 30 minutos** para o jogo, a vaga é oferecida a **todos da lista de espera ao mesmo tempo** e fica com quem aceitar primeiro.
- **RN-74 [DEFINIDO]** Na reta final, não responder **não conta** como oferta sem resposta para a regra das 2 ofertas (RN-40), porque a vaga foi para todos ao mesmo tempo. Quem aceita depois que a vaga foi preenchida continua na mesma posição da fila.

## 6. Desistências e faltas

- **RN-46 [DEFINIDO]** Toda partida tem um prazo para desistir. O padrão é 24 horas antes do jogo, e o organizador pode mudar.
- **RN-47 [DEFINIDO]** O confirmado pode desistir a qualquer momento antes do jogo:
  - dentro do prazo, fica registrado como **Desistiu**;
  - depois do prazo, fica registrado como **Desistiu tarde**.
- **RN-48 [DEFINIDO]** Toda desistência libera a vaga e aciona a lista de espera (RN-38).
- **RN-49 [DEFINIDO]** O admin pode marcar quem **faltou** até **48 horas depois** do jogo.
  - **[DEFINIDO]** Dá para marcar a partir do início do jogo, e as 48 horas contam a partir do fim do jogo (início mais duração).
- **RN-50 [DEFINIDO]** O jogador marcado como faltoso é avisado e pode escrever uma **justificativa**, que aparece junto da falta.
- **RN-97 [DEFINIDO]** No fim do jogo (início mais duração), os admins recebem a pergunta **"O jogo aconteceu?"**, junto com o pedido para marcar quem faltou. Se o fim cair de madrugada, a pergunta chega às 7h. É um aviso só, sem lembrete. Partidas canceladas não recebem a pergunta.
- **RN-98 [DEFINIDO]** Se ninguém responder:
  - a partida que estava **Confirmada** conta como jogo que aconteceu, sem faltas;
  - a partida que terminou **sem decisão** (RN-17) conta como jogo que não aconteceu.
  - Dentro das 48 horas, qualquer admin pode mudar a resposta.
- **RN-99 [DEFINIDO]** Se o jogo **não aconteceu**, ninguém ganha jogo cumprido nem falta.
- **RN-100 [DEFINIDO]** Qualquer admin pode marcar e desmarcar faltas dentro das 48 horas. Antes de marcar, o app confirma que a pessoa será avisada. Se a falta for retirada, a pessoa também é avisada, e o jogo volta a contar como cumprido.
  - A lista mostra quem estava confirmado no início do jogo, inclusive os admins que jogavam.
  - **[DEFINIDO]** O admin não pode marcar falta para si mesmo.
- **RN-101 [DEFINIDO]** A justificativa de uma falta pode ser escrita a qualquer momento, mesmo depois das 48 horas, e pode ser editada.
- **RN-78 [DEFINIDO]** Enquanto está confirmado, o jogador vê até quando pode desistir sem registro, por exemplo: "Pode desistir sem registro até qua 03/12 às 20h".
- **RN-79 [DEFINIDO]** Quem desiste depois do prazo pode escrever uma **justificativa opcional**, que aparece junto da desistência tardia, como nas faltas.
- **RN-80 [DEFINIDO]** Os admins são avisados a cada desistência, com o nome de quem recebeu a oferta da vaga. Enquanto é o admin quem oferece (RN-132), o e-mail diz quem é o próximo da fila. O nome não aparece na notificação (D-124).
- **RN-81 [DEFINIDO]** Quando o organizador que joga desiste, a organização passa **automaticamente e obrigatoriamente** para outra pessoa. Antes de desistir, ele vê quem vai assumir.
  - Assume um **co-organizador**, se houver, jogando ou não.
  - **[DEFINIDO]** Se houver mais de um co-organizador, assume quem virou co-organizador primeiro.
  - Se não houver co-organizador, assume o **confirmado que entrou na partida há mais tempo**: para os avulsos, conta a hora do pedido; para os fixos, a hora do convite.
  - O novo organizador é avisado e passa a ter todos os poderes de organizador. Se não quiser a função e estiver jogando, desiste também, e a organização passa adiante pela mesma regra.
  - Quem desistiu sai da partida de vez, inclusive como admin.
  - Se não houver co-organizador nem outro confirmado, o organizador não pode desistir. Ele só pode cancelar a partida.
  - O organizador que não joga não ocupa vaga, então não tem do que desistir. Sair da organização sem jogar fica fora do MVP.
- **RN-82 [DEFINIDO]** O co-organizador que joga e desiste deixa só a vaga e continua como co-organizador.
- **RN-83 [DEFINIDO]** O admin pode **cancelar o convite** de um fixo que ainda não respondeu. A vaga vai para a lista de espera. Isso não fica registrado e não impede a pessoa de pedir para participar depois. **A pessoa não é avisada**: nem por e-mail, nem por notificação, nem no sino, de onde o convite também sai (D-128). O mesmo vale para a oferta de vaga cancelada.
  - **[DEFINIDO]** A pessoa recebe um aviso de que o convite foi cancelado.
- **RN-84 [DEFINIDO]** Remover alguém pede **confirmação**, porque não tem volta (RN-68). A pessoa removida recebe um aviso neutro, sem motivo, com sugestões de outros jogos com vaga no mesmo dia. A remoção **não entra no histórico**.
- **RN-51 [DEFINIDO]** No MVP **não existe punição**. Desistências tardias e faltas só ficam **registradas** no histórico do jogador, para uso futuro.
- **RN-52 [DEFINIDO]** O histórico de jogos cumpridos, faltas e desistências tardias, com as justificativas (RN-50 e RN-79), fica visível para o próprio jogador e para os admins das partidas em que ele pede para entrar.
  - **[DEFINIDO]** Jogos cumpridos são as partidas já encerradas que aconteceram (RN-97 a RN-99), em que a pessoa estava confirmada e não foi marcada como faltosa. Mostrar esse total deixa o histórico mais justo: quem jogou 30 vezes e faltou uma não aparece igual a quem faltou na única vez que jogou.
- **RN-104 [DEFINIDO]** Em Minhas partidas, o jogador vê **o mesmo resumo do histórico que os organizadores veem**, com o aviso "Os organizadores veem isto quando você pede para entrar". Ali ele escreve ou edita as justificativas de faltas e desistências tardias.

## 7. Busca de partidas

- **RN-53 [DEFINIDO]** O jogador não cadastra disponibilidade. Ele consulta as partidas publicadas.
- **RN-54 [DEFINIDO]** Filtros disponíveis: modalidade, categoria, nível e data/horário. Os limites de cada um estão nas D-96 e D-97.
- **RN-55 [DEFINIDO]** A lista mostra só partidas **públicas** e futuras com situação Aberta, Confirmada ou Aguardando decisão, ordenadas pela data mais próxima. As lotadas aparecem marcadas como "Lotada — entrar na lista de espera".
- **RN-56 [DEFINIDO]** Cada partida mostra quantas vagas restam e quantos jogadores faltam para o mínimo.

## 8. Jeito de jogar e posições

- **RN-107 [DEFINIDO]** Quando a partida pede posição (RN-113), ela tem um **jeito de jogar**:
  - **Rodízio completo:** ninguém tem função fixa. Ninguém informa posição;
  - **Levantador definido:** há levantador. As opções são levantador, o resto e jogo em qualquer;
  - **Posições definidas:** as opções são levantador, ponteiro, central, oposto e jogo em qualquer. O líbero entra só se a partida usa líbero (RN-116).
  - O jeito de jogar aparece na página da partida e na mensagem pronta, para todos, inclusive sem login.
- **RN-108 [DEFINIDO]** Quando a partida pede posição, a pessoa marca **uma ou mais** das opções do jeito de jogar, ou só **"jogo em qualquer"**. "Jogo em qualquer" não se combina com outra opção.
- **RN-109 [DEFINIDO]** A posição é pedida no momento em que a pessoa entra:
  - o avulso informa ao pedir para participar;
  - o fixo informa ao confirmar a presença;
  - o organizador que vai jogar informa na criação (RN-60).
  - Sem a posição, o pedido ou a confirmação não segue. No rodízio completo, na areia 2x2 ou 4x4 e no futevôlei, a posição não é pedida.
- **RN-110 [DEFINIDO]** A posição **não reserva vaga**. O total de vagas, o mínimo, a aprovação, a lista de espera e as ofertas continuam iguais, sem olhar a posição. O admin usa a posição para decidir quem entra.
  - **[DEFINIDO]** Enquanto está na partida, a pessoa pode mudar as posições que marcou. A mudança não pede aprovação de novo.
- **RN-111 [DEFINIDO]** Quem está logado vê a posição de cada confirmado, junto do nome (RN-06). Os admins também veem a posição de quem pediu, de quem está na lista de espera e do fixo que já confirmou. Sem login, aparece só a quantidade de confirmados.
- **RN-112 [DEFINIDO]** Mudar o jeito de jogar gera **só um aviso** para os participantes. Ninguém confirma de novo só por isso.
  - Se a partida passou a pedir posição, cada confirmado, cada pessoa da lista de espera e cada pedido pendente informa a posição na página da partida. Até informar, a pessoa **mantém a vaga**, a fila ou o pedido. Na lista de confirmados, quem ainda não informou aparece como "posição a informar".
  - Se a partida passou para rodízio completo, as posições deixam de ser pedidas e de aparecer.
  - Fixo com convite pendente informa a posição ao confirmar, já no jeito de jogar novo.
- **RN-113 [DEFINIDO]** No MVP, jeito de jogar e posição valem no **vôlei de quadra** e no **vôlei de areia 5x5 ou 6x6**. Areia 2x2 ou 4x4 e futevôlei não pedem posição.
  - **[DEFINIDO]** Se a modalidade ou o formato passam a pedir posição, o admin informa o jeito de jogar. A mudança de modalidade já pede que todos confirmem de novo (RN-20): quem confirma de novo informa a posição nesse momento, se a partida pedir. A mudança só de formato gera aviso (RN-118): quem passou a precisar de posição informa depois, sem perder a vaga (RN-112).
  - **[DEFINIDO]** Se a partida deixa de pedir posição, o jeito de jogar e as posições deixam de aparecer.
- **RN-114 [DEFINIDO]** O **Criar de novo** copia o jeito de jogar, o formato e as regras combinadas da partida anterior (RN-61). Cada fixo informa a posição de novo ao confirmar.

## 9. Formato e regras combinadas

- **RN-115 [DEFINIDO]** A partida tem um **formato**, conforme a modalidade:
  - vôlei de quadra: 6x6 ou 4x4;
  - vôlei de areia: 2x2, 4x4, 5x5 ou 6x6;
  - futevôlei: 2x2 ou 4x4.
  - Na criação, o total de vagas vem preenchido com o dobro do formato: 12 no 6x6, 10 no 5x5, 8 no 4x4 e 4 no 2x2. O organizador pode mudar.
  - O padrão é 6x6 no vôlei de quadra e 2x2 na areia e no futevôlei.
  - O formato aparece na página da partida, no cartão e na mensagem pronta, para todos, inclusive sem login. Não é filtro da lista de jogos.
- **RN-116 [DEFINIDO]** A partida mostra as **regras combinadas**, visíveis para todos antes do pedido, inclusive sem login:
  - **bloqueio conta toque:** obrigatório no vôlei de quadra e na areia. Padrão: não no vôlei de quadra, sim na areia. Não aparece no futevôlei;
  - **usa líbero:** obrigatório quando a partida pede posição. Padrão: não. Se a resposta for não, o líbero não aparece entre as posições;
  - **outras regras:** texto livre e opcional, para o que o grupo combinou além disso.
  - No futevôlei, só o texto livre aparece.
- **RN-117 [DEFINIDO]** Na criação, o mínimo vem sugerido: **4 no 2x2**, e **o total de vagas menos 2** nos outros formatos. O organizador pode mudar. O mínimo continua menor ou igual ao total de vagas.
- **RN-118 [DEFINIDO]** Mudar o formato, o bloqueio, o líbero ou as outras regras gera **só um aviso** para os participantes. Ninguém confirma de novo só por isso. Mudar o formato **não altera** o total de vagas sozinho: o admin muda as vagas à parte, se quiser.
