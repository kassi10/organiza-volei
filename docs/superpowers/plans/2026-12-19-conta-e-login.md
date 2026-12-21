# Conta e login — Plano de Implementação

> **Para agentes:** SUB-SKILL OBRIGATÓRIA: use superpowers:subagent-driven-development (recomendado) ou superpowers:executing-plans para executar este plano tarefa por tarefa. Os passos usam caixas de seleção (`- [ ]`) para acompanhar o progresso.

**Objetivo:** uma pessoa cria a conta com o Google ou com um código por e-mail, no celular, a partir de um link do WhatsApp. O dono do produto tem uma conta root.

**Arquitetura:** segue a hexagonal da fundação. O domínio valida e-mail, telefone, nome e idade. Os casos de uso em `aplicacao/login` e `aplicacao/conta` falam com portas (pessoas, sessões, códigos, segredos, e-mail, Google). As duas formas de login terminam no mesmo lugar, `ConcluirLogin`, que abre a sessão ou manda a pessoa para o cadastro. No site, `nucleo/sessao` guarda o token e continua a ação interrompida.

**Tecnologias:** as da fundação, mais `jose` (confere o token do Google), Google Identity Services (só na tela de entrar), Brevo pela API HTTP e Mailpit no computador do criador.

**Especificação:** [documento 05](../../05-fluxo-entrar-na-partida.md) (seção 6), [documento 12](../../12-fluxo-minhas-partidas.md) (seções 2 e 8), [documento 14](../../14-requisitos-tecnicos.md) (seções 5.6, 5.7 e 5.9), regras RN-02, RN-03, RN-05, RN-07 e RN-105, decisões D-13, D-30, D-31 e D-36.

## Decisões tomadas para este plano

| # | Decisão | Motivo |
|---|---|---|
| D-87 | **Existe um usuário root: o dono do produto.** Ele entra pelo login normal, sem senha especial, e é reconhecido pelo e-mail confirmado. O e-mail fica na variável `EMAILS_ROOT` do Render, nunca no repositório nem no banco. Por enquanto o root **não tem nenhum poder a mais** e segue as mesmas regras de visibilidade (RN-04, RN-06 e RN-52). Cada poder entra com a funcionalidade que ele controla, por decisão nova | Escolha do dono do produto em 19/12/2026. Fora do banco, ninguém vira root por uma falha do app, e tirar o e-mail do Render tira o poder na hora |
| D-88 **[ESCOLHA DO CLAUDE]** | **O Google só entra direto numa conta criada por e-mail quando ele garante aquele endereço:** Gmail ou conta de empresa (Workspace). Nos outros casos, a pessoa confirma com o código por e-mail | O Google avisa que, fora desses casos, o dono do endereço pode ter mudado. Sem isso, alguém poderia entrar na conta de outra pessoa, inclusive na do root |
| D-89 **[ESCOLHA DO CLAUDE]** | **Termos e política provisórios**, com a versão `teste-2026-12`, até os textos finais (P-07) | O cadastro exige o aceite (RN-07), e os textos finais só saem na funcionalidade 14. Quando saírem, todos aceitam de novo |
| D-90 | **O cadastro também pede a altura, opcional.** Pode ser mudada no perfil. Por enquanto só a própria pessoa vê; quem mais pode ver fica na pendência P-11 | Pedido do dono do produto em 19/12/2026. Opcional **[ESCOLHA DO CLAUDE]**, para ninguém desistir da conta por causa dela, e porque a LGPD pede só o necessário |

Novas regras no documento 02: **RN-119 [DEFINIDO]**, com o texto da D-87, e **RN-120 [DEFINIDO]**, com o da D-90.

## Telas

Aprovar este plano aprova o conteúdo e os textos. O visual pronto passa pelo dono do produto, com prints, na Tarefa 10, antes de ir para a `main`.

```
1. ENTRAR  /entrar              2. CÓDIGO  /entrar/codigo       3. CADASTRO  /cadastro
┌────────────────────────┐      ┌────────────────────────┐      ┌────────────────────────┐
│ ←  Voleka              │      │ ←  Voleka              │      │    Voleka              │
│                        │      │                        │      │                        │
│ Entrar no Voleka       │      │ Digite o código        │      │ Falta pouco            │
│ Para pedir vaga ou     │      │ Enviamos 6 números     │      │                        │
│ criar uma partida.     │      │ para ana@exemplo.com   │      │ Nome                   │
│                        │      │ [ 1 2 3 4 5 6        ] │      │ [ Ana Souza          ] │
│ [G Continuar com o     │      │                        │      │ WhatsApp               │
│    Google            ] │      │ [ Entrar             ] │      │ [ (49) 99999-9999    ] │
│ ───────── ou ───────── │      │                        │      │ Só os organizadores dos│
│ E-mail                 │      │ Não chegou? Veja o     │      │ seus jogos veem.       │
│ [ voce@exemplo.com   ] │      │ spam.                  │      │ Data de nascimento     │
│ [ Receber código     ] │      │ [Enviar de novo em 45s]│      │ [ dd/mm/aaaa         ] │
│                        │      │ [Usar outro e-mail]    │      │ Altura (opcional)      │
│                        │      │                        │      │ [ 1,78 ] m             │
│                        │      │                        │      │ [ ] Li e aceito os     │
│                        │      │                        │      │ termos e a política    │
│                        │      │                        │      │ [ Criar conta        ] │
└────────────────────────┘      └────────────────────────┘      └────────────────────────┘

4. PERFIL  /perfil              5. EDITAR  (na mesma tela)      6. /termos e /privacidade
   Ana Souza        [root]         Nome      [ Ana Souza    ]      Texto simples, com "Versão
   WhatsApp (49) 99999-9999        WhatsApp  [ (49) 9...    ]      de teste" no alto
   E-mail   ana@exemplo.com        Altura    [ 1,78 ] m
   Nascimento 10/05/1995           [ Cancelar ] [ Salvar ]
   Altura   1,78 m
   [Editar]                     O selo [root] só aparece para o root.
   Termos · Privacidade
   [ Sair ]
```

Mensagens de erro, iguais na API e na tela:

| Código do erro | HTTP | Mensagem |
|---|---|---|
| `EMAIL_INVALIDO` | 422 | Confira o e-mail. |
| `NOME_INVALIDO` | 422 | Escreva seu nome. |
| `TELEFONE_INVALIDO` | 422 | Digite um celular com DDD, como (49) 99999-9999. |
| `DATA_INVALIDA` | 422 | Confira a data de nascimento. |
| `ALTURA_INVALIDA` | 422 | Confira a altura, como 1,78. |
| `MENOR_DE_18` | 422 | O Voleka é só para maiores de 18 anos. |
| `TERMOS_MUDARAM` | 422 | Os termos mudaram. Recarregue a página e aceite de novo. |
| `CODIGO_ERRADO` | 422 | Código errado. Confira e tente de novo. |
| `CODIGO_VENCIDO` | 422 | Esse código não vale mais. Peça outro. |
| `CADASTRO_VENCIDO` | 422 | Demorou demais. Entre de novo para terminar o cadastro. |
| `GOOGLE_RECUSADO` | 422 | Não deu para entrar com o Google. Use o código por e-mail. |
| `CONFIRME_POR_CODIGO` | 422 | Para proteger sua conta, confirme este e-mail com um código. |
| `AGUARDE_PARA_REENVIAR` | 429 | Espere um minuto para pedir outro código. |
| `MUITOS_CODIGOS` | 429 | Muitos pedidos de código. Tente de novo em uma hora. |
| `MUITOS_CODIGOS_HOJE` | 429 | Muitos pedidos de código hoje. Tente de novo amanhã. |
| `EMAIL_LOTADO` | 429 | O login por e-mail chegou ao limite de hoje. Tente de novo amanhã. |
| `EMAIL_NAO_ENVIADO` | 503 | Não conseguimos enviar o código. Tente de novo. |

## Restrições globais

Valem as [restrições da fundação](2026-12-03-fundacao.md#restrições-globais), com estas a mais:

- **O repositório é público (D-86).** O e-mail do root, chaves e segredos nunca entram em arquivo, teste, commit ou descrição de pull request. Os testes usam `@exemplo.com`.
- **Registros do servidor, `ultimo_erro` e mensagens de erro nunca têm** e-mail, telefone, nome, código, token ou endereço IP.
- **Código por e-mail:** 6 dígitos, vale 10 minutos, 5 tentativas, guardado só como HMAC. Só o último pedido vale.
- **Limites do código:** 1 por minuto, 5 por hora e 10 em 24 horas por e-mail, 30 por hora e 60 em 24 horas por IP (as operadoras de celular põem muita gente no mesmo IP) e 200 em 24 horas no total (a cota do Brevo é 300 por dia).
- **Sessão:** token aleatório de 32 bytes, guardado só como SHA-256, no cabeçalho `Authorization: Bearer`. Dura 90 dias e renova no uso, no máximo uma vez por dia.
- **Pedir um código responde igual** para e-mail com conta e sem conta.
- **E-mail só por HTTP.** O Render grátis bloqueia as portas de SMTP (25, 465 e 587).
- **O site só carrega o script do Google na tela `/entrar`.**
- Branch: `funcionalidade/conta-e-login`. A `main` só recebe pull request com o check `verificar`.

## Pontos de atenção na revisão

1. **Sair para ler o e-mail e voltar:** o iPhone costuma recarregar o site. Esperado: a tela do código volta, com o mesmo e-mail. Teste na Tarefa 8: `recarregar a tela do código mantém o e-mail`.
2. **Código errado cujo erro desfaz a contagem:** se o erro for lançado dentro da transação, as 5 tentativas nunca acabam. Teste na Tarefa 4: `cinco erros gastam o código no banco de verdade`.
3. **Toque duplo em "Criar conta":** uma conta só, sem erro na tela. Teste na Tarefa 6: `dois cadastros ao mesmo tempo criam uma conta e abrem duas sessões`.
4. **Sem internet ou API fora do ar:** a pessoa continua logada e vê "Sem conexão. Tente de novo." Só a resposta 401 encerra a sessão. Teste na Tarefa 7: `falha de rede não encerra a sessão`.
5. **Muitos pedidos de código ao mesmo tempo** para furar o limite e gastar a cota: a contagem e o registro são feitos um por vez. Teste na Tarefa 4: `dez pedidos ao mesmo tempo para o mesmo e-mail enviam um código só`.

---

### Tarefa 1: Testar o login do Google em celulares de verdade

É o maior risco técnico (documento 14, seção 7), então vem primeiro. Uma página solta, fora do app, mostra só o botão do Google. **Não bloqueia as Tarefas 2 a 6.**

**Arquivos:**
- Criar: `apps/web/public/teste-google.html` (apagada na Tarefa 10)

**Interfaces:**
- Produz: o `GOOGLE_CLIENT_ID` (é público, pode ir no repositório) e a tabela de resultados abaixo, que define `podeUsarGoogle` na Tarefa 8.

- [ ] **Passo 1 (dono do produto): criar a conta Google do Voleka**

Uma conta nova só para o app. O e-mail dela aparece para todos na tela do Google, na política de privacidade e como remetente dos códigos, por isso não deve ser o pessoal.

- [ ] **Passo 2 (dono do produto): criar o Client ID**

Com essa conta, em https://console.cloud.google.com/auth/clients: criar o projeto `voleka`, preencher *Branding* (nome `Voleka`, e-mail da conta nova), público **External** e publicar o app (*In production*). Em *Create client → Web application*, pôr em *Authorized JavaScript origins*: `https://voleka.pages.dev`, `http://localhost` e `http://localhost:8100`. Se pedir cartão, pare (D-07).

- [ ] **Passo 3: criar a página de teste**

Com `<meta name="robots" content="noindex">`, o script `https://accounts.google.com/gsi/client`, `ux_mode: 'popup'` e o botão com `text: 'continue_with'` e `locale: 'pt-BR'`. O `callback` mostra "Funcionou", sem mostrar nem enviar dados. A página mostra também o `navigator.userAgent` e se está em `display-mode: standalone`.

- [ ] **Passo 4: publicar por pull request, numa branch só dela (`teste/login-google`), e testar**

| Onde | Botão aparece? | Login termina? | `userAgent` tem |
|---|---|---|---|
| Android, link aberto no WhatsApp | | | |
| Android, Chrome | | | |
| Android, app na tela inicial | | | |
| iPhone, link aberto no WhatsApp | | | |
| iPhone, Safari | | | |
| iPhone, app na tela inicial | | | |

Onde falhar, o app esconde o botão e usa só o código por e-mail. O login não depende do Google para funcionar.

---

### Tarefa 2: Domínio da pessoa

**Arquivos:**
- Criar em `apps/api/src/dominio/`: `comum/erro-de-regra.ts`, `pessoa/pessoa.ts`, `pessoa/email.ts`, `pessoa/nome.ts`, `pessoa/telefone.ts`, `pessoa/idade.ts`, `pessoa/altura.ts`, `pessoa/termos.ts`, `tempo/dia-em-chapeco.ts`, cada um com o seu `.spec.ts` (menos `pessoa.ts`)
- Apagar: `apps/api/src/dominio/.gitkeep`

**Interfaces:**
- Produz:

```ts
type CodigoDeErro = 'EMAIL_INVALIDO' | /* ...todos os da tabela de mensagens */;
class ErroDeRegra extends Error { constructor(readonly codigo: CodigoDeErro) }   // message vem da tabela
interface Pessoa {
  id: string; email: string; googleSub: string | null; nome: string; telefone: string;
  dataDeNascimento: string /* AAAA-MM-DD */; alturaCm: number | null; versaoDosTermos: string; termosAceitosEm: Date;
}
function lerEmail(texto: string): string;
function lerNome(texto: string): string;
function lerTelefone(texto: string): string;                       // '+5549999999999'
function lerNascimento(data: string, hoje: string): string;        // valida a data e os 18 anos
function lerAltura(texto: string): number | null;                  // '1,78' ou '178' → 178; vazia → null
function conferirTermos(versao: string): void;
const VERSAO_DOS_TERMOS = 'teste-2026-12';
function diaEmChapeco(instante: Date): string;                     // 'AAAA-MM-DD'
```

- [x] **Passo 1: escrever os testes que falham**

- `lerEmail`: `' Ana@Exemplo.com '` → `'ana@exemplo.com'`. `''`, `'ana'`, `'ana@'`, `'a b@exemplo.com'`, `'ana@exemplo'` e um com 255 caracteres → `EMAIL_INVALIDO`.
- `lerNome`: `'  Ana   Souza '` → `'Ana Souza'`. `'A'`, `'  '`, `'123'` e um com 81 caracteres → `NOME_INVALIDO`. `'José D’Ávila'` é aceito.
- `lerTelefone` (RN-03): `'(49) 99999-9999'`, `'49999999999'`, `'+55 49 99999-9999'` e `'049999999999'` → `'+5549999999999'`. Fixo (`'(49) 3322-1234'`), sem DDD (`'99999-9999'`) e `''` → `TELEFONE_INVALIDO`.
- `lerNascimento` (RN-05), com hoje `'2026-12-19'`: `'2008-12-19'` é aceito, e `'2008-12-20'` → `MENOR_DE_18`. `'2026-02-30'`, `'1899-12-31'`, `'2027-01-01'` e `'19/12/2000'` → `DATA_INVALIDA`.
- `lerNascimento`, nascido em 29 de fevereiro: `'2008-02-29'` → `MENOR_DE_18` em `'2026-02-28'`, e aceito em `'2026-03-01'`.
- `lerAltura` (RN-120): `'1,78'`, `'1.78'`, `'178'` e `'1,78 m'` → `178`. `'1,8'` → `180`. `''` → `null`. Fora de 1,00 a 2,50 m, `'78'` e `'alto'` → `ALTURA_INVALIDA`.
- `conferirTermos` (RN-07): `'teste-2026-12'` passa, e `'antiga'` → `TERMOS_MUDARAM`.
- `diaEmChapeco`: `2026-12-20T02:59:00Z` → `'2026-12-19'`, e `2026-12-20T03:00:00Z` → `'2026-12-20'`.

- [x] **Passo 2: rodar e ver falhar.** `npm test -w @voleka/api` → FALHA, módulos não existem.
- [x] **Passo 3: implementar.** `diaEmChapeco` usa `Intl.DateTimeFormat` com `America/Sao_Paulo`. A idade compara ano e depois mês-dia como texto, sem contas com `Date`.
- [x] **Passo 4: rodar e ver passar.** `npm test -w @voleka/api && npm run arquitetura` → PASSA.
- [x] **Passo 5: commit.** `Conta: regras de e-mail, nome, telefone e idade`

---

### Tarefa 3: Pessoas, sessões e root

**Arquivos:**
- Criar: `adaptadores/saida/postgres/esquema/{pessoas,sessoes}.ts`, `migracoes/0001_*.sql` (gerada), `adaptadores/saida/postgres/{pessoas-postgres,sessoes-postgres,erro-de-banco}.ts`, `adaptadores/saida/segredos/segredos-do-node.ts`, `aplicacao/portas/{pessoas,sessoes,segredos}.ts`, `aplicacao/login/{abrir-sessao,identificar-sessao,sair,eh-root}.ts`, `adaptadores/entrada/http/{sessao.guard,root.guard,pessoa-logada.decorator,filtro-de-erros,eu.controller,sair.controller}.ts`, `modulos/{tempo,conta}.module.ts`, `packages/contratos/src/conta.ts`, `test/fakes/{pessoas,sessoes}-em-memoria.ts`
- Modificar: `configuracao.ts`, `banco-postgres.ts`, `modulos/{app,relogio}.module.ts` (o `RELOGIO` passa para o `TempoModule`, global), `test/e2e/ambiente.ts`, `.env.exemplo`, `docs/02`, `docs/03`

**Interfaces:**
- Consome: `Pessoa`, `ErroDeRegra`.
- Produz:

```ts
// portas
interface Pessoas {
  porId(id: string): Promise<Pessoa | null>;
  porEmail(email: string): Promise<Pessoa | null>;
  porGoogleSub(sub: string): Promise<Pessoa | null>;
  criar(nova: Omit<Pessoa, 'id'>): Promise<Pessoa | null>;          // null: e-mail ou Google já têm conta
  ligarGoogle(id: string, sub: string): Promise<void>;
  editar(id: string, dados: { nome: string; telefone: string; alturaCm: number | null }): Promise<Pessoa>;
}
interface Sessao { id: string; pessoaId: string; usadaEm: Date; expiraEm: Date }
interface Sessoes {
  criar(nova: { pessoaId: string; hash: string; usadaEm: Date; expiraEm: Date }): Promise<void>;
  porHash(hash: string): Promise<Sessao | null>;
  renovar(id: string, usadaEm: Date, expiraEm: Date): Promise<void>;
  apagarPorHash(hash: string): Promise<void>;
  apagarVencidas(pessoaId: string, agora: Date): Promise<void>;
}
interface DadosDoCadastro { email: string; googleSub: string | null; nomeSugerido: string | null }
interface Segredos {
  novoToken(): string;                                   // 32 bytes, base64url
  hashDoToken(token: string): string;                    // SHA-256
  novoCodigo(): string;                                  // '000000' a '999999', com crypto.randomInt
  hashDoCodigo(email: string, codigo: string): string;   // HMAC com LOGIN_SEGREDO
  hashDoIp(ip: string): string;                          // HMAC com LOGIN_SEGREDO
  iguais(a: string, b: string): boolean;                 // tempo constante
  assinarCadastro(dados: DadosDoCadastro, expiraEm: Date): string;
  abrirCadastro(token: string, agora: Date): DadosDoCadastro | null;
}
// casos de uso
AbrirSessao.executar(pessoaId: string): Promise<string>             // devolve o token
IdentificarSessao.executar(token: string): Promise<Pessoa | null>
Sair.executar(token: string): Promise<void>
ehRoot(pessoa: Pessoa, emailsRoot: readonly string[]): boolean
// contratos
interface PessoaLogada { id: string; nome: string; email: string; telefone: string; dataDeNascimento: string; alturaCm: number | null; root: boolean }
interface ErroDaApi { codigo: string; mensagem: string }
```

- Rotas: `GET /eu` → `PessoaLogada`; `POST /sair` → 204.
- Configuração nova: `LOGIN_SEGREDO` (obrigatória, 32 caracteres ou mais) e `EMAILS_ROOT` (opcional, separados por vírgula, lidos com `trim` e minúsculas).

**Tabelas:**
- `pessoas`: `id`, `email` (único), `google_sub` (único, opcional), `nome`, `telefone`, `data_de_nascimento` (`date`), `altura_cm` (opcional), `versao_dos_termos`, `termos_aceitos_em`, `criada_em`.
- `sessoes`: `id`, `pessoa_id` (apaga junto com a pessoa), `hash` (único), `criada_em`, `usada_em`, `expira_em`.

- [x] **Passo 1: escrever os testes unitários que falham** (com fakes e `RelogioFalso`)

- `a sessão dura 90 dias sem uso`: aberta em `2026-01-01T12:00Z`, identifica em `2026-04-01T11:59Z` e devolve `null` em `2026-04-01T12:00Z`.
- `usar a sessão renova os 90 dias, no máximo uma vez por dia`: com 23 horas, `expiraEm` não muda. Com 25 horas, vira agora + 90 dias.
- `depois de sair, o token não vale mais`.
- `token desconhecido ou vazio devolve null`.
- `o root é reconhecido só pelo e-mail da configuração (RN-119)`: com `['dono@exemplo.com']`, `true` para esse e-mail e `false` para `outra@exemplo.com`. Com `[]`, sempre `false`.
- `configuração`: `EMAILS_ROOT=' Dono@Exemplo.com , '` → `['dono@exemplo.com']`. Ausente → `[]`. `LOGIN_SEGREDO` com 31 caracteres → erro.
- `token de cadastro`: abre com os mesmos dados antes do prazo. Devolve `null` vencido, com uma letra trocada ou assinado com outro segredo.

- [x] **Passo 2: escrever os testes de integração e ponta a ponta que falham**

- `criar com e-mail repetido devolve null e mantém a conta original`.
- `erro do banco não leva os dados da consulta`: um `INSERT` inválido com `ana@exemplo.com`, dentro e fora de transação, gera um erro cuja `message` e `stack` não contêm `ana@exemplo.com`.
- `GET /eu`: 401 sem token e com token errado; 200 com `root: false`; 200 com `root: true` quando o e-mail está em `EMAILS_ROOT`.
- `RootGuard`: numa rota criada só no teste, 401 sem sessão, 403 para pessoa comum e 200 para o root.
- `POST /sair`: 204, e o `GET /eu` seguinte dá 401.
- `erro inesperado responde 500 sem detalhes`, e o registro do servidor não contém o e-mail usado.

- [x] **Passo 3: rodar e ver falhar.** `npm test`, `npm run test:integracao` e `npm run test:e2e`, com `-w @voleka/api`.
- [x] **Passo 4: implementar.** O Drizzle põe os parâmetros da consulta na mensagem do erro. `BancoPostgres` troca esse erro por `ErroDeBanco`, só com a mensagem e o código do Postgres. `FiltroDeErros` (global) transforma `ErroDeRegra` em `ErroDaApi` com o HTTP da tabela, e o resto em 500. Gere a migração com `npm run migracao:gerar -w @voleka/api`.
- [x] **Passo 5: rodar e ver passar**, com `npm run lint && npm run arquitetura`.
- [x] **Passo 6: documentos.** RN-119 no documento 02 e D-87 no documento 03.
- [x] **Passo 7: commit.** `Conta: pessoas, sessões e usuário root (D-87)`

---

### Tarefa 4: Login com código por e-mail

**Arquivos:**
- Criar: `adaptadores/saida/postgres/esquema/codigos-de-login.ts`, `migracoes/0002_*.sql` (gerada), `adaptadores/saida/postgres/codigos-postgres.ts`, `adaptadores/saida/email/{email-brevo,email-mailpit}.ts`, `aplicacao/portas/{codigos,envio-de-email}.ts`, `aplicacao/login/{concluir-login,pedir-codigo,entrar-com-codigo,esquecer-codigo,email-do-codigo}.ts`, `adaptadores/entrada/http/{login.controller,ip-do-pedido,ler-corpo}.ts`, `modulos/login.module.ts`, `packages/contratos/src/login.ts`, `test/fakes/{codigos-em-memoria,email-falso}.ts`
- Modificar: `configuracao.ts`, `modulos/relogio.module.ts` (recebe o `EsquecerCodigo`), `docker-compose.yml` (Mailpit), `.env.exemplo`, `README.md`, `docs/14`

**Interfaces:**
- Consome: `Pessoas`, `Segredos`, `AbrirSessao`, `Agenda`, `lerEmail`.
- Produz:

```ts
interface Identidade { email: string; googleSub: string | null; nomeSugerido: string | null }
type ResultadoDoLogin =
  | { situacao: 'dentro'; token: string; pessoa: Pessoa }
  | { situacao: 'cadastro'; tokenDeCadastro: string; nomeSugerido: string | null };
ConcluirLogin.executar(identidade: Identidade): Promise<ResultadoDoLogin>   // token de cadastro vale 30 min
PedirCodigo.executar(pedido: { email: string; ip: string }): Promise<void>
EntrarComCodigo.executar(dados: { email: string; codigo: string }): Promise<ResultadoDoLogin>
class EsquecerCodigo implements ExecutorDeTarefa { tipo = 'esquecer-codigo' }   // dados: { codigoId }
interface EnvioDeEmail { enviar(email: { para: string; assunto: string; texto: string; html: string }): Promise<void> }
interface CodigoDeLogin { id: string; email: string; hash: string; tentativas: number; expiraEm: Date; usadoEm: Date | null }
interface Codigos {
  travarPedidos(): Promise<void>;                                  // pg_advisory_xact_lock
  contar(filtro: { desde: Date; email?: string; hashDoIp?: string }): Promise<number>;
  guardar(novo: { email: string; hash: string; hashDoIp: string; criadoEm: Date; expiraEm: Date }): Promise<string>;
  ultimoDoEmail(email: string): Promise<CodigoDeLogin | null>;     // FOR UPDATE
  somarTentativa(id: string): Promise<void>;
  marcarUsado(id: string, agora: Date): Promise<void>;
  apagar(id: string): Promise<void>;
  esquecer(id: string): Promise<void>;                             // limpa e-mail, hash e IP, mantém as datas
}
// contratos
type RespostaDeLogin =
  | { situacao: 'dentro'; token: string; pessoa: PessoaLogada }
  | { situacao: 'cadastro'; tokenDeCadastro: string; nomeSugerido: string | null };
```

- Rotas: `POST /login/codigo` `{ email }` → 202; `POST /login/codigo/conferir` `{ email, codigo }` → 200 `RespostaDeLogin`. Corpo com campo ausente ou que não é texto → 400.
- Configuração nova: `BREVO_CHAVE` com `EMAIL_REMETENTE`, ou `MAILPIT_URL`. Sem nenhum dos dois, a API não sobe.

- [x] **Passo 1: escrever os testes unitários que falham**

- `envia um código de 6 dígitos`: assunto `'123456 é o seu código do Voleka'`. O texto tem o código, "vale por 10 minutos" e "Se não foi você, ignore este e-mail".
- `código certo de quem tem conta entra`, `código certo de quem não tem conta vai para o cadastro`, e `aceita o código com espaços` (`'123 456'`).
- `o código vale 10 minutos`: aceito com 9min59s e `CODIGO_VENCIDO` com 10min.
- `o código só serve uma vez` e `pedir outro código invalida o anterior` → `CODIGO_VENCIDO` e `CODIGO_ERRADO`.
- `depois de 5 erros, nem o código certo entra` → `CODIGO_VENCIDO`.
- `limites`: segundo pedido em 59s → `AGUARDE_PARA_REENVIAR`; sexto na hora para o mesmo e-mail → `MUITOS_CODIGOS`; 31º na hora do mesmo IP → `MUITOS_CODIGOS`; 201º em 24 horas → `EMAIL_LOTADO`.
- `se o envio falha, a pessoa pode pedir de novo na hora` → `EMAIL_NAO_ENVIADO`, o código é apagado, e o pedido seguinte é aceito.
- `o e-mail sai depois de salvar`: o envio acontece fora da transação.
- `24 horas depois, o código é esquecido`: a tarefa `esquecer-codigo` vence em agora + 24h e limpa e-mail, hash e IP. As datas ficam para medir quem pede o código e não entra (D-36).

- [x] **Passo 2: escrever os testes de integração e ponta a ponta que falham**

- `cinco erros gastam o código no banco de verdade`.
- `dez pedidos ao mesmo tempo para o mesmo e-mail enviam um código só`.
- `o pedido responde igual com conta e sem conta`: mesmo status e mesmo corpo.
- `EmailBrevo`, contra um servidor HTTP local: `POST` com cabeçalho `api-key` e corpo `{ sender, to: [{ email }], subject, htmlContent, textContent }`. Resposta 400 → erro sem o e-mail do destinatário na mensagem.
- `ipDoPedido`: usa `CF-Connecting-IP` e ignora `X-Forwarded-For`, que qualquer um pode inventar. Sem o primeiro, usa o IP da conexão.

- [x] **Passo 3: rodar e ver falhar.**
- [x] **Passo 4: implementar.** `EntrarComCodigo` **devolve** o erro de dentro da transação e só o lança depois que ela é confirmada, para a tentativa ficar contada. O envio tem limite de 10 segundos. O Mailpit recebe por `POST /api/v1/send`.
- [x] **Passo 5: rodar e ver passar**, e conferir no computador: pedir um código e ler em http://localhost:8025.
- [x] **Passo 6: documentos.** No documento 14, seção 5.6: e-mail só por HTTP, por causa do bloqueio de SMTP do Render. Na 5.7: os limites escolhidos.
- [x] **Passo 7: commit.** `Login: código de 6 dígitos por e-mail (D-30)`

---

### Tarefa 5: Login com Google

**Arquivos:**
- Criar: `aplicacao/portas/login-google.ts`, `aplicacao/login/entrar-com-google.ts`, `adaptadores/saida/google/google-jwt.ts`, `test/fakes/google-falso.ts`
- Modificar: `login.controller.ts`, `modulos/login.module.ts`, `configuracao.ts` (`GOOGLE_CLIENT_ID`, obrigatória), `docs/03`

**Interfaces:**
- Consome: `ConcluirLogin`, `Pessoas`.
- Produz:

```ts
interface ContaGoogle { sub: string; email: string; nome: string | null; emailGarantido: boolean }
interface LoginGoogle { conferir(credencial: string): Promise<ContaGoogle | null> }
EntrarComGoogle.executar(credencial: string): Promise<ResultadoDoLogin>
class GoogleJwt implements LoginGoogle { constructor(clientId: string, chaves: JWTVerifyGetKey) }
```

- Rota: `POST /login/google` `{ credencial }` → 200 `RespostaDeLogin`.
- `emailGarantido`: `email_verified` e (termina em `@gmail.com` ou tem `hd`).

- [x] **Passo 1: escrever os testes que falham**

- `GoogleJwt`, com um par de chaves criado no teste: aceita um token válido. Devolve `null` com outro `aud`, outro `iss`, vencido, assinado por outra chave ou com texto qualquer. `emailGarantido` é `true` para `ana@gmail.com` e para `ana@empresa.com` com `hd`, e `false` para `ana@empresa.com` sem `hd`.
- `EntrarComGoogle`:
  - `quem já entrou com este Google entra, mesmo se o e-mail dele mudou`: procura primeiro pelo `sub`.
  - `conta criada por e-mail é ligada ao Google quando ele garante o endereço`: entra, e o `googleSub` fica guardado.
  - `sem garantia, pede o código` → `CONFIRME_POR_CODIGO`, com ou sem conta existente, e nada é gravado (D-88).
  - `primeiro acesso vai para o cadastro com o nome preenchido`.
  - `credencial recusada` → `GOOGLE_RECUSADO`.

- [x] **Passo 2: rodar e ver falhar.**
- [x] **Passo 3: implementar** com `jose`: `jwtVerify` e `createRemoteJWKSet` de `https://www.googleapis.com/oauth2/v3/certs`, com `iss` `accounts.google.com` ou `https://accounts.google.com`.
- [x] **Passo 4: rodar e ver passar.**
- [x] **Passo 5: documentos (D-88) e commit.** `Login: entrar com o Google (D-13 e D-88)`

---

### Tarefa 6: Cadastro e edição do perfil

**Arquivos:**
- Criar: `aplicacao/conta/{cadastrar-pessoa,editar-perfil}.ts`, `adaptadores/entrada/http/cadastro.controller.ts`
- Modificar: `eu.controller.ts`, `modulos/conta.module.ts`, `packages/contratos/src/conta.ts`, `docs/03`

**Interfaces:**
- Consome: `Segredos.abrirCadastro`, `Pessoas`, `AbrirSessao` e as funções `ler*` da Tarefa 2.
- Produz:

```ts
interface PedidoDeCadastro { tokenDeCadastro: string; nome: string; telefone: string; dataDeNascimento: string; altura: string; versaoDosTermos: string }
interface EdicaoDoPerfil { nome: string; telefone: string; altura: string }   // altura '' apaga
CadastrarPessoa.executar(pedido: PedidoDeCadastro): Promise<{ token: string; pessoa: Pessoa }>
EditarPerfil.executar(pessoaId: string, dados: EdicaoDoPerfil): Promise<Pessoa>
```

- Rotas: `POST /cadastro` → 201 `RespostaDeLogin` (`situacao: 'dentro'`); `PATCH /eu` → 200 `PessoaLogada`.

- [x] **Passo 1: escrever os testes que falham**

- `cria a conta e já entra`, guardando a versão e a hora do aceite (RN-07).
- `o e-mail vem do token, nunca do corpo`: um `email` a mais no corpo é ignorado.
- `menor de 18 não conclui (RN-05)` → `MENOR_DE_18`, e nenhuma pessoa é criada.
- `token vencido, com 30 minutos` → `CADASTRO_VENCIDO`.
- `dois cadastros ao mesmo tempo criam uma conta e abrem duas sessões` (integração).
- `sem altura, o cadastro termina do mesmo jeito (RN-120)`, e a altura pode ser posta, trocada e apagada no perfil.
- `editar muda nome, telefone e altura (RN-105)`, e `dataDeNascimento` e `email` no corpo do `PATCH` não mudam nada.
- Ponta a ponta, `do código à conta`: pede o código, lê no `EmailFalso`, confere, cadastra, lê `GET /eu` e sai.

- [x] **Passo 2: rodar e ver falhar.**
- [x] **Passo 3: implementar.** Quando `Pessoas.criar` devolve `null`, a conta já existe, e o token provou que o e-mail é da pessoa: abre a sessão dela.
- [x] **Passo 4: rodar e ver passar.**
- [x] **Passo 5: documentos (D-89) e commit.** `Conta: cadastro com aceite dos termos e edição do perfil`

---

### Tarefa 7: Site: sessão e ação que continua sozinha

**Arquivos:**
- Criar em `apps/web/src/app/nucleo/`: `api/api.service.ts`, `api/erro-da-api.ts`, `sessao/sessao.service.ts`, `sessao/token.interceptor.ts`, `sessao/exige-login.guard.ts`, `sessao/acao-pendente.service.ts`, com os testes ao lado
- Criar: `apps/web/public/_headers`
- Modificar: `app.config.ts`, `app.routes.ts`, `angular.json`

**Interfaces:**
- Consome: os contratos das Tarefas 3 a 6.
- Produz:

```ts
class SessaoService {
  readonly pessoa: Signal<PessoaLogada | null>;
  readonly logada: Signal<boolean>;                     // tem token, mesmo antes do GET /eu responder
  iniciar(): Promise<void>;                             // ao abrir o app: lê o token e busca GET /eu
  entrar(resposta: Extract<RespostaDeLogin, { situacao: 'dentro' }>): void;
  atualizar(pessoa: PessoaLogada): void;
  sair(): Promise<void>;                                // apaga o token mesmo se a API falhar
}
class AcaoPendenteService {
  guardar(acao: { rota: string; acao?: string }): void;
  continuar(): Promise<void>;                           // vai para a rota, com a ação no estado da navegação, ou /jogos
}
const exigeLogin: CanActivateFn;                        // guarda a rota e manda para /entrar
function mensagemDe(erro: unknown): string;             // ErroDaApi.mensagem ou 'Sem conexão. Tente de novo.'
```

- [x] **Passo 1: escrever os testes que falham**

- `quem não está logado e abre Perfil vai para /entrar, e depois volta para Perfil (RN-02)`. O mesmo para Minhas partidas. Jogos abre sem login.
- `a ação continua sozinha (D-31)`: com `{ rota: '/partida/1', acao: 'pedir' }`, `continuar()` navega para `/partida/1` com `{ acao: 'pedir' }` no estado da navegação, fora do endereço, e limpa o que guardou.
- `uma ação guardada há mais de 1 hora é esquecida`, e `só aceita rota do próprio site`: `'https://outro.com'` e `'//outro.com'` viram `/jogos`.
- `o token vai só para a API do Voleka`: com cabeçalho para `environment.apiUrl`, sem cabeçalho para outro endereço.
- `resposta 401 encerra a sessão` e `falha de rede não encerra a sessão`.
- `com o armazenamento do navegador bloqueado, o app abre sem login`, em vez de quebrar.

- [x] **Passo 2: rodar e ver falhar.** `npm run test:ci -w @voleka/web`
- [x] **Passo 3: implementar.** Token e ação ficam no `localStorage` (`vk.token` e `vk.acao`). Como o token fica ao alcance de scripts, o `_headers` trava de onde eles podem vir:

```
/*
  Content-Security-Policy: default-src 'self'; script-src 'self' https://accounts.google.com/gsi/client; style-src 'self' 'unsafe-inline' https://accounts.google.com/gsi/style; frame-src https://accounts.google.com/gsi/; connect-src 'self' https://organiza-volei.onrender.com https://accounts.google.com/gsi/; img-src 'self' data: https://*.googleusercontent.com; base-uri 'self'; form-action 'self'; frame-ancestors 'none'; object-src 'none'
  Cross-Origin-Opener-Policy: same-origin-allow-popups
  Referrer-Policy: strict-origin-when-cross-origin
  X-Content-Type-Options: nosniff
```

  No `angular.json`, `optimization.styles.inlineCritical: false`, porque o CSS embutido usa um `onload` que essa política bloqueia.

- [x] **Passo 4: rodar e ver passar**, com `npm run build -w @voleka/web` e `apps/web/www/_headers` existindo.
- [x] **Passo 5: commit.** `Site: sessão, rotas com login e ação que continua sozinha (D-31)`

---

### Tarefa 8: Site: telas de entrar, código e cadastro

**Arquivos:**
- Criar em `apps/web/src/app/`: `compartilhado/{botao,campo}/`, `funcionalidades/entrar/{entrar.page,codigo.page,cadastro.page,botao-google.component,pode-usar-google,login-em-andamento.service}.ts`, `funcionalidades/termos/{termos.page,privacidade.page,versao}.ts`, com os testes ao lado
- Modificar: `app.routes.ts` (as novas rotas ficam fora das abas), `environments/*.ts` (`googleClientId`)

**Interfaces:**
- Consome: `ApiService`, `SessaoService`, `AcaoPendenteService`, e o resultado da Tarefa 1.
- Produz: `podeUsarGoogle(userAgent: string, standalone: boolean): boolean` e `LoginEmAndamentoService` (`vk.login` no `localStorage`, com e-mail, hora do pedido e token de cadastro, válido por 30 minutos).

- [x] **Passo 1: escrever os testes que falham**

- `recarregar a tela do código mantém o e-mail` e o tempo que falta para "Enviar de novo".
- `o código é enviado sozinho ao completar 6 números`, uma vez só. O campo tem `inputmode="numeric"` e `autocomplete="one-time-code"`.
- `código errado mostra a mensagem, limpa o campo e mantém a pessoa na tela`.
- `"Enviar de novo" só libera depois de 60 segundos`.
- `CONFIRME_POR_CODIGO leva para o e-mail, com a mensagem`.
- `quem já tem conta continua a ação, e quem não tem vai para o cadastro com o nome do Google preenchido`.
- `o botão "Criar conta" trava enquanto envia` e `exige o aceite`.
- `MENOR_DE_18 mostra a mensagem, e a pessoa não entra`.
- `podeUsarGoogle`: um caso para cada linha da tabela da Tarefa 1. Onde é `false`, o botão não aparece, e a tela abre direto no e-mail.
- `se o script do Google não carrega, a tela continua funcionando com o e-mail`.
- `quem já está logado e abre /entrar vai para /jogos`.

- [x] **Passo 2: rodar e ver falhar.**
- [x] **Passo 3: implementar** com os textos da seção Telas. A data de nascimento usa três campos numéricos (dia, mês e ano), porque o calendário do celular começa no ano atual. A política provisória diz: o que é coletado, para quê, quem vê o telefone (RN-04), que os servidores ficam nos EUA, que o e-mail passa pelo Brevo, que as cópias duram 30 dias e que, até existir o botão de excluir (funcionalidade 13), a exclusão é pedida pelo e-mail do Voleka.
- [x] **Passo 4: rodar e ver passar**, e fazer o caminho inteiro no Chrome, com a API e o Mailpit locais, em 360 px de largura.
- [x] **Passo 5: commit.** `Site: telas de entrar, código, cadastro e termos`

---

### Tarefa 9: Site: perfil

**Arquivos:**
- Modificar: `apps/web/src/app/funcionalidades/perfil/perfil.page.ts`; criar `perfil.page.spec.ts` e `compartilhado/formatos.ts`

**Interfaces:**
- Consome: `SessaoService`, `ApiService`, `vk-situacao`.

- [x] **Passo 1: escrever os testes que falham**

- `mostra nome, telefone, e-mail, nascimento e altura`: `178` → `'1,78 m'`, sem altura → `'Não informada'`, `'+5549999999999'` → `'(49) 99999-9999'` e `'1995-05-10'` → `'10/05/1995'`, sem mudar de dia pelo fuso.
- `edita só nome, telefone e altura (RN-105)`. E-mail e nascimento não têm campo.
- `cancelar desfaz o que foi digitado`, e `erro da API mantém o que foi digitado`.
- `o selo root só aparece para o root (RN-119)`.
- `sair volta para Jogos, e Perfil pede login de novo`.

- [x] **Passo 2: rodar e ver falhar. Passo 3: implementar. Passo 4: rodar e ver passar.**
- [x] **Passo 5: commit.** `Site: perfil com edição e saída`

---

### Tarefa 10: Publicar e testar nos celulares

**Arquivos:**
- Apagar: `apps/web/public/teste-google.html`
- Modificar: `docs/publicacao.md`, `docs/15-plano-de-desenvolvimento.md`

- [ ] **Passo 1 (dono do produto): criar a conta no Brevo**

Com o e-mail do Voleka, plano grátis. Confirmar o remetente, criar uma chave em *SMTP & API → API Keys* e, em *Security → Authorized IPs*, deixar **desligado** o bloqueio de IPs desconhecidos: o IP do Render muda, e o login por e-mail pararia sem aviso. Antes do domínio próprio (D-73), o Brevo troca o remetente por um endereço dele, e o código pode cair no spam.

- [ ] **Passo 2 (dono do produto): variáveis no Render, antes do merge**

`LOGIN_SEGREDO` (`openssl rand -hex 32`), `GOOGLE_CLIENT_ID`, `BREVO_CHAVE`, `EMAIL_REMETENTE` e `EMAILS_ROOT` (o e-mail com que o dono do produto vai entrar). Sem elas, a versão nova não sobe, e a antiga continua no ar. A conta do root deve ter a verificação em duas etapas ligada: quem entra no e-mail entra como root.

- [ ] **Passo 3: aprovação das telas.** Prints de cada tela em 360 px e 412 px para o dono do produto aprovar.
- [ ] **Passo 4: pull request, revisão e merge** com o check `verificar`.
- [ ] **Passo 5: conferir em produção**

- O cabeçalho `Content-Security-Policy` chega, e o console não mostra bloqueios ao entrar com o Google.
- O limite por IP não é enganado: dois pedidos de código com `CF-Connecting-IP` inventados e diferentes. No Supabase, `select count(distinct hash_do_ip) from codigos_de_login where criado_em > now() - interval '5 minutes'` → `1`.
- Os registros do Render não têm e-mail, telefone nem código.
- A cópia do banco do dia seguinte roda e inclui `pessoas`.

- [ ] **Passo 6: testar no Android e no iPhone, com o link aberto pelo WhatsApp**

Criar conta com Google; criar conta com código, saindo para o app de e-mail e voltando; abrir Perfil sem login e voltar para ele depois de entrar; entrar de novo no app da tela inicial do iPhone. O dono do produto entra e vê o selo **root**.

- [ ] **Passo 7: documentos e commit.** Variáveis e serviços novos em `docs/publicacao.md`, e a funcionalidade 1 marcada como pronta no documento 15.

## Fora deste plano

- **Excluir a conta** (RN-106): funcionalidade 13. Até lá, por pedido ao e-mail do Voleka.
- **Notificações no perfil:** funcionalidade 4.
- **Alerta de 80% da cota de e-mail** (documento 14, seção 5.6): funcionalidade 4, quando houver outros e-mails. Agora só existe o código, limitado a 200 por dia.
- **Poderes do root:** cada um com a funcionalidade que ele controla (D-87).
- **Termos e política finais** (P-07) e **domínio próprio** (D-73): funcionalidade 14.
