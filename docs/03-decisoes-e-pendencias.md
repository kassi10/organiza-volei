# Decisões e Pendências

> Última atualização: 21/12/2026

## 1. Decisões tomadas

| # | Decisão | Motivo |
|---|---|---|
| D-01 | Site responsivo para celular (web app/PWA), não aplicativo de loja | O fluxo começa num link do WhatsApp, então tem que abrir sem instalar nada |
| D-02 | Sem recorrência no MVP | Simplicidade. O modelo de dados já prevê séries |
| D-03 | Preço apenas informativo | O pagamento continua por fora (Pix ao organizador) |
| D-04 | Sem punição no MVP, só registro de faltas e desistências tardias | Primeiro coletar dados, depois definir a regra |
| D-05 | Jogador não cadastra disponibilidade | Simplicidade. Ele só consulta a lista |
| D-06 | Nível só na partida no MVP (um nível, uma faixa ou "Livre") | O nível do jogador fica para o futuro |
| D-07 | **Custo zero no MVP.** Um gasto só entra com engajamento comprovado e uma forma de receita que o pague | O app não tem receita |
| D-08 | **Sem API do WhatsApp no MVP.** Avisos por canais gratuitos | Consequência da D-07 |
| D-09 | Vaga aberta de madrugada (23h às 7h) é oferecida às 7h, ou 2 horas antes do jogo se ele começar até as 9h | Não acorda ninguém e não depende do organizador (RN-44) |
| D-10 | A menos de 30 minutos do jogo, a vaga vai para toda a lista de espera ao mesmo tempo | Não há tempo para esperar uma pessoa por vez (RN-45) |
| D-11 | A partida pode ser privada, acessível só pelo link | RN-12 |
| D-12 | Prazo padrão para desistir: 24 horas antes do jogo | Dá tempo para a lista de espera preencher a vaga |
| D-13 | Login com conta Google, e-mail como alternativa e telefone obrigatório no perfil | Custo zero e entrada rápida (ver seção 2) |
| D-14 | **Um único link por partida.** O fixo (já cadastrado e adicionado pelo admin) confirma presença por ele. Qualquer outra pessoa pede para participar | Simplicidade para o grupo (RN-14) |
| D-15 | **Só maiores de 18 anos** no MVP | LGPD e ECA Digital (ver pendência P-05) |
| D-16 | O jogador só fica confirmado em **uma partida por horário**. Ao ser confirmado numa, sai das filas das outras no mesmo horário. Partidas em outros horários não são afetadas | Evita que a mesma pessoa ocupe vagas em dois jogos (RN-35 a RN-37) |
| D-17 | Tempo para aceitar uma vaga: 2 horas se faltar mais de 24 horas para o jogo, e 10 minutos nas últimas 24 horas | Sem WhatsApp, 10 minutos é pouco quando o jogo está longe (RN-39) |
| D-18 | Mudança de data, horário, duração, local, modalidade ou categoria exige que todos confirmem de novo, exceto a primeira vez que o local é informado (D-21 e D-52) | A pessoa pode não poder no novo horário (RN-20) |
| D-19 | A falta pode ser marcada até 48 horas depois do jogo. O jogador é avisado e pode escrever uma justificativa | O histórico é visível para outros admins, então precisa ser justo (RN-49 e RN-50) |
| D-20 | Prazo padrão para fechar: 24 horas antes do jogo | Valor inicial que o organizador pode mudar |
| D-21 | A partida pode ser criada com **local a definir**. Quando o local é informado pela primeira vez, todos recebem só um aviso | Muitos organizadores veem quantos do grupo topam antes de reservar a quadra. É justamente nessa hora que faltam jogadores e os avulsos podem ajudar (RN-57 e RN-58) |
| D-22 | O app atende os dois jeitos de começar: primeiro o horário ou primeiro a quadra | Os dois acontecem hoje (ver [Fluxo: Criar partida](04-fluxo-criar-partida.md)) |
| D-23 | A criação da partida tem 4 passos curtos, e não um formulário longo | A pessoa preenche pelo celular |
| D-24 | A pergunta do prazo para fechar muda conforme a quadra: com quadra, até quando dá para decidir se mantém a reserva; sem quadra, até quando o organizador precisa saber se o time fecha | Ligar o prazo à quadra deixa claro para que ele serve |
| D-25 | Partida criada a menos de 24 horas do jogo: os prazos padrão viram 2 horas antes do jogo | Senão os prazos já começariam vencidos (RN-59) |
| D-26 | Na criação, "Você vai jogar?" vem marcado e a partida vem pública | Quem organiza normalmente joga, e o objetivo é atrair avulsos (RN-60) |
| D-27 | **Criar de novo** a partir de uma partida existente, no lugar da recorrência | Atende o grupo que joga toda semana com pouco esforço e já traz o grupo como fixos (RN-61) |
| D-28 | Na primeira partida, o grupo entra por pedido, e o admin pode **aprovar todos** de uma vez. Os avisos de novos pedidos chegam agrupados | O organizador continua decidindo quem entra, sem aprovar um por um (RN-62 e RN-63) |
| D-29 | Primeiro todos os fluxos são escritos em texto. As telas são desenhadas depois, todas juntas. **Alterada pela D-74:** a base visual vem antes, e as telas de cada funcionalidade são desenhadas no começo dela | Para o visual servir ao app inteiro, e não só ao primeiro fluxo |
| D-30 | Login por e-mail com **código de 6 dígitos**, e não com link | No iPhone, o app da tela inicial não compartilha o login com o Safari. O link abriria no Safari, e a pessoa não ficaria logada no app (RN-03) |
| D-31 | O login só é pedido na hora de agir, e depois a ação continua sozinha | Menos toques para quem chega pelo link do WhatsApp (RN-02) |
| D-32 | O pedido pode levar uma mensagem opcional para o organizador | Ajuda a aprovar quem ele não conhece, já que o nível do jogador ficou fora do MVP (RN-66) |
| D-33 | Antes de pedir, o app avisa o que o organizador vai ver: nome, telefone e histórico | Transparência com os dados da pessoa (RN-04 e RN-52) |
| D-34 | O telefone dos admins não aparece para os jogadores | Privacidade. As dúvidas sobre o jogo vão nas orientações (RN-64) |
| D-35 | Sem "+1" no MVP: cada vaga é de uma pessoa com conta própria | Não é comum nos grupos do dono do produto. Quem quer levar alguém manda o link (RN-67 e P-08) |
| D-36 | Sem código por SMS ou WhatsApp no MVP. O login fica com Google e código por e-mail | Custo zero e sem cartão cadastrado. O SMS volta a ser avaliado se muita gente desistir do login por e-mail (ver seção 2) |
| D-37 | O histórico mostra os **jogos cumpridos**, além das faltas e desistências tardias | Mais justo: quem jogou muito e faltou uma vez não aparece igual a quem faltou na única vez que jogou (RN-52 e D-19) |
| D-38 | Recusar pede confirmação. O admin escolhe entre uma mensagem padrão, sem motivo, e um motivo pronto. O aviso de recusa sugere outros jogos com vaga | A recusa não tem volta, e em Chapecó muita gente se conhece. As sugestões mantêm o avulso no app (RN-69) |
| D-39 | Lembrete aos admins quando um pedido fica muito tempo sem resposta | O jogador não fica sem saber se vai jogar (RN-70) |
| D-40 | O detalhe do pedido tem o botão "Conversar no WhatsApp", que abre uma conversa comum, sem a API paga | Ajuda o admin a decidir sobre quem ele não conhece, sem custo (D-08) |
| D-41 | Quem está na lista de espera vê a posição na fila e pode sair a qualquer momento, sem registro | Ajuda a decidir se vale continuar esperando ou procurar outro jogo (RN-72 e RN-73) |
| D-42 | O prazo da oferta de vaga aparece como horário ("aceite até 8h de amanhã"), e não como contagem regressiva | Com a pausa da madrugada, uma contagem regressiva confundiria (RN-39) |
| D-43 | Na reta final, não responder não conta como oferta perdida | A vaga foi para todos ao mesmo tempo (RN-74) |
| D-44 | Vaga aberta com a lista de espera vazia gera um aviso aos admins, com a mensagem pronta | Senão a vaga fica aberta e ninguém do grupo fica sabendo (RN-75) |
| D-45 | O admin não muda a ordem da lista de espera, só remove alguém | Todos na fila já foram aprovados por ele, e a fila anda sozinha (RN-76) |
| D-46 | O app guarda o resultado de cada oferta de vaga | É o número que mostra se vale pagar pelo WhatsApp (RN-77) |
| D-47 | Quando o organizador desiste, a organização passa automaticamente para um co-organizador. Se não houver, passa para o confirmado que entrou primeiro | A partida nunca fica sem um responsável (RN-81) |
| D-48 | O confirmado vê até quando pode desistir sem registro, e a desistência tardia pode ter justificativa | Ninguém é pego de surpresa, e o histórico continua justo, como pede a D-19 (RN-78 e RN-79) |
| D-49 | A remoção pede confirmação, gera um aviso neutro e não entra no histórico | Nem sempre a pessoa fez algo errado, e ela não teria como se explicar (RN-84) |
| D-50 | "Cancelar convite" é diferente de "Remover" | Corrige um convite errado sem bloquear a pessoa (RN-83) |
| D-51 | Só o organizador remove outro admin, e ninguém remove o organizador | Mantém a regra de que só o organizador mexe em quem é admin (RN-22) |
| D-52 | Mudar a duração, a modalidade ou a categoria também exige confirmar de novo | A pessoa confirmou para outro jogo. Quem não quiser mais sai sem registro (RN-20) |
| D-53 | Depois que alguém confirmou, o prazo para desistir só pode ser adiado | Ninguém vira desistência tardia de uma hora para outra (RN-86) |
| D-54 | A edição é uma página só, com uma prévia do efeito antes de salvar | Normalmente se muda um campo só, e o admin fica sabendo quem será afetado (RN-87) |
| D-55 | O cancelamento tem motivo opcional em texto livre e não gera registro para ninguém | O aviso explica o que aconteceu, e ninguém fez nada errado (RN-90) |
| D-56 | A partida confirmada mesmo abaixo do mínimo continua Confirmada, mesmo que mais gente saia | O admin já aceitou jogar com menos gente e pode cancelar quando quiser (RN-92) |
| D-57 | Prorrogar o prazo volta a partida para Aberta e oferece a mensagem pronta para chamar mais gente | O objetivo é fechar o time (RN-93) |
| D-58 | Os admins recebem lembretes quando ninguém decide o que fazer com a partida abaixo do mínimo | O jogador não fica sem saber se o jogo acontece (RN-95) |
| D-59 | Depois do jogo, o app pergunta aos admins se o jogo aconteceu | Sem isso, o histórico conta jogos que não existiram, por exemplo quando choveu e ninguém cancelou no app (RN-97 e RN-99) |
| D-60 | Sem resposta, a partida confirmada conta como jogo que aconteceu, sem faltas. A que terminou sem decisão conta como jogo que não aconteceu | É o mais provável em cada caso (RN-98) |
| D-61 | Qualquer admin marca e desmarca faltas dentro das 48 horas, e a pessoa é avisada nos dois casos | Permite corrigir enganos e mantém o histórico justo (RN-100) |
| D-62 | A justificativa de uma falta pode ser escrita a qualquer momento e editada | O histórico é visível para outros admins, então a pessoa precisa poder se explicar (RN-101) |
| D-63 | Três abas: Jogos, Minhas partidas e Perfil. O app abre sempre em Jogos, com um aviso quando algo precisa da pessoa | O avulso chega pela lista, e quem tem algo pendente é levado até lá (RN-102) |
| D-64 | "Precisa de você" reúne tudo o que tem prazo, com o mais próximo primeiro | Ofertas de vaga e novas confirmações têm prazo curto (RN-103) |
| D-65 | O jogador vê o mesmo resumo do histórico que os organizadores veem | Transparência (RN-104) |
| D-66 | A data de nascimento não pode ser editada no perfil | Protege a regra dos 18 anos (RN-105) |
| D-67 | Excluir a conta tira a pessoa das partidas futuras sem registro. A organização passa adiante pela RN-81 ou, se ninguém puder assumir, a partida é cancelada | A pessoa pode sair quando quiser, como pede a LGPD, sem deixar partidas sem responsável (RN-106) |
| D-68 | Seguir sem as conversas com outros organizadores (P-08). Os fluxos valem como estão, com base na experiência do dono do produto | Não atrasar o projeto. As conversas ficam para o teste com os primeiros grupos |
| D-69 | O nome do produto é **Voleka** | Nome inventado, curto, que lembra "peteca". Em 01/12/2026, voleka.com.br, voleka.app.br, voleca.com.br e voleca.app.br estavam livres, e a busca não achou app com esse nome. Falta conferir o Instagram e a marca no INPI antes do lançamento. Registrar o domínio tem custo e fica para depois (D-07) |
| D-70 | As cores do Voleka são azul **#1D4ED8** (botões, links e aba ativa), azul-noite **#0B1F4D** (cabeçalho) e amarelo **#FACC15** (bola do logo), com fundo #F8FAFC. As cores de situação são fixas: verde para confirmado, âmbar para prazo e lista de espera, vermelho para cancelada e falta. O botão de compartilhar no WhatsApp usa o verde do próprio WhatsApp. O logo usa a fonte Fredoka e o texto usa Inter, por enquanto | Lembra a bola de vôlei. A marca não usa verde para não se confundir com "confirmado" e com o WhatsApp, e porque em Chapecó o verde lembra a Chapecoense. Foi escolhida entre 4 opções em 01/12/2026 |
| D-71 | **Site primeiro, apps de loja depois.** O site é feito em Angular (sem Ionic, D-85) e pode virar app de Android e de iPhone com o Capacitor, usando o mesmo código. As versões de loja só saem quando houver uso recorrente e as medições mostrarem que os avisos não chegam: pessoas de iPhone sem notificação ativada e ofertas da lista de espera vencendo sem resposta (RN-77) | Quem chega pelo link do WhatsApp precisa agir sem instalar nada (D-01). O app de loja só resolve de verdade a notificação no iPhone, porque no Android a notificação do site já funciona sem instalar. As lojas cobram US$ 25 uma vez (Google Play) e US$ 99 por ano (Apple), o que vai contra a D-07. O criador já trabalhou com Angular |
| D-72 | **Servidor em NestJS e banco Postgres.** A API Nest roda no plano grátis do Render, e o Postgres fica no plano grátis do Supabase, usado só como banco. Os prazos e avisos agendados ficam guardados numa tabela. A cada minuto, o próprio banco (pg_cron) chama a API, que processa o que venceu. Essa chamada também mantém o servidor acordado | As regras de negócio são o centro do app e ficam mais fáceis de testar em Nest. É TypeScript no site e no servidor, com ferramentas que o criador conhece, e dá para trocar de hospedagem. Descartados em 02/12/2026: Neon, que desliga quando fica parado e esgotaria as horas grátis com a verificação a cada minuto; Supabase fazendo tudo, porque as regras ficariam espalhadas em funções SQL e o app ficaria preso ao serviço; Laravel, que exigiria duas linguagens; e servidor grátis da Oracle, que exige cartão e manutenção e pode ser recolhido se ficar ocioso |
| D-73 | **Comprar o domínio voleka.com.br antes do teste com os primeiros grupos**, por cerca de R$ 40 por ano no Registro.br. Até lá, o desenvolvimento usa os endereços grátis das hospedagens. É uma exceção aprovada à D-07 | O e-mail é a entrada de quem não usa Google (D-30) e a reserva de todos os avisos. Sem domínio próprio, o e-mail sai de um endereço genérico e tem mais chance de cair no spam. Comprar só antes do teste faz o gasto começar quando houver gente usando. O risco é alguém registrar o nome antes |
| D-74 | **Desenvolvimento por funcionalidade.** Cada funcionalidade é construída inteira (telas, API, regras, banco, avisos e testes) e publicada. Antes da primeira vem a fundação, com a base visual. As telas de cada funcionalidade são desenhadas no começo dela | No fim de cada funcionalidade, algo novo funciona no app de verdade, e os riscos aparecem cedo. A base visual feita antes mantém o objetivo da D-29 |
| D-75 | **Arquitetura hexagonal, com as regras de negócio separadas.** As regras ficam num domínio sem Nest, banco, e-mail nem hora do sistema. O que vem de fora entra por portas e adaptadores (documento 14, seção 5.13) | As regras são o centro do app. Separadas, elas são testadas em milissegundos, sem banco, e a troca de um serviço grátis não toca nelas |
| D-76 | A partida tem **jeito de jogar** quando pede posição: rodízio completo, levantador definido ou posições definidas. Vale no vôlei de quadra e na areia 5x5 ou 6x6. Areia 2x2 ou 4x4 e futevôlei ficam sem isso no MVP | Os grupos combinam como jogam. No rodízio completo a posição não importa; nos outros, o organizador precisa saber quem levanta e quem joga em cada função. Na areia, muita gente joga como na quadra (RN-107 e RN-113) |
| D-77 | A posição é **informação** para o organizador decidir e aparece para quem está logado. Ela não reserva vaga e não muda o mínimo nem a lista de espera | Reservar vaga por posição mudaria a fila, o mínimo e as ofertas. No MVP, o admin continua decidindo quem entra (RN-110 e RN-111) |
| D-78 | Quem joga em mais de uma posição marca várias, ou "jogo em qualquer". O fixo e o organizador que joga também informam a posição | Obrigar uma posição só esconde quem também levanta, que costuma ser o que o grupo mais precisa (RN-108 e RN-109) |
| D-79 | Mudar o jeito de jogar gera só um aviso. Quem passou a precisar de posição informa depois, sem perder a vaga | A pessoa continua no mesmo jogo. O que falta é completar a informação (RN-112) |
| D-80 | Jeito de jogar e posições **entram no MVP** | Sem isso, o avulso entra sem saber como o grupo joga, e o organizador não vê se falta levantador |
| D-81 | A partida tem **formato**, e as vagas vêm preenchidas por ele. Quadra: 6x6 ou 4x4. Areia: 2x2, 4x4, 5x5 ou 6x6. Futevôlei: 2x2 ou 4x4 | O total de vagas sozinho não diz se o jogo é 2x2 ou 6x6. Na areia, muita gente joga 5x5 ou 6x6, como na quadra (RN-115) |
| D-82 | As **regras combinadas** entram no MVP, visíveis para todos: bloqueio conta toque, usa líbero e um texto livre. Vêm com padrão e são obrigatórias quando aparecem | Os grupos combinam regras diferentes, como bloqueio que conta toque. O avulso precisa ver isso antes de pedir, e as orientações só aparecem para quem já confirmou (RN-116) |
| D-83 | Na criação, o mínimo vem sugerido: 4 no 2x2, e o total de vagas menos 2 nos outros formatos | O mínimo em branco atrasa a criação. No 2x2, o jogo precisa dos 4 (RN-117) |
| D-84 | Mudar formato ou regras combinadas gera só um aviso. Mudar o formato não altera o total de vagas sozinho | A pessoa continua no mesmo jogo. O total de vagas pode ter sido ajustado de propósito (RN-118) |
| D-85 | O site é feito em **Angular, sem Ionic**. Cabeçalho, abas e os outros componentes de tela são do próprio projeto, em cima da base visual (D-70). Muda a tecnologia do site prevista na D-71; o resto da D-71 continua | Escolha do dono do produto em 19/12/2026, durante a fundação. O Capacitor, se um dia for preciso, não depende do Ionic |
| D-86 | O repositório no GitHub **continua público**, inclusive com as cópias do banco guardadas como artefatos do GitHub Actions | Qualquer conta do GitHub pode baixar as cópias, mas elas são criptografadas, e só o criador tem a chave. No plano grátis, um repositório privado perde a proteção da `main`. Decidido em 19/12/2026 |
| D-87 | **Existe um usuário root: o dono do produto** (RN-119). O e-mail dele fica na variável `EMAILS_ROOT` do Render, nunca no repositório nem no banco. O primeiro poder dele é o painel de números (D-120) | Escolha do dono do produto em 19/12/2026. Fora do banco, ninguém vira root por uma falha do app, e tirar o e-mail do Render tira o poder na hora |
| D-88 | **[ESCOLHA DO CLAUDE]** O Google só entra direto numa conta criada por e-mail quando ele **garante aquele endereço**: Gmail ou conta de empresa (Workspace). Nos outros casos, a pessoa confirma com o código por e-mail | O Google avisa que, fora desses casos, o dono do endereço pode ter mudado. Sem isso, alguém poderia entrar na conta de outra pessoa, inclusive na do root |
| D-89 | **[ESCOLHA DO CLAUDE]** **Termos e política provisórios**, com a versão `teste-2026-12`, até os textos finais (P-07) | O cadastro exige o aceite (RN-07), e os textos finais só saem na funcionalidade 14. Quando saírem, todos aceitam de novo |
| D-90 | O cadastro também pede a **altura**, opcional e editável no perfil. Por enquanto só a própria pessoa vê | Pedido do dono do produto em 19/12/2026. Opcional, para ninguém desistir da conta por causa dela, e porque a LGPD pede só o necessário (RN-120) |
| D-91 | **[ESCOLHA DO CLAUDE]** **Limites nos campos da partida** e no máximo 20 partidas por pessoa em 24 horas (RN-121) | Pega erro de digitação, como o ano 2062, e impede que alguém encha o banco grátis de partidas falsas |
| D-92 | **[ESCOLHA DO CLAUDE]** **Os admins também veem as orientações**, mesmo quando não jogam. Muda a regra anterior, que dizia só os confirmados | Quem escreveu precisa conferir o que escreveu |
| D-93 | **[ESCOLHA DO CLAUDE]** **O endereço é opcional** quando a pessoa informa o nome da quadra. O link "Abrir no mapa" procura pelo endereço, ou pelo nome da quadra em Chapecó | Quem é do grupo conhece a quadra pelo nome, e parar para procurar o endereço atrasa a criação |
| D-94 | **[ESCOLHA DO CLAUDE]** **As páginas das partidas pedem para não aparecer no Google** | A partida privada só chega em quem recebe o link (RN-12) |
| D-95 | **[ESCOLHA DO CLAUDE]** **A partida pela metade fica guardada no aparelho por 24 horas.** Ela some quando a pessoa sai da conta ou quando outra pessoa entra no mesmo aparelho. Se o horário do jogo ou um prazo venceu nesse tempo, o app abre no passo dele, com a mensagem | Quem cria costuma sair no meio para ver a data no grupo. Mas as orientações podem ter o Pix ou o telefone de quem escreveu, e o próximo a usar o celular não pode ver |
| D-96 | **[ESCOLHA DO CLAUDE]** **Os limites dos filtros de jogos:** manhã é antes das 12h, tarde é das 12h às 17h59 e noite é a partir das 18h, pelo horário em que o jogo começa. "Próximos 7 dias" vai de hoje até o mesmo dia da semana que vem | O jogo das 18h é o da noite para quem trabalha. No sábado, a pessoa quer ver também o sábado seguinte |
| D-97 | **[ESCOLHA DO CLAUDE]** **Partida de nível livre aparece em todo filtro de nível** | Ela aceita todos (RN-09) |
| D-98 | **[ESCOLHA DO CLAUDE]** **Os filtros ficam no endereço da página** | Abrir uma partida e voltar mantém os filtros, e dá para mandar a lista já filtrada no grupo |
| D-99 | **[ESCOLHA DO CLAUDE]** **Os avisos saem pelo relógio, em até 1 minuto** | O relógio já roda a cada minuto, tenta de novo quando falha e não perde aviso se o servidor reiniciar. Enviar na hora seria um segundo caminho para o mesmo trabalho |
| D-100 | **[ESCOLHA DO CLAUDE]** **No máximo 100 e-mails de aviso em 24 horas.** Acima disso, o e-mail tenta de novo a cada hora, até o jogo começar. A notificação sai sempre | O Brevo dá 300 por dia, e o login pode usar 200. Um dia cheio de avisos não pode impedir ninguém de entrar |
| D-101 | **[ESCOLHA DO CLAUDE]** **Até a funcionalidade 12, o histórico mostra só os jogos cumpridos**: os que terminaram com o mínimo de confirmados | Ninguém consegue marcar falta ainda. Mostrar "0 faltas" seria afirmar o que o app não sabe |
| D-102 | **[ESCOLHA DO CLAUDE]** **A mensagem do pedido tem até 200 letras, e cada pessoa faz até 20 pedidos em 24 horas, sendo até 3 na mesma partida** (RN-122) | É uma mensagem curta. Os cancelados contam porque cada pedido pode mandar um e-mail: sem isso, cancelar e pedir de novo gastava os e-mails do dia e incomodava quem organiza |
| D-103 | **[ESCOLHA DO CLAUDE]** **Quem organiza não pede na própria partida** | Quem criou sem marcar "vou jogar" entra pela edição, na funcionalidade 11 |
| D-104 | **[ESCOLHA DO CLAUDE]** **Sair da conta apaga a inscrição de notificação daquele aparelho** | O próximo a usar o celular não pode receber os avisos de outra pessoa |
| D-105 | **[ESCOLHA DO CLAUDE]** **Pelo nome, o organizador só encontra quem já esteve numa partida com ele, e quem pediu ou foi chamado nesta. Pelo telefone completo, encontra qualquer pessoa cadastrada** | Com a busca por nome aberta, qualquer conta nova poderia listar o nome de todo mundo. Quem tem o telefone já conhece a pessoa. Os nomes desta partida o organizador já viu, e sem eles não acharia quem recusou por engano |
| D-106 | **[ESCOLHA DO CLAUDE]** **A busca mostra o nome e o último jogo junto, nunca o telefone.** Cada pessoa procura até 30 telefones por hora | O último jogo separa duas pessoas com o mesmo nome. O limite impede descobrir nomes tentando telefones em sequência |
| D-107 | **[ESCOLHA DO CLAUDE]** **O convite vence sozinho pelo relógio**, no prazo para fechar, ou 2 horas antes do jogo se foi feito depois. Feito nas últimas 2 horas, vale até o jogo começar | RN-27. As últimas 2 horas não estavam na regra |
| D-108 | **[ESCOLHA DO CLAUDE]** **Só vira fixo quem está fora da partida.** Quem tem pedido esperando é aprovado no pedido, e quem está na lista de espera continua na ordem dela | Um convite não pode furar a fila de quem pediu antes |
| D-109 | **[ESCOLHA DO CLAUDE]** **O co-organizador pode sair da organização sozinho** | Ele é adicionado sem confirmar, e sem isso receberia avisos sem ter como parar |
| D-110 | **[ESCOLHA DO CLAUDE]** **Um admin que não joga pode se adicionar como fixo** | É o caminho para o admin entrar no jogo até a edição existir (funcionalidade 11) |
| D-111 | **[ESCOLHA DO CLAUDE]** **Cada partida tem até 5 co-organizadores** | Todos recebem os avisos de pedidos, e os e-mails de aviso são 100 por dia para o app inteiro (D-100) |
| D-112 | **[ESCOLHA DO CLAUDE]** **Cada pessoa pode ser chamada até 3 vezes para a mesma partida** | Cada convite manda um aviso, e cada convite cancelado manda outro. Chamar e cancelar sem parar encheria a pessoa de e-mails e gastaria os 100 do dia |
| D-113 | **[ESCOLHA DO CLAUDE]** **Duas partidas coladas não são no mesmo horário:** uma que termina às 20h e outra que começa às 20h podem ser jogadas pela mesma pessoa | A regra fala em horários que se sobrepõem. O tempo de deslocamento é decisão da pessoa |
| D-114 | **[ESCOLHA DO CLAUDE]** **Organizar sem jogar não ocupa o horário da pessoa** | A RN-35 fala de quem está confirmado. Um organizador pode ter dois jogos na mesma quadra |
| D-115 | **[ESCOLHA DO CLAUDE]** **O organizador pode convidar quem já joga em outra partida naquele horário, e o app não conta isso a ele.** A pessoa vê o bloqueio e só pode tocar em **Não vou** | Mostrar isso ao organizador revelaria onde a pessoa vai jogar |
| D-116 | **[ESCOLHA DO CLAUDE]** **O aviso da saída vai num envio só:** junto com o da vaga, quando o pedido é aprovado, ou sozinho, quando a própria pessoa confirma ou cria | Os e-mails de aviso são 100 por dia para o app inteiro (D-100) |
| D-117 | **[ESCOLHA DO CLAUDE]** **Para o organizador, o pedido de quem foi confirmado em outro jogo aparece só como cancelado** | O motivo diria onde a pessoa vai jogar |
| D-118 | **O menu de baixo fica sempre à vista**, também na página da partida, em Criar partida, nos pedidos, nos fixos e nos co-organizadores. Só fica de fora no login e nos textos legais. Criar partida tem o botão **Cancelar**, que joga fora a partida pela metade | Pedido do dono do produto: sem o menu, a pessoa ficava presa nessas telas, só com a seta de voltar |
| D-119 | **[ESCOLHA DO CLAUDE]** **As horas da partida e dos prazos saem de duas listas:** horas e minutos de 5 em 5 | O relógio do Android corta os próprios botões quando o celular está com a fonte grande, e o site não consegue mudar isso |
| D-120 | **O root vê um painel só com números**: cadastros, pessoas ativas, jogos agora, jogos criados, organizadores recorrentes e pedidos, com a semana comparada com a anterior. Nenhum nome, e-mail ou telefone (RN-119) | Pedido do dono do produto em 21/12/2026, para acompanhar o engajamento. Só números, para a política de privacidade continuar valendo |
| D-121 | **Quem é convidado recebe um aviso por notificação e e-mail** (RN-26). Antes, só ficava sabendo pelo link no grupo | Pedido do dono do produto em 23/12/2026. O convite segura a vaga até o prazo, e quem não via o link travava a vaga sem saber |
| D-122 | **Enquanto a fila não anda sozinha, o admin oferece a vaga ao primeiro dela, com um toque.** As vagas livres são primeiro da fila: um pedido aprovado ou um fixo novo só ocupa o que sobrar (RN-132) | Escolha do dono do produto em 23/12/2026. Reaproveita o convite e não deixa ninguém passar na frente. A funcionalidade 7 troca o toque pela oferta automática |
| D-123 | **[ESCOLHA DO CLAUDE]** **Quem não responde à oferta do admin até o prazo do convite sai da fila**, e pode pedir de novo. Se o admin cancela a oferta, a pessoa volta para o mesmo lugar. A oferta não conta nos 3 convites da RN-123 | O prazo do convite é longo, e a pessoa teve tempo. Com as ofertas curtas da funcionalidade 7, volta a valer a RN-40 |
| D-124 | **[ESCOLHA DO CLAUDE]** **O nome de quem saiu e de quem é o próximo vai só no e-mail.** A notificação diz "Um jogador desistiu" (RN-80) | A notificação aparece na tela bloqueada do celular |
| D-125 | **[ESCOLHA DO CLAUDE]** **A desistência tardia fica guardada à parte do lugar na partida** (RN-47) | Um pedido novo substitui o lugar, e o registro sumiria se a pessoa pedisse de novo |
| D-126 | **O primeiro nome de quem está logado aparece no cabeçalho**, com link para o perfil. Na partida, a pessoa se vê em destaque na lista, com "Você" | Pedido do dono do produto em 23/12/2026 |
| D-127 | **O sino fica no topo, ao lado do nome, e o nome das pessoas aparece nele** (RN-133). "Aceitou o convite" aparece só ali, sem e-mail | Pedido do dono do produto em 23/12/2026. O menu de baixo já tem as três abas. Quem vê o sino já está dentro do app, ao contrário da tela bloqueada (D-124). O limite é de 100 e-mails de aviso por dia (D-100) |
| D-128 | **Quem tem o convite cancelado não recebe nada**, nem no sino (RN-83) | Escolha do dono do produto em 23/12/2026 |

## 2. Login

**Decidido (D-13): login com Google + telefone obrigatório no perfil.** Custo zero.

| Opção | Custo | Prós | Contras |
|---|---|---|---|
| **Google** | Grátis | Um toque. Quase todo Android já tem conta logada | Quem usa iPhone pode não ter conta Google. Não garante o telefone |
| **Código por e-mail (6 dígitos)** | Grátis ou quase | Alternativa para quem não tem Google. Funciona no iPhone com o app na tela inicial | As pessoas abrem pouco o e-mail. Escolhido para o login por e-mail (D-30) |
| Link mágico por e-mail | Grátis ou quase | Alternativa para quem não tem Google | No iPhone, o link abre no Safari, e não no app da tela inicial. Descartado (D-30) |
| Código por SMS | Pago por SMS: cerca de US$ 0,04 no Brasil. O Google dá 10 SMS grátis por dia, mas exige cartão cadastrado e não permite travar o gasto | Confirma o telefone | Gasto contínuo e risco de robôs dispararem SMS para gerar cobrança. Fora do MVP (D-07 e D-36) |
| Código pelo WhatsApp | Pago por mensagem | Confirma o telefone | Descartado pela D-07 |

O telefone fica sem verificação no MVP.

### Quando reconsiderar o SMS

O app mede quantas pessoas **começam o login por e-mail e desistem** antes de digitar o código. Se forem muitas, o SMS entra como terceira opção, primeiro dentro da cota grátis do Google (D-36). Valores pesquisados em 01/12/2026, ainda a confirmar na página de preços do Google Cloud.

## 3. Avisos — canais gratuitos no MVP

| Aviso | Canal no MVP |
|---|---|
| Convite para o fixo confirmar | Notificação push do site + e-mail, com o prazo para responder (RN-26). Além disso, o admin compartilha o link da partida no grupo, com a **mensagem pronta** gerada pelo app. O fixo confirma ao abrir o link |
| Pedido aprovado ou recusado | Notificação push do site + e-mail. Na recusa, vai a mensagem padrão ou o motivo escolhido pelo admin, com sugestões de outros jogos (RN-69) |
| Oferta de vaga da lista de espera | Notificação push do site + e-mail |
| Vaga aberta com a lista de espera vazia (para o admin) | Notificação push do site + e-mail, com a mensagem pronta para repassar no grupo (RN-75) |
| Partida confirmada, alterada ou cancelada | Notificação push do site + e-mail. O app gera uma mensagem pronta para o admin repassar no grupo. No cancelamento, vai o motivo, se o admin escrever (RN-90). Mudar o jeito de jogar entra aqui: só um aviso (RN-112) |
| Pedido para confirmar de novo depois de uma mudança | Notificação push do site + e-mail |
| Saída automática de outras partidas (confirmado em outra no mesmo horário) | Notificação push do site + e-mail |
| Falta marcada | Notificação push do site + e-mail |
| Falta retirada | Notificação push do site + e-mail (RN-100) |
| "O jogo aconteceu?" (para os admins) | Notificação push do site + e-mail, no fim do jogo (RN-97) |
| Desistência (para os admins) | Notificação push do site + e-mail, com o nome de quem recebeu a oferta da vaga (RN-80) |
| Nova organização (para quem assumiu) | Notificação push do site + e-mail (RN-81) |
| Remoção (para quem foi removido) | Notificação push do site + e-mail, com sugestões de outros jogos (RN-84) |
| Convite cancelado (para o fixo) | Nenhum aviso (RN-83 e D-128) |
| Novo pedido para aprovar (para o admin) | Notificação push do site + e-mail, com os pedidos agrupados (RN-63) |
| Lembrete de pedidos esperando resposta (para o admin) | Notificação push do site + e-mail (RN-70) |
| Prazo vencido sem o mínimo (para os admins) | Notificação push do site + e-mail, com as três opções (RN-16) |
| Lembrete de decisão pendente (para os admins) | Notificação push do site + e-mail (RN-95) |
| Prazo prorrogado (para os confirmados) | Notificação push do site + e-mail. O app gera uma mensagem pronta para o admin repassar no grupo (RN-93) |
| Lembrete para informar o local (para o admin) | Notificação push do site + e-mail (RN-57) |
| Local informado pela primeira vez | Notificação push do site + e-mail. O app gera uma mensagem pronta para o admin repassar no grupo (RN-58) |

Só as **ofertas da lista de espera** (RN-44), os **lembretes de pedidos parados** (RN-70) os **lembretes de decisão pendente** (RN-95) e a pergunta **"O jogo aconteceu?"** (RN-97) esperam o fim da madrugada. Os outros avisos chegam a qualquer hora.

### Riscos de engajamento

- **iPhone:** a notificação push do site só funciona se a pessoa **adicionar o site à tela inicial** (iOS 16.4+). O app precisa incentivar isso logo depois do primeiro pedido de participação: "Adicione à tela inicial para ser avisado quando abrir vaga".
- **Lista de espera:** se o aviso não chega, a pessoa perde o tempo para aceitar e a vaga passa para o próximo. Isso deve ser **medido**: quantas ofertas expiram sem resposta (RN-77). É esse número que vai mostrar se vale pagar pelo WhatsApp.

### Quando reconsiderar o WhatsApp pago

Reavaliar a API oficial do WhatsApp quando **as duas condições** forem verdadeiras:

1. **Engajamento:** existe uso recorrente. Por exemplo, organizadores criando partidas toda semana.
2. **Problema medido:** muitas ofertas da lista de espera expiram, ou convites ficam sem confirmação, por falta de aviso.

Junto com isso, definir como o gasto se paga. Ideias, todas **a validar**:

| Ideia | Como funciona |
|---|---|
| Organizador premium | Avisos automáticos pelo WhatsApp para os jogadores da partida, por uma assinatura mensal baixa |
| Destaque de partida | Pagar para a partida aparecer no topo da lista |
| Parceria com quadras | Arenas pagam para divulgar horários livres ou aparecer como local sugerido |
| Taxa por vaga preenchida | Valor pequeno cobrado do organizador quando um avulso fecha o time dele |

## 4. Pendências — discutir depois

> Não bloqueiam o início do projeto, mas precisam ser discutidas mais adiante.

| # | Pendência | Impacto |
|---|---|---|
| P-01 | O que fazer com faltas e desistências tardias (reputação, prioridade, bloqueio) | RN-51 |
| P-02 | Como será definido o nível do jogador no futuro | RN-08 |
| P-03 | Modelo de receita, se e quando surgir um custo (seção 3) | D-07 |
| P-04 | Nome do produto. **Resolvida em 01/12/2026: Voleka (D-69)** | Marca |
| P-05 | Permitir menores de 18 anos. Exige análise jurídica (LGPD e ECA Digital, Lei 15.211/2025, em vigor desde 17/03/2026) e mudanças no produto | D-15 |
| P-06 | Confirmar com um advogado se pedir a data de nascimento basta para manter o app só para adultos | RN-05 |
| P-07 | Escrever os termos de uso e a política de privacidade antes do lançamento | RN-07 |
| P-08 | Conversar com organizadores de outros grupos antes de programar: como eles organizam os jogos e se o "+1" (levar um amigo) é comum. Roteiro pronto: [documento 13](13-roteiro-conversa-organizadores.md). **Adiada em 01/12/2026:** o projeto segue com o que o dono do produto conhece. As conversas podem acontecer depois, por exemplo durante o teste com os primeiros grupos | RN-67 |
| P-09 | **Perguntas públicas na partida.** Hoje o avulso não tem como tirar uma dúvida antes de entrar: ele não está no grupo do WhatsApp, o telefone dos admins fica escondido (RN-64) e as orientações só aparecem para os confirmados. A mensagem do pedido (RN-66) não resolve, porque o pedido aprovado com vaga já confirma a pessoa (RN-30), antes de ela ter a resposta. **Ideia:** a pessoa logada escreve uma pergunta curta; um admin responde uma vez; a pergunta e a resposta ficam visíveis para todos que abrem a partida, e a mesma resposta serve para o próximo avulso. O admin pode ocultar uma pergunta. Não é um chat, e o telefone de ninguém aparece (D-34). O aviso ao admin vai pelos canais gratuitos, sem custo (D-08). **Cuidados:** é mais uma tarefa para o admin; pergunta sem resposta pesa na lista de jogos; e a resposta é pública, então não deve trazer o que é só para os confirmados, como endereço exato ou forma de pagamento. **Antes de decidir:** ouvir o que os avulsos perguntam (pergunta 11 do [documento 13](13-roteiro-conversa-organizadores.md)). Se forem sempre as mesmas dúvidas, campos novos na criação da partida resolvem sem depender do admin. O jeito de jogar (RN-107), o formato (RN-115) e as regras combinadas (RN-116) já são desses campos: aparecem para todos antes do pedido | RN-64, RN-66, RN-107, RN-115 e RN-116 |
| P-10 | **Posições na areia 2x2 ou 4x4 e no futevôlei**, e se um dia a posição deve reservar vaga. A areia 5x5 ou 6x6 já pede posição (RN-113) | RN-110 e RN-113 |
| P-11 | **Quem mais vê a altura** (RN-120). Pode ajudar o organizador a montar os times, junto com a posição. Decidir na funcionalidade 4 (pedir para participar), porque o aviso do que os organizadores veem precisa citar a altura (RN-04) | RN-120 |
