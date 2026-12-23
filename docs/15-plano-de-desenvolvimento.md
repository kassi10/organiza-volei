# Plano de Desenvolvimento

> Última atualização: 23/12/2026
>
> A ordem em que o Voleka será construído, uma funcionalidade por vez (D-74), com arquitetura hexagonal e as regras de negócio separadas (D-75). O **como** está no [documento 14](14-requisitos-tecnicos.md).
>
> Cada funcionalidade ganha um **plano detalhado** (tarefas pequenas, com testes) quando começa, em `docs/superpowers/plans/`. Planos: [Fundação](superpowers/plans/2026-12-03-fundacao.md) (pronta em 19/12/2026), [Conta e login](superpowers/plans/2026-12-19-conta-e-login.md), [Criar partida](superpowers/plans/2026-12-19-criar-partida.md), [Lista de jogos](superpowers/plans/2026-12-19-lista-de-jogos.md), [Pedir e aprovar](superpowers/plans/2026-12-19-pedir-e-aprovar.md), [Painel do root](superpowers/plans/2026-12-21-painel-do-root.md) e [Desistir e remover](superpowers/plans/2026-12-23-desistir-e-remover.md).

## 1. Como cada funcionalidade é construída

Toda funcionalidade passa pelos mesmos passos, nesta ordem:

| # | Passo | Resultado |
|---|---|---|
| 1 | **Desenhar as telas** sobre a base visual | Telas aprovadas pelo dono do produto |
| 2 | **Escrever o plano detalhado** | Tarefas pequenas, cada uma com o seu teste |
| 3 | **Domínio:** primeiro o teste de cada regra, depois o código (TDD) | Regras do documento 02 testadas, sem banco e sem Nest |
| 4 | **Casos de uso**, testados com adaptadores em memória | Cada ação com as permissões, os avisos e as tarefas agendadas que gera |
| 5 | **Adaptadores:** migração, repositório Postgres, avisos e rotas HTTP | Testes com um Postgres de verdade, inclusive de ações ao mesmo tempo |
| 6 | **Telas no site**, ligadas à API | O caminho completo funcionando no navegador |
| 7 | **Teste ponta a ponta** do caminho principal | Um teste pela API que prova a funcionalidade inteira |
| 8 | **Revisão, documentos e publicação** | Código revisado, documentos 02, 03 e de fluxo atualizados se alguma regra mudou, publicado e testado num celular de verdade |

### Pronto quer dizer

- As telas foram aprovadas pelo dono do produto.
- Cada regra (RN-xx) da funcionalidade tem pelo menos um teste com o número dela no nome.
- Os testes, o lint e a regra de arquitetura passam no GitHub Actions.
- Ninguém vê um dado que as regras não permitem (documento 14, seção 5.9).
- Está publicado e foi testado num celular. Quando a funcionalidade tem login ou aviso, o teste é no Android **e** no iPhone.
- Os documentos refletem o que foi construído.

### Boas práticas em todas as funcionalidades

- **Uma branch por funcionalidade** (`funcionalidade/<nome>`), com pull request para a `main`. A `main` só recebe código com o GitHub Actions passando, e cada merge publica o app.
- **Commits pequenos e frequentes**, com mensagens em português.
- **O domínio não depende de nada de fora.** A regra de arquitetura (documento 14, seção 5.13) barra importações erradas.
- **Toda regra é rastreável:** o código e os testes citam o número da regra.
- **Nenhuma senha ou chave no repositório.**
- **Toda decisão nova vai para o documento 03**, com o motivo.

## 2. Ordem das funcionalidades

| # | Funcionalidade | Documentos e regras | Pronto quando |
|---|---|---|---|
| 0 | **Fundação** | Documento 14 | O site com as três abas está no ar, a API responde, o relógio roda a cada minuto em produção e a cópia diária do banco funciona |
| 1 | **Conta e login** | Doc. 05 (login), RN-02, RN-03, RN-05, RN-07, RN-105, D-13, D-30, D-31, D-36 | Uma pessoa cria a conta com Google ou com código por e-mail num celular, a partir de um link enviado pelo WhatsApp |
| 2 | **Criar partida e página da partida** | Doc. 04, RN-01, RN-09 a RN-14, RN-18, RN-23, RN-56, RN-57, RN-59, RN-60, RN-107, RN-113, RN-115 a RN-117, D-21 a D-26, D-76, D-80 a D-83 | O organizador cria a partida pelo celular e compartilha o link. Qualquer pessoa abre a página sem login e vê o formato, o jeito de jogar e as regras combinadas |
| 3 | **Lista de jogos** | RN-09, RN-53 a RN-55 | A aba Jogos mostra as partidas públicas com vaga, com filtros |
| 4 | **Pedir para participar e aprovar** | Doc. 05 (avulso), doc. 06, RN-04, RN-28 a RN-34, RN-62, RN-63, RN-66, RN-69 a RN-71, RN-108 a RN-111, D-32, D-33, D-38 a D-40, D-77, D-78 | O avulso pede pelo celular, informa a posição quando a partida pede, o admin recebe o aviso por notificação e e-mail e aprova, e o avulso fica confirmado ou vai para a lista de espera |
| 5 | **Fixos e co-organizadores** | Doc. 04 (fixos), doc. 05 (fixo), RN-21, RN-22, RN-24 a RN-27, RN-65, RN-83, RN-109, D-50, D-51, D-78 | O admin adiciona os fixos e os co-organizadores, e o fixo confirma pelo link, informando a posição quando a partida pede |
| 6 | **Uma partida por horário** | RN-35 a RN-37, RN-60 | Ao ficar confirmada numa partida, a pessoa sai sozinha das outras no mesmo horário e é avisada |
| 7 | **Lista de espera** | Doc. 07, RN-38 a RN-45, RN-72 a RN-77, D-09, D-10, D-17, D-41 a D-46 | Quando abre uma vaga, a fila anda sozinha, com a madrugada e a reta final funcionando |
| 8 | **Cancelar partida** | Doc. 09 (cancelamento), RN-90, D-55 | O admin cancela, todos são avisados, e o app oferece a mensagem pronta |
| 9 | **Desistir e remover** | Doc. 08, RN-19, RN-46 a RN-48, RN-68, RN-78 a RN-82, RN-84, D-47 a D-49 | O confirmado desiste, a organização passa adiante quando precisa, e o admin remove alguém |
| 10 | **Prazo vencido sem o mínimo** | Doc. 10, RN-16, RN-17, RN-91 a RN-96, D-56 a D-58 | Os admins confirmam, prorrogam ou cancelam, com os lembretes |
| 11 | **Editar partida e criar de novo** | Doc. 09 (edição), RN-15, RN-20, RN-57, RN-58, RN-61, RN-85 a RN-89, RN-112, RN-114, RN-118, D-18, D-21, D-27, D-52 a D-54, D-79, D-84 | O admin edita com a prévia do efeito, os confirmados confirmam de novo quando precisa, mudar o jeito de jogar, o formato ou as regras só avisa, e dá para criar de novo |
| 12 | **Depois do jogo** | Doc. 11, RN-49 a RN-52, RN-97 a RN-101, D-19, D-37, D-59 a D-62 | Os admins dizem se o jogo aconteceu e marcam as faltas, e o histórico aparece para quem aprova pedidos |
| 13 | **Minhas partidas e perfil** | Doc. 12, RN-102 a RN-106, D-63 a D-67 | "Precisa de você", próximos jogos, histórico com justificativas e exclusão da conta |
| 14 | **Preparação para os primeiros grupos** | D-73, P-05 a P-07, documento 14 (seções 5.9 a 5.11) | Domínio comprado, e-mail autenticado, termos e política publicados, cópia do banco restaurada com sucesso e as medições conferidas |

Fora da ordem: **Painel do root** (RN-119 e D-120), pedido em 21/12/2026, e **Desistir e remover** (9), pedida em 23/12/2026, antes da lista de espera (7). Até a 7 existir, o admin oferece a vaga à mão (RN-132). Também fora da ordem: o **sino de notificações** (RN-133), pedido em 23/12/2026.

### Por que esta ordem

- **O login vem primeiro** porque é o maior risco técnico: o login com Google aberto pelo WhatsApp (documento 14, seção 7). Se ele falhar, a gente descobre na primeira semana.
- **As funcionalidades 1 a 4 formam o caminho principal:** criar, compartilhar, pedir e aprovar. Com elas, o app já organiza um jogo de verdade, e a D-28 já prevê que o grupo entre por pedido na primeira partida.
- **Cada funcionalidade usa o que as anteriores criaram.** A lista de espera (7) vem depois dos fixos (5), porque o convite recusado ou vencido já abre vagas. A desistência (9) reaproveita a vaga aberta da lista de espera. O prazo sem o mínimo (10) usa o cancelamento (8).
- **Minhas partidas começa simples e cresce.** Desde a funcionalidade 2, a aba mostra as partidas da pessoa. A funcionalidade 13 completa a aba com "Precisa de você", o histórico e a exclusão da conta.

## 3. Marcos

| Marco | Depois da funcionalidade | O que acontece |
|---|---|---|
| **Teste interno** | 4 | O criador organiza um jogo de verdade do próprio grupo pelo app. Ainda sem fixos e sem lista de espera automática, e os e-mails podem cair no spam, porque o domínio ainda não foi comprado |
| **Teste com os primeiros grupos** | 14 | Outros grupos de Chapecó usam o app. É a hora das conversas com organizadores (P-08 e documento 13) |
