# Painel do root — Plano de Implementação

> **Para agentes:** SUB-SKILL OBRIGATÓRIA: use superpowers:subagent-driven-development ou superpowers:executing-plans para executar este plano tarefa por tarefa. Os passos usam caixas de seleção (`- [ ]`) para acompanhar o progresso.

**Objetivo:** o root abre a tela "Painel", pela aba Perfil, e vê só números de cadastros, uso, jogos, organizadores e pedidos, comparados com a semana anterior.

**Arquitetura:** uma porta nova, `Medicoes`, faz as contagens no Postgres. Os "jogos agora" saem das partidas que ainda não começaram, passadas por `situacaoDa`, nunca por uma cópia da regra em SQL. O caso de uso `VerPainel` junta tudo. A rota `GET /painel` usa o `SessaoGuard` e o `RootGuard`, que já existem. No site, a tela `/painel` tem um guard que só deixa o root entrar.

**Tecnologias:** as que já existem. Nenhuma biblioteca nova.

**Especificação:** [design do painel do root](../specs/2026-12-21-painel-do-root-design.md). RN-119 e D-87 (documentos 02 e 03), documento 14 (seções 2.2 e 5.10).

## Decisões tomadas para este plano

| # | Decisão | Motivo |
|---|---|---|
| D-120 | **O root vê um painel só com números** (o texto completo está na Tarefa 4) | Pedido do dono do produto em 21/12/2026 |

As escolhas marcadas como **[ESCOLHA DO CLAUDE]** no design valem aqui: janela móvel de 7 dias, partidas privadas contadas, o total de organizadores junto dos recorrentes, o root contado como qualquer pessoa e quem não é root voltando para o Perfil.

## Restrições globais

Valem as restrições dos planos anteriores ([conta e login](2026-12-19-conta-e-login.md#restrições-globais) e seguintes), com estas a mais:

- **A resposta de `/painel` tem só números.** Nenhum id, nome, e-mail, telefone ou código de partida.
- **Semana:** `de = agora − 7 dias`, sem fim. **Semana anterior:** `de = agora − 14 dias`, `ate = agora − 7 dias`. A janela vale para o que vem **depois de** `de` e **até** `ate`, com `ate` incluído. Exatamente 7 dias atrás cai na anterior, e exatamente 14 dias atrás não cai em nenhuma.
- **Aprovado:** `respondido_em` dentro da janela e situação atual `confirmado`, `espera` ou `cancelado`.
- **Os testes citam RN-119 ou D-120 no nome.** Os e-mails de teste usam `@exemplo.com`. O root dos testes é `dono@exemplo.com`.
- Branch: `funcionalidade/painel-do-root`, a partir da `main`. O primeiro commit leva o design e este plano.

## Pontos de atenção na revisão

1. **Quem não é root, ou não entrou, chama `/painel`:** 403 e 401, sem nenhum número. Teste na Tarefa 2.
2. **Um dado pessoal vazando na resposta**, por exemplo por um campo novo no futuro: um teste confere que todas as folhas da resposta são números. Teste na Tarefa 2.
3. **As bordas da janela e a diferença de relógio:** um cadastro de exatamente 7 dias atrás, outro de exatamente 14 e outro com a data do banco um minuto à frente da API. Teste na Tarefa 1.
4. **Um pedido recusado e depois convidado como fixo**, ou cancelado por causa de outro jogo antes de ser respondido: nenhum dos dois conta como aprovado. Teste na Tarefa 1.
5. **O root abre `/painel` direto pelo endereço**, antes de o app saber quem ele é, ou sem conexão: o guard espera o `/eu`. Sem conexão, a pessoa vai para o Perfil, que mostra o erro e deixa tentar de novo. Teste na Tarefa 3.

---

### Tarefa 1: Banco: contagens e partidas que não começaram

**Arquivos:**
- Criar: `apps/api/src/aplicacao/portas/medicoes.ts`, `apps/api/src/adaptadores/saida/postgres/medicoes-postgres.ts`, `apps/api/test/integracao/medicoes-postgres.int-spec.ts`
- Modificar: `apps/api/src/aplicacao/portas/partidas.ts`, `apps/api/src/adaptadores/saida/postgres/partidas-postgres.ts`, `apps/api/test/fakes/partidas-em-memoria.ts`, `apps/api/test/integracao/partidas-postgres.int-spec.ts`

**Produz:**
- `interface Janela { de: Date; ate: Date | null }`: depois de `de` e até `ate`, com `ate` incluído. `null` quer dizer sem fim.
- `interface Medicoes`, `MEDICOES = Symbol('Medicoes')`:
  - `cadastros(): Promise<number>`
  - `cadastrosNa(janela: Janela): Promise<number>`, por `pessoas.criada_em`
  - `ativosDesde(depoisDe: Date): Promise<number>`: pessoas diferentes com `sessoes.usada_em > depoisDe`
  - `partidasCriadasNa(janela: Janela): Promise<number>`, por `partidas.criada_em`, públicas e privadas
  - `organizadores(): Promise<{ total: number; recorrentes: number }>`: `total` conta os `organizador_id` diferentes, e `recorrentes`, os que têm 2 partidas ou mais.
  - `pedidosFeitosNa(janela: Janela): Promise<number>`, por `participacoes.pedido_em`
  - `pedidosAprovadosNa(janela: Janela): Promise<number>`, pela regra de "aprovado" das restrições globais. A lista `['confirmado', 'espera', 'cancelado']` fica numa constante com um comentário: as situações novas das funcionalidades 7 e 9 (desistências) precisam ser pensadas aqui.
- `Partidas.naoComecaram(agora: Date): Promise<Partida[]>`: todas as partidas com `inicio > agora`, públicas e privadas, com os confirmados. **Sem limite**: são poucas em Chapecó. No Postgres, o `listar` privado passa a aceitar `limite` opcional. Em memória, filtra `todas`.

- [ ] **Passo 1: testes de integração** (`AGORA = 2026-12-19T12:00:00Z`, `SEMANA = { de: AGORA − 7d, ate: null }`, `ANTERIOR = { de: AGORA − 14d, ate: AGORA − 7d }`). Inserir direto nas tabelas, com as datas escolhidas:
  - `cadastros: o total e as janelas, com as bordas de 7 e 14 dias e o relógio do banco adiantado (D-120)`: cadastros em AGORA − 1h, AGORA + 1min, AGORA − 7d exato, AGORA − 10d e AGORA − 14d exato. Esperado: `cadastros() = 5`, `cadastrosNa(SEMANA) = 2` e `cadastrosNa(ANTERIOR) = 2`.
  - `ativos: cada pessoa conta uma vez, pela sessão usada depois do instante (D-120)`: Ana com duas sessões (AGORA − 1d e AGORA − 2d), Bia em AGORA − 8d e Caio em AGORA − 31d. Esperado: `ativosDesde(AGORA − 7d) = 1` e `ativosDesde(AGORA − 30d) = 2`.
  - `partidas criadas em cada janela, públicas e privadas (D-120)`: uma pública em AGORA − 1d, uma privada em AGORA − 2d e uma em AGORA − 9d. Esperado: SEMANA 2 e ANTERIOR 1.
  - `organizadores: o total e quem criou mais de uma (D-120)`: Ana com 2 partidas e Bia com 1 dá `{ total: 2, recorrentes: 1 }`. Com o banco vazio, dá `{ total: 0, recorrentes: 0 }`.
  - `pedidos feitos contam pela data do pedido, e convites não contam (D-120)`: pedidos em AGORA − 1d e AGORA − 8d, e um `convidado` sem `pedido_em`. Esperado: SEMANA 1 e ANTERIOR 1.
  - `aprovados: só quem foi aprovado, mesmo que tenha saído depois (D-120)`. Contam na SEMANA: `confirmado` respondido em AGORA − 1d, `espera` em AGORA − 2d e `cancelado` com resposta em AGORA − 3d, que saiu da espera. Não contam: `recusado` respondido em AGORA − 1d, `convidado` com resposta em AGORA − 1d (recusado e depois convidado, RN-33) e `cancelado` sem resposta. Conta na ANTERIOR: `confirmado` respondido em AGORA − 8d. Esperado: SEMANA 3 e ANTERIOR 1.
  - Em `partidas-postgres.int-spec.ts`: `naoComecaram traz públicas e privadas que ainda não começaram, com os confirmados`. Uma pública com início em AGORA + 1d e um confirmado, uma privada em AGORA + 2d e uma que começou em AGORA − 1h. Esperado: as duas primeiras, a pública com `confirmados.length === 1`.
- [ ] **Passo 2:** rodar `npm run test:integracao -w @voleka/api` e ver os testes novos falharem, porque `MedicoesPostgres` e `naoComecaram` ainda não existem.
- [ ] **Passo 3:** implementar a porta, `MedicoesPostgres` (com `count()` e `countDistinct()` do drizzle, como em `quantasCriou`) e `naoComecaram` nas duas implementações.
- [ ] **Passo 4:** rodar `npm run test:integracao -w @voleka/api && npm run lint -w @voleka/api && npm run arquitetura`. Tudo verde.
- [ ] **Passo 5: commit** `Painel: contagens no banco e partidas que não começaram`

### Tarefa 2: Caso de uso, rota e teste ponta a ponta

**Arquivos:**
- Criar: `packages/contratos/src/painel.ts`, `apps/api/src/aplicacao/painel/ver-painel.ts`, `apps/api/src/aplicacao/painel/ver-painel.spec.ts`, `apps/api/test/fakes/medicoes-falsas.ts`, `apps/api/src/adaptadores/entrada/http/painel.controller.ts`, `apps/api/src/modulos/painel.module.ts`, `apps/api/test/e2e/painel.e2e-spec.ts`
- Modificar: `packages/contratos/src/index.ts`, `apps/api/src/modulos/app.module.ts`

**Usa:** `Medicoes`, `Janela` e `Partidas.naoComecaram` (Tarefa 1), `situacaoDa` (`dominio/partida/situacao.ts`).

**Produz:**
- Em `@voleka/contratos`:
  ```ts
  /** O número dos últimos 7 dias e o dos 7 anteriores (D-120). */
  export interface NumeroDaSemana { semana: number; anterior: number }
  /** Só contagens, nunca dados de uma pessoa (RN-119 e D-120). */
  export interface Painel {
    cadastros: { total: number; novos: NumeroDaSemana };
    ativos: { semana: number; mes: number };
    jogosAgora: { abertos: number; confirmados: number; aguardando: number };
    jogosCriados: NumeroDaSemana;
    organizadores: { total: number; recorrentes: number };
    pedidos: { feitos: NumeroDaSemana; aprovados: NumeroDaSemana };
  }
  ```
- `VerPainel` (`aplicacao/painel/ver-painel.ts`), com `constructor(deps: { relogio: Relogio; medicoes: Medicoes; partidas: Partidas })` e `executar(): Promise<PainelVisto>`. `PainelVisto` é declarado no próprio arquivo, com o mesmo formato de `Painel`, porque a aplicação não importa os contratos. O controller devolve `Promise<Painel>`, e o TypeScript confere que os dois tipos batem.
- `ativos.mes` usa `agora − 30 dias`.
- `MedicoesFalsas implements Medicoes`: devolve números fixos e guarda as janelas e os instantes que recebeu.
- `PainelController`: `@Controller('painel')`, `@UseGuards(SessaoGuard, RootGuard)`, `@Get() ver(): Promise<Painel>`.
- `PainelModule`: importa `ContaModule` (para o `SessaoGuard`) e `RepositoriosDaPartidaModule`. Fornece `MEDICOES` (com `MedicoesPostgres`) e `VerPainel`. Entra no `AppModule`.

- [ ] **Passo 1: testes do caso de uso** (`RelogioFalso('2026-12-19T12:00:00Z')`, `PartidasEmMemoria`, `MedicoesFalsas`):
  - `pede a semana e a anterior com as bordas certas, e os ativos de 7 e 30 dias (D-120)`: confere as janelas `{ de: 2026-12-12T12:00Z, ate: null }` e `{ de: 2026-12-05T12:00Z, ate: 2026-12-12T12:00Z }`, e os instantes `2026-12-12T12:00Z` e `2026-11-19T12:00Z`.
  - `conta os jogos agora pela situação de cada partida (D-120)`: uma aberta, uma com o mínimo de confirmados e uma com o prazo para fechar vencido, mas que ainda não começou, dão `{ abertos: 1, confirmados: 1, aguardando: 1 }`.
  - `devolve os números das medições no lugar certo (D-120)`: cada número da `MedicoesFalsas` aparece no campo certo de `Painel`.
- [ ] **Passo 2: testes ponta a ponta.** Antes de `iniciarAppDeTeste()`, fazer `process.env.EMAILS_ROOT = 'dono@exemplo.com'`, e apagar no `afterAll`. As pessoas são `dono = entrar('Dono Teste')` e `ana = entrar('Ana Souza')`.
  - `sem login dá 401, e quem não é root recebe 403 (RN-119)`.
  - `o root vê os números (RN-119 e D-120)`: a Ana cria uma partida com `dadosDaPartida()`. Esperado: `toEqual({ cadastros: { total: 2, novos: { semana: 2, anterior: 0 } }, ativos: { semana: 2, mes: 2 }, jogosAgora: { abertos: 1, confirmados: 0, aguardando: 0 }, jogosCriados: { semana: 1, anterior: 0 }, organizadores: { total: 1, recorrentes: 0 }, pedidos: { feitos: { semana: 0, anterior: 0 }, aprovados: { semana: 0, anterior: 0 } } })`.
  - `a resposta só tem números, sem nome, e-mail ou telefone (D-120)`: percorre o JSON e confere que toda folha é `number`. `JSON.stringify(body)` não contém `@`, `Ana` nem `+55`.
- [ ] **Passo 3:** rodar `npm test -w @voleka/api` e `npm run test:e2e -w @voleka/api` e ver os testes novos falharem.
- [ ] **Passo 4:** implementar o contrato, `VerPainel`, `MedicoesFalsas`, o controller e o módulo.
- [ ] **Passo 5:** rodar `npm run lint && npm run arquitetura && npm test && npm run test:e2e -w @voleka/api`. Tudo verde.
- [ ] **Passo 6: commit** `Painel: rota só para o root`

### Tarefa 3: Site

**Arquivos:**
- Criar: `apps/web/src/app/nucleo/sessao/exige-root.guard.ts`, `apps/web/src/app/funcionalidades/painel/painel.page.ts`, `painel.page.scss`, `painel.spec.ts`, `textos.ts` e `textos.spec.ts` (todos em `funcionalidades/painel/`)
- Modificar: `apps/web/src/app/nucleo/api/api.service.ts`, `apps/web/src/app/app.routes.ts`, `apps/web/src/app/funcionalidades/perfil/perfil.page.ts`, `apps/web/src/app/funcionalidades/perfil/perfil.page.spec.ts`

**Usa:** `Painel` e `NumeroDaSemana` (Tarefa 2), `GET /painel`.

**Produz:**
- `ApiService.painel(): Promise<Painel>`, com `this.buscar('/painel')`.
- `exigeRoot: CanActivateFn`, assíncrono. Se `SessaoService.pessoa()` ainda é `null`, espera `iniciar()`. Se `iniciar()` falha, ou se a pessoa não é root, devolve `parseUrl('/perfil')`.
- A rota `{ path: 'painel', canActivate: [exigeLogin, exigeRoot], runGuardsAndResolvers: 'always', loadComponent: PainelPage }`, fora das abas.
- `comparacao({ semana, anterior }: NumeroDaSemana): string`: `↑ 3`, `↓ 1` ou `igual`. E `contar(n: number, um: string, varios: string): string`, que devolve, por exemplo, `1 aberto` ou `3 abertos`.
- A `PainelPage` usa `<vk-tela voltarPara="/perfil">`, com o título "Painel" e uma `<dl>` em que cada linha é `<div><dt>…</dt><dd>…</dd></div>`, como no Perfil. Mostra "Carregando" enquanto espera. Sem conexão, mostra a mensagem de `mensagemDe` e o botão **Tentar de novo**, como o Perfil.
- Os textos das linhas (`dt`: `dd`):
  - Cadastros: `{total} · +{novos.semana} na semana {comparacao}`
  - Ativos: `{semana} na semana · {mes} no mês`, com a linha de apoio "Quem entrou logado."
  - Jogos agora: `{n} aberto(s) · {n} confirmado(s) · {n} aguardando`
  - Jogos criados: `{semana} na semana {comparacao}`
  - Organizadores: `{recorrentes} de {total} criaram mais de uma`. Com 1 recorrente, fica `criou`.
  - Pedidos: `{n} feito(s) {comparacao} · {n} aprovado(s) {comparacao}`
  - Rodapé de apoio: "Semana: os últimos 7 dias. As setas comparam com os 7 dias anteriores."
  - A comparação fica num `<span class="comparacao">`, num tom mais apagado.
- No Perfil, fora do modo de edição e logo depois do botão **Editar**, o link `<a vkBotao secundario routerLink="/painel">Painel</a>`. Só aparece quando `pessoa.root` é verdadeiro.

- [ ] **Passo 1: testes**
  - `textos.spec.ts`: `comparacao` de `{5, 2}` dá `↑ 3`, de `{1, 2}` dá `↓ 1` e de `{0, 0}` dá `igual`. `contar(1, 'aberto', 'abertos')` dá `1 aberto`, e `contar(0, …)` dá `0 abertos`.
  - `painel.spec.ts`, com um token guardado:
    - `o root vê os números (RN-119 e D-120)`: `/eu` responde root, e `/painel` responde com `{ cadastros: { total: 42, novos: { semana: 6, anterior: 4 } }, ativos: { semana: 18, mes: 30 }, jogosAgora: { abertos: 3, confirmados: 1, aguardando: 0 }, jogosCriados: { semana: 5, anterior: 6 }, organizadores: { total: 10, recorrentes: 4 }, pedidos: { feitos: { semana: 12, anterior: 12 }, aprovados: { semana: 9, anterior: 6 } } }`. Esperado, com os espaços normalizados: Cadastros `42 · +6 na semana ↑ 2`, Ativos `18 na semana · 30 no mês`, Jogos agora `3 abertos · 1 confirmado · 0 aguardando`, Jogos criados `5 na semana ↓ 1`, Organizadores `4 de 10 criaram mais de uma` e Pedidos `12 feitos igual · 9 aprovados ↑ 3`.
    - `quem não é root volta para o Perfil e a API nem é chamada (RN-119)`: `/eu` responde com `root: false`. Esperado: `router.url === '/perfil'` e `semChamada('/painel')`.
    - `sem conexão ao conferir quem é, vai para o Perfil`: `/eu` falha com `ProgressEvent('error')`. Esperado: `router.url === '/perfil'`.
    - `sem conexão no painel, avisa e deixa tentar de novo`: `/painel` falha, aparece "Sem conexão. Tente de novo.", e o toque em **Tentar de novo** chama `/painel` outra vez.
  - `perfil.page.spec.ts`: `o item Painel só aparece para o root (RN-119)` (com `root: true`, `tela.link('Painel')` leva a `/painel`) e `quem não é root não vê o item Painel`.
- [ ] **Passo 2:** rodar `npm test -w @voleka/web` e ver os testes novos falharem.
- [ ] **Passo 3:** implementar.
- [ ] **Passo 4:** rodar `npm run lint && npm test && npm run build`. Tudo verde.
- [ ] **Passo 5:** percorrer no Chrome em 360 px de largura, com a API local e o seu e-mail de teste em `EMAILS_ROOT` no `apps/api/.env`. Entrar como root, abrir Perfil, tocar em Painel e voltar. Entrar com outra conta e conferir que o item não aparece e que `/painel` volta para o Perfil. Também com a fonte grande do sistema, porque nenhuma linha pode cortar texto.
- [ ] **Passo 6: commit** `Site: painel do root`

### Tarefa 4: Documentos, revisão e publicação

**Arquivos:** modificar `docs/02-regras-de-negocio.md`, `docs/03-decisoes-e-pendencias.md`, `docs/14-requisitos-tecnicos.md` e `docs/15-plano-de-desenvolvimento.md`.

- [ ] **Passo 1: documentos**
  - RN-119 passa a dizer: "Existe um usuário **root**: o dono do produto. Ele entra pelo login normal, sem senha especial, e é reconhecido pelo e-mail confirmado. O root vê o **painel**: só números de cadastros, uso, jogos, organizadores e pedidos, sem nenhum dado de uma pessoa (D-120). Fora isso, segue as mesmas regras de visibilidade de todos (RN-04, RN-06 e RN-52). Cada poder novo entra com a funcionalidade que ele controla, por decisão nova (D-87)."
  - D-120, no documento 03: "**O root vê um painel só com números**: cadastros, pessoas ativas, jogos agora, jogos criados, organizadores recorrentes e pedidos, com a semana comparada com a anterior. Nenhum nome, e-mail ou telefone (RN-119)". Motivo: "Pedido do dono do produto em 21/12/2026, para acompanhar o engajamento. Só números, para a política de privacidade continuar valendo".
  - Documento 14, seção 2.2: "Painel de métricas completo. O root tem só o painel de números (D-120), e as outras medições são lidas por consultas (seção 5.10)." Na seção 5.10, a frase "Não há painel no MVP." vira "Os números de engajamento do dia a dia aparecem no painel do root (D-120)."
  - Documento 15: o plano entra na lista do cabeçalho. Depois da tabela da seção 2, entra a linha "Fora da ordem: **Painel do root** (RN-119 e D-120), pedido em 21/12/2026."
- [ ] **Passo 2:** rodar `npm run lint && npm run arquitetura && npm test && npm run build`, `npm run test:integracao -w @voleka/api` e `npm run test:e2e -w @voleka/api`. Tudo verde.
- [ ] **Passo 3: commit** `Docs: painel do root (RN-119 e D-120)`, push e pull request para a `main`.
- [ ] **Passo 4:** revisão final do branch por um revisor novo, e uma rodada de correções com teste.
- [ ] **Passo 5 (dono do produto):** ver os prints da tela em 360 px e aprovar.
- [ ] **Passo 6 (dono do produto):** conferir que `EMAILS_ROOT` no Render tem o seu e-mail, e fazer o merge.
- [ ] **Passo 7:** depois do merge, abrir o painel em produção como root e conferir que os números batem com uma consulta no Supabase.
