# Requisitos Técnicos

> Última atualização: 21/12/2026
>
> Este documento diz **como** o Voleka será construído. **O que** ele faz está nos documentos 01 a 12. As decisões citadas (D-xx) estão no [documento 03](03-decisoes-e-pendencias.md), e as regras (RN-xx) no [documento 02](02-regras-de-negocio.md).
>
> Legenda: **[DECIDIDO]** escolhido com o dono do produto · **[ESCOLHA DO CLAUDE]** decisão menor, proposta pelo Claude, que o dono do produto pode mudar · **[QUEM CONSTRÓI]** fica a critério de quem programa

## 1. Para que serve

Construir o MVP descrito nos documentos 01 a 12 **sem custo** (D-07), de um jeito que o criador consiga manter sozinho.

Quatro coisas tornam o Voleka difícil do ponto de vista técnico:

1. **Prazos com hora marcada.** Ofertas da lista de espera que vencem e param de contar de madrugada, prazos para fechar, lembretes e o "O jogo aconteceu?". Tudo isso precisa acontecer mesmo quando ninguém está usando o app.
2. **Avisos sem custo.** Notificação do site e e-mail, sem WhatsApp e sem SMS (D-08 e D-36).
3. **Ações ao mesmo tempo.** "Vale a primeira resposta" (RN-71 e RN-96), a reta final (RN-45), o limite de vagas (RN-15) e uma partida confirmada por horário (RN-35 a RN-37).
4. **LGPD.** Dados visíveis só para quem as regras permitem, e exclusão da conta com o histórico mantido sem nome (RN-07 e RN-106).

## 2. Objetivos, o que fica de fora e o que seria um fracasso

### 2.1 Objetivos

- Todos os fluxos do MVP (documentos 04 a 12) funcionando no celular, a partir de um link do WhatsApp, sem instalar nada (D-01).
- Prazos e avisos com atraso máximo de cerca de 1 minuto, com ou sem gente usando o app.
- Custo zero até o teste com os primeiros grupos. Depois, só o domínio (D-73).
- Código que o criador entende e conserta sozinho: TypeScript, Angular, NestJS e Postgres.
- Trocar de hospedagem sem reescrever o app.

### 2.2 Fora desta versão

- Apps nas lojas (D-71), API do WhatsApp (D-08), SMS (D-36), pagamento (D-03), recorrência (RN-11) e outras cidades. O modelo de dados já guarda a cidade e permite agrupar partidas numa série no futuro.
- Ambiente de testes na nuvem (seção 5.12).
- Painel de métricas completo. O root tem só o painel de números (D-120), e as outras medições são lidas por consultas (seção 5.10).

### 2.3 O que seria um fracasso, mesmo com tudo funcionando

- **Um gasto aparecer sem aviso.** Nenhum serviço com cartão cadastrado que não permita travar o gasto.
- **Um prazo vencer em silêncio.** O relógio (seção 5.5) parar e ninguém ficar sabendo.
- **Um dado aparecer para quem não pode ver.** Telefone, nomes sem login ou histórico fora das regras RN-04, RN-06 e RN-52.
- **Duas pessoas com a mesma vaga**, ou alguém confirmado em dois jogos no mesmo horário.
- **O código de login não chegar** e a pessoa ficar sem saída.

## 3. Restrições

- **Custo zero** (D-07), com uma exceção aprovada: o domínio, comprado antes do teste com os primeiros grupos (D-73).
- **Sem cartão** em serviço que não permita travar o gasto. É o mesmo motivo que deixou o SMS de fora (D-36).
- **Abrir na hora pelo link**, sem instalar nada (D-01).
- **iPhone:**
  - a notificação do site só funciona com o site adicionado à tela inicial (iOS 16.4 ou mais novo);
  - o app da tela inicial não compartilha o login nem os dados com o Safari (D-30).
- **Fuso horário:** America/Sao_Paulo. O Brasil não tem horário de verão desde 2019, mas as contas não devem depender disso.
- **Idioma:** só português do Brasil.
- **Limites dos planos grátis**, verificados em 02/12/2026:

| Serviço | Uso no Voleka | Limites que importam |
|---|---|---|
| [Render](https://render.com/docs/free) | API Nest | Dorme depois de 15 minutos sem acesso e leva cerca de 1 minuto para acordar. 750 horas por mês por conta, o que dá para **um** serviço acordado o mês todo. Pode reiniciar a qualquer momento. O disco é apagado a cada reinício |
| [Supabase](https://supabase.com/pricing) | Banco Postgres | 500 MB de banco e 2 projetos. **Sem backup.** O projeto é [pausado depois de uma semana sem atividade](https://supabase.com/docs/guides/platform/free-project-pausing) |
| [Brevo](https://help.brevo.com/hc/en-us/articles/208580669) | E-mail | 300 e-mails por dia, sem acumular de um dia para o outro |
| Cloudflare Pages | Site | Hospedagem de site estático, grátis |
| GitHub | Código, testes e backup | Repositório e GitHub Actions grátis, dentro da cota mensal |

## 4. Caminhos considerados

### 4.1 Site ou app de loja [DECIDIDO, D-71]

| | Site (PWA) | App de loja |
|---|---|---|
| Quem chega pelo link do WhatsApp | Abre e já faz o pedido | Precisa instalar antes, e muitos desistem |
| Notificação no Android | Funciona no Chrome sem instalar | Funciona |
| Notificação no iPhone | Só com o site na tela inicial | Funciona sempre |
| Custo | Zero | Google Play: US$ 25, pago uma vez. Apple: US$ 99 por ano |

**Escolhido:** site primeiro, feito em Angular, sem Ionic (D-85), e que pode virar app com o Capacitor, usando o mesmo código. As versões de loja só saem quando houver uso recorrente e as medições mostrarem que os avisos não chegam (seção 5.10).

### 4.2 Onde fica o servidor [DECIDIDO, D-72]

| Caminho | Como funciona | Por que sim ou não |
|---|---|---|
| **A. Nest + Postgres (escolhido)** | API Nest no Render e Postgres no Supabase, usado só como banco. O banco chama a API a cada minuto para processar os prazos | As regras ficam num lugar só e são fáceis de testar. É TypeScript no site e no servidor, com ferramentas que o criador conhece, e dá para trocar de hospedagem |
| B. Supabase fazendo tudo | Login, banco, relógio e funções do próprio Supabase, sem Nest | As regras ficariam espalhadas em funções SQL e funções do Supabase. Mais difíceis de testar, mais coisa nova para aprender e o app preso ao serviço |
| Neon como banco | Postgres que desliga quando fica parado | Com a verificação a cada minuto, ele nunca desliga, e as [100 horas grátis por mês](https://neon.com/docs/introduction/plans) acabam no meio do mês |
| Laravel | Mesmo desenho do A, em PHP | Funcionaria, mas seriam duas linguagens (PHP no servidor e TypeScript no site) |
| Servidor grátis da Oracle | Tudo numa máquina sempre ligada | Exige cartão e manutenção do servidor, e a máquina pode ser recolhida se ficar ociosa |

## 5. Como fica

### 5.1 Visão geral

```
Celular
  Site Angular (PWA) ................. Cloudflare Pages (grátis)
        │  HTTPS, com o token de sessão no cabeçalho
        ▼
  API NestJS ......................... Render, plano grátis, Virginia (EUA)
        │                ▲
        │                │  a cada minuto: o banco chama POST /interno/relogio
        ▼                │
  Postgres ........................... Supabase, plano grátis, us-east-1 (EUA)
        (pg_cron + pg_net)

  A API também fala com:
    Brevo ............ e-mails
    Web Push ......... notificações (serviços de push do Google, da Apple e da Mozilla)
    healthchecks.io .. avisa o criador por e-mail se o relógio parar

  GitHub Actions ..... testes a cada envio de código e cópia diária do banco
```

### 5.2 Site

- **[DECIDIDO]** Angular, sem Ionic, como PWA: manifest e service worker do Angular (D-85). Os componentes de tela são do próprio projeto, em cima da base visual. Nada que impeça o Capacitor depois (D-71).
- **[ESCOLHA DO CLAUDE]** Hospedado no Cloudflare Pages. O endereço é voleka.pages.dev até a compra do domínio (D-73).
- A página da partida e a lista de jogos abrem sem login (RN-02). Sem login, aparece só a quantidade de confirmados (RN-06). O formato, o jeito de jogar e as regras combinadas aparecem para todos (RN-107, RN-115 e RN-116). A posição de cada confirmado segue a mesma regra do nome: só para quem está logado (RN-111).
- Quando o login é pedido no meio de uma ação, o site guarda a ação antes de sair para o login e a continua sozinho depois (RN-02 e D-31). Isso precisa funcionar também quando o login com Google volta para a página.
- Depois do primeiro pedido de participação, quem usa iPhone recebe o convite "Adicione à tela inicial para ser avisado quando abrir vaga" (documento 03, seção 3).
- As mensagens prontas para o grupo abrem o compartilhamento do WhatsApp com o texto já preenchido, por um link comum do WhatsApp, sem a API paga (D-08).
- **[ESCOLHA DO CLAUDE]** A prévia do link no WhatsApp (imagem e título) é a mesma para todas as partidas no MVP: logo do Voleka e "Partida de vôlei em Chapecó". Os detalhes vão no texto da mensagem pronta. Uma prévia diferente para cada partida pode vir depois, com uma função grátis do Cloudflare.
- Este documento não define o visual. A base visual vem na fundação, e as telas de cada funcionalidade são desenhadas no começo dela (seção 5.14).

### 5.3 Servidor (API)

- **[DECIDIDO]** NestJS em TypeScript.
- **[ESCOLHA DO CLAUDE]** Roda num contêiner Docker, para poder trocar de hospedagem sem mudar o código.
- **[ESCOLHA DO CLAUDE]** Render e Supabase ficam na mesma região, no leste dos EUA. O Render não tem servidor no Brasil, e com o banco em São Paulo cada consulta levaria cerca de 0,1 segundo a mais. Para quem está em Chapecó, a API nos EUA é rápida o bastante.
- Nada é guardado no disco do servidor, que é apagado a cada reinício. Tudo fica no banco.
- **Só um serviço no Render.** As 750 horas grátis dão para um serviço acordado o mês todo. Um segundo serviço faria as horas acabarem.
- A API é a **única** peça que fala com o banco. O site nunca acessa o banco direto.

### 5.4 Banco de dados

- **[DECIDIDO]** Postgres no Supabase, usado só como banco: sem o login do Supabase e sem o acesso direto do site ao banco.
- **[ESCOLHA DO CLAUDE]** A Data API do Supabase fica **desligada**, ou as tabelas ficam fora do schema que ela expõe. Senão, alguém com a chave pública do projeto poderia ler as tabelas. Como segunda proteção, toda tabela tem a segurança por linha (RLS) ligada e sem nenhuma permissão: só a API, que é dona das tabelas, lê os dados.
- **Conexão pelo pooler do Supabase (Supavisor), no modo sessão.** No plano grátis, a conexão direta é só por IPv6, e o Render e o GitHub Actions podem não ter IPv6. O modo sessão mantém as transações e as travas funcionando como num Postgres comum.
- Mudanças no banco por migrações versionadas no repositório.
- Datas e horas em `timestamptz`, em UTC. As regras de calendário, como a madrugada das 23h às 7h, são calculadas no horário de Chapecó.
- O modelo guarda a cidade (fixa em Chapecó no MVP) e permite agrupar partidas numa série no futuro (RN-11).
- Os dados pessoais (nome, e-mail, telefone, data de nascimento e altura) ficam separados das participações, para a exclusão da conta apagar só eles (seção 5.9).
- O app guarda quem tomou cada decisão e quando, para mostrar ao outro admin "quem decidiu e quando" (RN-71 e RN-96).

### 5.5 Relógio: prazos e tarefas agendadas

É a peça mais importante do servidor. Ela substitui um servidor sempre ligado.

**Como funciona:**

1. Quando algo ganha um prazo, a API grava uma **tarefa agendada** com o horário certo, já aplicando as regras de madrugada.
2. A cada minuto, o banco (pg_cron com pg_net) chama `POST /interno/relogio` na API, com um segredo que só os dois conhecem.
3. A API pega as tarefas vencidas, trava cada uma para ninguém pegar a mesma (`FOR UPDATE SKIP LOCKED`), executa cada tarefa na sua própria transação e marca como feita.
4. A cada execução, a API avisa o healthchecks.io. Se passar 5 minutos sem aviso, o criador recebe um e-mail.

**Regras para as tarefas:**

- **Conferir antes de agir.** Toda tarefa olha o estado atual antes de fazer algo. Exemplo: se a oferta já foi aceita, a tarefa de vencimento não faz nada.
- **Poder rodar duas vezes sem estrago.** Se o servidor reiniciar no meio, a tarefa roda de novo.
- **O prazo vale mesmo antes da tarefa rodar.** Aceitar uma oferta vencida é recusado na hora, mesmo que a tarefa de vencimento ainda não tenha rodado. O relógio só executa as consequências.
- **Prazo mudou, tarefa muda.** Edição da partida, prorrogação e cancelamento cancelam ou reagendam as tarefas da partida.
- **Recuperar o atraso.** Se o relógio ficar parado, ao voltar ele processa tudo o que venceu, na ordem.
- **Tentar de novo.** Se uma tarefa falhar, ela tenta de novo depois de 1 minuto, 5 minutos, 30 minutos, 2 horas e 6 horas. Um serviço de e-mail fora do ar por algumas horas não perde nenhum aviso.
- **Relógio simulado nos testes.** O código pega a hora de um serviço que os testes podem controlar, para testar a madrugada e a reta final sem esperar.

**Tarefas que existem no MVP:**

| Tarefa | Regras |
|---|---|
| Vencimento da oferta de vaga (2 horas com pausa de madrugada ou 10 minutos) | RN-39 e RN-40 |
| Envio da oferta guardada durante a madrugada | RN-44 |
| Prazo para fechar: partida Aguardando decisão e convites expirados | RN-16 e RN-27 |
| Fim do prazo para confirmar de novo depois de uma mudança | RN-20 |
| Início do jogo: pedidos sem resposta cancelados e partida Encerrada | RN-17 e RN-31 |
| Fim do jogo: "O jogo aconteceu?", com envio às 7h se cair de madrugada | RN-97 |
| Fim das 48 horas: resultado padrão e fim da marcação de faltas | RN-49 e RN-98 |
| Lembrete de pedidos parados | RN-70 |
| Lembrete de decisão pendente | RN-95 |
| Lembretes de local a definir | RN-57 |
| Aviso agrupado de novos pedidos (janela de 15 minutos) | RN-63 |

A reta final (RN-45) não é uma tarefa. Ela é decidida no momento em que a vaga abre, inclusive quando abre porque uma oferta venceu: se faltam menos de 30 minutos, a vaga vai para toda a lista.

O mesmo relógio mantém o Render acordado (sem a espera de 1 minuto para quem abre o app) e o Supabase ativo (sem a pausa de uma semana).

### 5.6 Avisos

- **[DECIDIDO]** Todo aviso vai por notificação do site e por e-mail, como está no documento 03, seção 3. Só as ofertas da lista de espera, os lembretes de pedidos parados, os lembretes de decisão pendente e o "O jogo aconteceu?" esperam o fim da madrugada.
- **[ESCOLHA DO CLAUDE]** **Caixa de saída no banco.** O aviso é gravado na mesma transação da mudança que o gerou e enviado logo depois. Se o envio falhar, o relógio tenta de novo. Assim, ninguém é avisado de algo que não foi salvo, e nenhum aviso se perde num reinício do servidor.
- **Notificação do site:** padrão Web Push, com chaves VAPID, sem serviço pago. Cada aparelho da pessoa tem a sua inscrição. Inscrições que o navegador diz que não valem mais são apagadas.
- **E-mail:** pelo Brevo, com até 300 por dia.
  - **[ESCOLHA DO CLAUDE]** O envio é **só por HTTP**, pela API do Brevo. O Render grátis bloqueia as portas de SMTP (25, 465 e 587).
  - **[ESCOLHA DO CLAUDE]** O app conta os e-mails do dia. Perto do limite, a prioridade é: código de login, oferta de vaga e depois o resto. O criador recebe um alerta ao passar de 80% da cota.
  - O código de login é enviado na hora, sem esperar o relógio.
  - Antes do domínio, o e-mail sai com um remetente verificado no Brevo. Depois da D-73, sai de @voleka.com.br, com o domínio autenticado (SPF, DKIM e DMARC).
- Cada aviso leva direto à página da partida ou a Minhas partidas.

### 5.7 Login e sessão

- **[DECIDIDO]** Login com Google ou com código de 6 dígitos por e-mail (D-13 e D-30), feito no próprio Nest.
- **Google:** botão "Fazer login com o Google" (Google Identity Services). A API confere o token do Google. Grátis.
- **Código por e-mail** **[ESCOLHA DO CLAUDE]**:
  - vale por 10 minutos e aceita até 5 tentativas;
  - é guardado só em forma de hash;
  - tem limite de pedidos, para ninguém usar o app para disparar e-mails e esgotar a cota: 1 por minuto, 5 por hora e 10 em 24 horas para o mesmo e-mail, 30 por hora e 60 em 24 horas para o mesmo endereço IP e 200 em 24 horas no total. O limite por IP é alto porque as operadoras de celular põem muita gente no mesmo endereço;
  - depois de 24 horas, o e-mail e os hashes são apagados. Ficam só as datas, para medir quem pede o código e não entra (D-36).
- **Sessão** **[ESCOLHA DO CLAUDE]**:
  - um token aleatório, guardado em hash no banco, enviado no cabeçalho de cada chamada, e não em cookie. Antes do domínio, o site e a API ficam em endereços diferentes, e o Safari bloqueia cookies entre eles;
  - dura 90 dias e renova a cada uso, porque muita gente usa o app de vez em quando;
  - pode ser cancelada: na saída, na exclusão da conta ou se algo der errado.
- O app da tela inicial do iPhone tem o próprio armazenamento, então a pessoa faz login de novo ali. É esperado (D-30).
- **Cadastro:** nome, telefone, data de nascimento e altura opcional (RN-03, RN-05 e RN-120), mais o aceite dos termos e da política de privacidade, com a versão e a data guardadas (RN-07).

### 5.8 Ações ao mesmo tempo

- **[ESCOLHA DO CLAUDE]** Toda mudança numa partida acontece numa transação que trava a linha da partida (`SELECT ... FOR NO KEY UPDATE`). Assim, as ações na mesma partida acontecem uma de cada vez. Com o volume de Chapecó, isso não deixa nada lento, e cobre:
  - o limite de vagas (RN-15 e RN-85);
  - a primeira resposta vale (RN-71 e RN-96);
  - a vaga da reta final fica com quem aceitar primeiro (RN-45);
  - o "aprovar todos" (RN-62);
  - as ofertas em paralelo (RN-41).
- **Uma partida confirmada por horário (RN-35 a RN-37):** a ação também trava a linha da pessoa, sempre nesta ordem: primeiro a pessoa, depois a partida, para evitar travamento entre duas ações. Criar uma partida também trava a linha da pessoa, para dois envios ao mesmo tempo não repetirem a partida nem passarem do limite (RN-121). **[QUEM CONSTRÓI]** pode reforçar a regra com uma restrição no banco.
- A tela que perdeu a corrida mostra quem decidiu e quando (RN-71 e RN-96).

### 5.9 Privacidade e LGPD

- **As regras de visibilidade ficam na API**, nunca só escondidas na tela:
  - telefone só para os admins das partidas em que a pessoa está ou pediu para entrar (RN-04);
  - telefone dos admins nunca aparece para os jogadores (RN-64);
  - nomes dos confirmados só para quem está logado (RN-06);
  - posição de cada confirmado só para quem está logado (RN-111);
  - histórico só para a própria pessoa e para os admins das partidas em que ela pede para entrar (RN-52);
  - orientações só para os confirmados e os admins (D-92).
- **Exclusão da conta (RN-07 e RN-106):** o app apaga nome, e-mail, telefone, data de nascimento, altura, inscrições de notificação e sessões. As participações em partidas passadas continuam, sem o nome.
- **Cópias do banco:** têm dados pessoais. Ficam criptografadas e são guardadas por 30 dias, então os dados de quem excluiu a conta somem das cópias em até 30 dias.
- **Dados fora do Brasil:** a API e o banco ficam nos EUA, e os e-mails passam pelo Brevo. A política de privacidade (P-07) precisa dizer isso. Vale levar a pergunta ao advogado junto com a P-06.
- **Sem serviço de análise de terceiros.** As medições ficam no banco do app (seção 5.10).
- **Os registros do servidor não guardam** telefone, e-mail nem código de login.

### 5.10 Medições

**[ESCOLHA DO CLAUDE]** As medições ficam no banco e são lidas por consultas SQL. Os números de engajamento do dia a dia aparecem no painel do root (D-120).

| Medição | Para decidir |
|---|---|
| Resultado de cada oferta de vaga: aceita, recusada ou sem resposta (RN-77) | Se vale pagar pelo WhatsApp (documento 03, seção 3) |
| Quem começa o login por e-mail e não digita o código | Se o SMS entra como terceira opção (D-36) |
| Notificação ativada ou não, por sistema (iPhone ou Android) | Se vale publicar o app nas lojas (D-71) |
| Indicadores do documento 01, seção 9 | Se o produto está funcionando. Saem dos próprios dados das partidas |

### 5.11 Cópia do banco

- **[ESCOLHA DO CLAUDE]** Todo dia, o GitHub Actions faz uma cópia do banco (`pg_dump`), criptografa com uma chave que só o criador tem e guarda a cópia por 30 dias.
- **Antes do teste com os primeiros grupos**, restaurar uma cópia num banco local, para ter certeza de que ela funciona.

### 5.12 Código, testes e publicação

- **[ESCOLHA DO CLAUDE]** Um repositório só, este, com três partes (npm workspaces):
  - `apps/web`: site Angular;
  - `apps/api`: API Nest;
  - `packages/contratos`: os tipos das requisições e respostas da API, usados pelo site e pela API. As regras não ficam aqui, ficam no domínio da API (seção 5.13).
- **Testes automáticos em camadas** (seção 5.13). Os mais importantes cobrem as regras mais fáceis de errar:
  - lista de espera, ofertas e madrugada;
  - uma partida confirmada por horário;
  - prazos para fechar, desistir e confirmar de novo;
  - passagem da organização (RN-81);
  - visibilidade dos dados (seção 5.9).
- **No computador do criador:** Postgres e um capturador de e-mails (Mailpit) pelo Docker Compose, para testar sem enviar e-mail de verdade.
- **A cada envio de código:** o GitHub Actions roda os testes e confere se tudo compila.
- **Publicação:** o Render e o Cloudflare Pages publicam sozinhos quando o código entra na branch principal.
- **Ambientes:** só o computador do criador e a produção. Não há ambiente de testes na nuvem, porque um segundo serviço no Render esgotaria as horas grátis.
- **Senhas e chaves** ficam nas configurações das hospedagens, nunca no repositório.

### 5.13 Arquitetura do código [DECIDIDO, D-75]

**Arquitetura hexagonal, com as regras de negócio separadas.** As regras do documento 02 ficam num núcleo, o **domínio**, que não conhece Nest, banco, e-mail nem a hora do sistema. Tudo o que vem de fora entra por **portas** (interfaces) e é ligado por **adaptadores**.

```
apps/api/src/
  dominio/                 regras puras: sem Nest, sem banco, sem Date.now()
    partida/               Partida (raiz): vagas, situação, participantes, lista de espera e ofertas
    pessoa/                Pessoa e histórico
    tempo/                 madrugada, prazos e sobreposição de horários
    comum/                 erros de regra e eventos do domínio
  aplicacao/               casos de uso e portas
    portas/                interfaces: repositórios, Relogio, Transacao, Agenda, CaixaDeSaida,
                           LoginGoogle, EnvioDeEmail, EnvioDePush
    <funcionalidade>/      um caso de uso por ação: PedirParaParticipar, AprovarPedido, AceitarOferta...
  adaptadores/
    entrada/http/          controllers Nest, validação e autenticação
    entrada/relogio/       POST /interno/relogio
    saida/postgres/        repositórios, migrações e transação
    saida/email/  saida/push/  saida/google/  saida/relogio/
  modulos/                 módulos Nest, que só ligam cada porta ao seu adaptador
```

**Regras da arquitetura:**

- **A dependência sempre aponta para dentro:** adaptadores → aplicação → domínio. O domínio não importa nada de fora. A hora vem da porta `Relogio`. **[ESCOLHA DO CLAUDE]** Uma regra de lint barra as importações na direção errada, para a arquitetura não se perder com o tempo.
- **A Partida é a raiz do agregado.** Toda mudança em vagas, participantes, lista de espera e ofertas passa por ela. Isso combina com a trava por partida da seção 5.8.
- **Um caso de uso para cada ação** de uma pessoa ou do relógio. Ele abre a transação, carrega a partida com trava, chama o domínio, salva e confirma.
- **O domínio diz o que aconteceu, e a aplicação decide como avisar.** O domínio devolve eventos, como `VagaAberta` e `PessoaConfirmada`. A aplicação transforma esses eventos em avisos na caixa de saída (seção 5.6) e em tarefas agendadas (seção 5.5), na mesma transação.
- **O site não tem regra de negócio.** Ele mostra o que a API manda, por exemplo "aceite até 8h de amanhã". Quem decide é a API.
- **[ESCOLHA DO CLAUDE]** **Nomes do domínio em português**, iguais aos dos documentos: `Partida`, `Vaga`, `ListaDeEspera`, `Oferta`. Os termos técnicos (controller, módulo) seguem o costume do framework.
- **[ESCOLHA DO CLAUDE]** **Cada regra é rastreável.** O código e os testes citam a regra, por exemplo `RN-39`, para ir do documento ao código e de volta.
- **Site:** `apps/web/src/app/` com `nucleo/` (login, sessão, chamadas à API e notificações), `compartilhado/` (componentes da base visual) e `funcionalidades/<nome>/` (telas e serviços de cada funcionalidade).

**Testes em camadas:**

| Camada | Como é testada | O que cobre |
|---|---|---|
| Domínio | Testes unitários puros, com relógio falso e sem banco. Rodam em milissegundos | Quase todas as regras de negócio |
| Casos de uso | Com adaptadores em memória no lugar do banco, do e-mail e do push | Permissões, avisos e tarefas que cada ação gera |
| Adaptadores | Com um Postgres de verdade (Docker) | Consultas, travas e ações ao mesmo tempo |
| Ponta a ponta | Poucos testes, pela API | O caminho principal de cada funcionalidade |

**[ESCOLHA DO CLAUDE]** No domínio, o teste da regra é escrito antes do código (TDD).

### 5.14 Ordem de desenvolvimento [DECIDIDO, D-74]

- **Por funcionalidade.** Cada funcionalidade é construída inteira, com telas, API, domínio, banco, avisos e testes, e é publicada. No fim de cada uma, algo novo funciona no app de verdade.
- **Antes da primeira funcionalidade, a fundação:** repositório, testes automáticos, publicação, relógio e a **base visual** (cores da D-70, fontes, componentes e as três abas da RN-102).
- **[ESCOLHA DO CLAUDE]** **As telas de cada funcionalidade são desenhadas no começo dela**, em cima da base visual. Isso muda a D-29, que previa desenhar todas as telas juntas. A base visual feita antes mantém o objetivo da D-29: o visual serve ao app inteiro.
- A ordem das funcionalidades e o passo a passo estão no plano de desenvolvimento.

## 6. Custos

| Serviço | Hoje | Quando muda |
|---|---|---|
| Cloudflare Pages | Grátis | — |
| Render | Grátis | Se o servidor precisar ficar acordado sem o relógio, o plano pago custa cerca de US$ 7 por mês |
| Supabase | Grátis | Se o banco passar de 500 MB ou precisar de backup automático, o plano pago custa cerca de US$ 25 por mês |
| Brevo | Grátis | Se passar de 300 e-mails por dia |
| healthchecks.io | Grátis | — |
| GitHub | Grátis | — |
| Domínio voleka.com.br | — | Cerca de R$ 40 por ano, comprado antes do teste com os primeiros grupos (D-73) |
| Apps nas lojas | — | Só com as condições da D-71 |

Nenhum serviço da lista pede cartão no plano grátis. Se algum passar a pedir, o caso volta para o dono do produto antes do cadastro.

## 7. Riscos e o que testar primeiro

| Risco | O que fazer |
|---|---|
| Login com Google ao abrir o link pelo WhatsApp: o Google bloqueia o login dentro de alguns navegadores embutidos em apps | **Testar na primeira semana**, no Android e no iPhone: link aberto pelo WhatsApp, no navegador e no app da tela inicial. Se falhar, o código por e-mail é a saída, e o app explica como abrir no navegador |
| Notificação no iPhone só com o app na tela inicial | Convite para adicionar à tela inicial (seção 5.2) e medição (seção 5.10) |
| Um serviço grátis muda as regras | API em Docker, Postgres comum e e-mail por um serviço que se troca fácil. Mudar de hospedagem é trocar configuração, não código |
| O relógio para | Aviso do healthchecks.io ao criador. Ao voltar, o relógio processa o atraso. A API recusa ações fora do prazo mesmo com o relógio atrasado |
| E-mail no spam antes do domínio | Afeta só o desenvolvimento. O domínio entra antes do teste (D-73) |
| Cota de e-mail esgotada por abuso | Limites do código de login e prioridade dos e-mails (seções 5.6 e 5.7) |
| Uma pessoa só mantendo tudo | Poucas peças, tudo em TypeScript, testes nas regras e este documento atualizado |

## 8. O que fica para quem constrói

- **Acesso ao banco:** Prisma, TypeORM, Drizzle ou Kysely, o que o criador preferir. O escolhido precisa permitir transações, `FOR UPDATE`, `SKIP LOCKED` e migrações versionadas.
- O desenho das tabelas e das rotas da API.
- Os componentes de tela de cada funcionalidade, em cima da base visual (seção 5.14).
- Os textos dos e-mails e das notificações.
- Os números exatos dos limites do código de login.
- A restrição no banco para uma partida por horário (seção 5.8), se valer a pena.
- A prévia do link diferente para cada partida (seção 5.2), se valer a pena.
