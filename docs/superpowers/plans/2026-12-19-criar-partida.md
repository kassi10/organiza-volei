# Criar partida e página da partida — Plano de Implementação

> **Para agentes:** SUB-SKILL OBRIGATÓRIA: use superpowers:subagent-driven-development ou superpowers:executing-plans para executar este plano tarefa por tarefa. Os passos usam caixas de seleção (`- [ ]`) para acompanhar o progresso.

**Objetivo:** o organizador cria a partida pelo celular, em 4 passos curtos, e compartilha o link no grupo. Qualquer pessoa abre a página sem login e vê o formato, o jeito de jogar e as regras combinadas.

**Arquitetura:** o domínio ganha a `Partida` (raiz do agregado), criada por `criarPartida`, que confere todas as regras. A **situação é calculada** a partir dos fatos (confirmados, mínimo, prazos e hora), e não guardada: assim ela nunca fica desatualizada. O caso de uso `VerPartida` decide o que cada pessoa pode ver, e a API nunca manda o que a pessoa não pode ver. No site, o rascunho da partida fica no aparelho até a criação.

**Tecnologias:** as que já existem. Nenhuma biblioteca nova.

**Especificação:** [documento 04](../../04-fluxo-criar-partida.md) (seções 1 a 6), [documento 05](../../05-fluxo-entrar-na-partida.md) (seção 5.1), [documento 14](../../14-requisitos-tecnicos.md) (seções 5.2, 5.8, 5.9 e 5.13), regras RN-01, RN-06, RN-09 a RN-14, RN-18, RN-23, RN-56, RN-57, RN-59, RN-60, RN-107 a RN-109, RN-111, RN-113 e RN-115 a RN-117, decisões D-21 a D-26, D-76 e D-80 a D-83.

## Decisões tomadas para este plano

Todas são **[ESCOLHA DO CLAUDE]** e o dono do produto pode mudar.

| # | Decisão | Motivo |
|---|---|---|
| D-91 | **Limites dos campos:** duração de 30 minutos a 8 horas, de 2 a 40 vagas, mínimo a partir de 2, jogo em até 1 ano, preço até R$ 1.000. Nome da quadra até 80 letras, endereço até 200, outras regras até 500 e orientações até 1.000. Cada pessoa cria no máximo 20 partidas em 24 horas | Pega erro de digitação, como o ano 2062, e impede que alguém encha o banco grátis de partidas falsas |
| D-92 | **Os admins também veem as orientações**, mesmo quando não jogam | Quem escreveu precisa conferir o que escreveu. A regra dizia só os confirmados |
| D-93 | **O endereço é opcional** quando a pessoa informa o nome da quadra. O link "Abrir no mapa" procura pelo endereço, ou pelo nome da quadra em Chapecó | Quem é do grupo conhece a quadra pelo nome, e parar para procurar o endereço atrasa a criação |
| D-94 | **As páginas das partidas pedem para não aparecer no Google** | A partida privada só chega em quem recebe o link (RN-12) |

Nova regra no documento 02: **RN-121 [DEFINIDO]**, com o texto da D-91. O campo Orientações, na tabela 3.1, passa a dizer "Só os confirmados e os admins veem".

**Fica para depois, na ordem do documento 15:** pedir para participar (4), fixos e co-organizadores (5), conflito de horário da RN-60 (6), lembretes de local a definir da RN-57 (junto com os avisos, na 4) e "Criar de novo" (11). Até a funcionalidade 4, quem não é admin vê a partida sem botão de ação.

## Telas

```
1. O JOGO  ?passo=1          2. QUANDO E ONDE  ?passo=2    3. VAGAS E PRAZOS  ?passo=3
┌──────────────────────┐     ┌──────────────────────┐      ┌──────────────────────┐
│ ← Voleka             │     │ ← Voleka             │      │ ← Voleka             │
│ Passo 1 de 4         │     │ Passo 2 de 4         │      │ Passo 3 de 4         │
│ O jogo               │     │ Quando e onde        │      │ Vagas e prazos       │
│ Modalidade           │     │ Data      [        ] │      │ Total de vagas [12]  │
│ (Quadra)(Areia)(Fut.)│     │ Início    [        ] │      │ Mínimo         [10]  │
│ Categoria            │     │ Duração              │      │ Você vai jogar?      │
│ (Masc.)(Fem.)(Misto) │     │ (1h)(1h30)(2h)(3h)   │      │ (Sim)(Não)           │
│ Nível                │     │ (Outra)              │      │ Sua posição          │
│ (Livre)(Inic.)(Int.) │     │ Já tem quadra        │      │ (Levantador)(…)      │
│ (Avanç.)             │     │ reservada?           │      │ Até quando você      │
│ Formato (6x6)(4x4)   │     │ (Sim)(Não)           │      │ precisa decidir se   │
│ Jeito de jogar       │     │ Nome da quadra       │      │ mantém a quadra?     │
│ (Rodízio)(Levant.)   │     │ [                  ] │      │ (2h)(6h)(12h)(24h)   │
│ (Posições)           │     │ Endereço (opcional)  │      │ (48h)(Outro horário) │
│ Bloqueio conta toque │     │ [                  ] │      │ Até quando podem     │
│ Usa líbero           │     │                      │      │ desistir?  (…)       │
│ Outras regras        │     │                      │      │                      │
│ [Continuar]          │     │ [Voltar] [Continuar] │      │ [Voltar] [Continuar] │
└──────────────────────┘     └──────────────────────┘      └──────────────────────┘

4. DETALHES E REVISÃO  ?passo=4          5. PARTIDA  /p/abc123        6. MINHAS PARTIDAS
   Preço por pessoa (opcional) R$ [ ]       Partida criada!              [Criar partida]
   Orientações (opcional) [          ]      [Compartilhar no grupo]      Próximas
   Visibilidade (Pública)(Privada)          [Copiar link][Copiar msg.]     cartão da partida
   Resumo, com [Alterar] em cada bloco      Situação, dia, local,        Anteriores
   [Voltar] [Criar partida]                 jogo, regras, confirmados      cartão da partida
```

Mensagens de erro, iguais na API e na tela:

| Código do erro | HTTP | Mensagem | Passo |
|---|---|---|---|
| `HORARIO_INVALIDO` | 422 | Confira a data e a hora do jogo. | 2 |
| `HORARIO_PASSADO` | 422 | Esse horário já passou. Escolha outro. | 2 |
| `DATA_LONGE` | 422 | Escolha uma data em até 1 ano. | 2 |
| `DURACAO_INVALIDA` | 422 | A duração vai de 30 minutos a 8 horas. | 2 |
| `QUADRA_INVALIDA` | 422 | Escreva o nome da quadra. | 2 |
| `VAGAS_INVALIDAS` | 422 | O total de vagas vai de 2 a 40. | 3 |
| `MINIMO_INVALIDO` | 422 | O mínimo vai de 2 até o total de vagas. | 3 |
| `POSICAO_INVALIDA` | 422 | Marque sua posição, ou só "Jogo em qualquer". | 3 |
| `PRAZO_PARA_FECHAR_INVALIDO` | 422 | Esse prazo precisa ficar entre agora e o início do jogo. | 3 |
| `PRAZO_PARA_DESISTIR_INVALIDO` | 422 | Esse prazo precisa ficar entre agora e o início do jogo. | 3 |
| `PRECO_INVALIDO` | 422 | Confira o preço, como 20 ou 20,50. | 4 |
| `TEXTO_LONGO` | 422 | Um dos textos ficou longo demais. | 4 |
| `MUITAS_PARTIDAS` | 429 | Você já criou muitas partidas hoje. Tente de novo amanhã. | 4 |
| `PARTIDA_NAO_ENCONTRADA` | 404 | Não achamos essa partida. Confira o link. | — |

## Restrições globais

Valem as [restrições do plano de conta e login](2026-12-19-conta-e-login.md#restrições-globais), com estas a mais:

- **A API só manda o que a pessoa pode ver** (documento 14, seção 5.9). Sem login não vai nenhum nome nem posição (RN-06 e RN-111). Telefone não vai para ninguém (RN-64). Orientações só para confirmados e admins.
- **O horário é sempre o de Chapecó**, qualquer que seja o fuso do celular ou do servidor. O banco guarda em UTC.
- **Código do link:** 10 caracteres sorteados de `abcdefghjkmnpqrstuvwxyz23456789`, sem letras que se confundem.
- **Toda tabela nova com RLS ligada** (já existe um teste que cobra).
- **O site sugere, a API decide.** Os padrões do formulário ficam no site. A API confere tudo de novo.
- Branch: `funcionalidade/criar-partida`, a partir de `funcionalidade/conta-e-login` enquanto o login não estiver na `main`.

## Pontos de atenção na revisão

1. **Sem resposta ao tocar em "Criar partida" e tocar de novo:** uma partida só. Teste na Tarefa 3: `a mesma chave duas vezes ao mesmo tempo cria uma partida só`.
2. **Celular em outro fuso ou servidor em UTC:** jogo às 20h em Chapecó aparece às 20h. Teste na Tarefa 1 e na Tarefa 6.
3. **Rascunho aberto horas depois, com o prazo já vencido:** a pessoa volta ao passo certo, com a mensagem, sem perder o resto. Teste na Tarefa 5: `erro da API leva ao passo do campo`.
4. **Mudar a modalidade depois de preencher:** campos que não existem mais (jeito, bloqueio, líbero, posição) não são enviados. Teste na Tarefa 5.
5. **Nome vazando para quem não entrou:** o corpo da resposta sem login não contém nenhum nome. Teste na Tarefa 4, no texto inteiro da resposta.

---

### Tarefa 1: Domínio: opções do jogo, horário e prazos

**Arquivos:**
- Criar em `apps/api/src/dominio/`: `partida/opcoes.ts`, `partida/posicao.ts`, `partida/textos.ts`, `partida/preco.ts`, `tempo/instante-em-chapeco.ts`, cada um com o seu `.spec.ts`
- Modificar: `comum/erro-de-regra.ts` (códigos da tabela acima), `adaptadores/entrada/http/filtro-de-erros.ts` (404 e 429)

**Interfaces:**
- Produz:

```ts
type Modalidade = 'quadra' | 'areia' | 'futevolei';
type Categoria = 'masculino' | 'feminino' | 'misto';
type Nivel = 'iniciante' | 'intermediario' | 'avancado';
type FaixaDeNivel = { de: Nivel; ate: Nivel } | null;                 // null = livre
type Formato = '2x2' | '4x4' | '5x5' | '6x6';
type JeitoDeJogar = 'rodizio' | 'levantador' | 'posicoes';
type Posicao = 'levantador' | 'resto' | 'ponteiro' | 'central' | 'oposto' | 'libero' | 'qualquer';
interface OpcoesDoJogo {
  modalidade: Modalidade; formato: Formato; jeitoDeJogar: JeitoDeJogar | null;
  bloqueioContaToque: boolean | null; usaLibero: boolean | null;
}
function aceitaFormato(modalidade: Modalidade, formato: Formato): boolean;           // RN-115
function temJeitoDeJogar(modalidade: Modalidade, formato: Formato): boolean;         // RN-113
function pedePosicao(opcoes: OpcoesDoJogo): boolean;                                 // RN-107 e RN-109
function opcoesCoerentes(opcoes: OpcoesDoJogo): boolean;                             // RN-113, RN-115 e RN-116
function posicoesPossiveis(opcoes: OpcoesDoJogo): Posicao[];                         // RN-107 e RN-116
function lerPosicoes(opcoes: OpcoesDoJogo, marcadas: readonly Posicao[]): Posicao[]; // RN-108
function lerPreco(texto: string): number | null;                                     // centavos
function lerTexto(texto: string, limite: number): string | null;                     // vazio → null
function instanteEmChapeco(data: string, hora: string): Date | null;                 // 'AAAA-MM-DD', 'HH:MM'
```

- [x] **Passo 1: escrever os testes que falham**

- `RN-115`: quadra aceita só 6x6 e 4x4; areia aceita os quatro; futevôlei aceita só 2x2 e 4x4.
- `RN-113`: têm jeito de jogar a quadra (6x6 e 4x4) e a areia 5x5 e 6x6. Areia 2x2 e 4x4 e futevôlei não têm.
- `RN-116`: são incoerentes a quadra sem `bloqueioContaToque`, o futevôlei com ele, o rodízio com `usaLibero` e as posições definidas sem `usaLibero`.
- `RN-107`: `levantador` → `['levantador', 'resto', 'qualquer']`. `posicoes` sem líbero → `['levantador', 'ponteiro', 'central', 'oposto', 'qualquer']`. Com líbero, `'libero'` entra antes de `'qualquer'`. Rodízio → `[]`.
- `RN-108`: `['central', 'ponteiro']` é aceito e volta na ordem das opções. `[]`, `['qualquer', 'central']`, `['libero']` sem líbero e `['central', 'central']` → `POSICAO_INVALIDA`. No rodízio, qualquer posição marcada é ignorada e volta `[]`.
- `lerPreco` (RN-10): `'20'` → `2000`, `'20,50'` e `'R$ 20.50'` → `2050`, `''` → `null`. `'0'`, `'-5'`, `'1000,01'`, `'vinte'` → `PRECO_INVALIDO`.
- `lerTexto`: tira espaços das pontas e mantém as quebras de linha. Só espaços → `null`. Acima do limite → `TEXTO_LONGO`.
- `instanteEmChapeco`: `('2026-12-24', '20:00')` → `2026-12-24T23:00:00Z`. `('2026-12-24', '23:30')` → `2026-12-25T02:30:00Z`. `('2018-12-01', '20:00')`, quando havia horário de verão, → `22:00Z`. `'2026-02-30'`, `'24:00'` e `''` → `null`.

- [x] **Passo 2: rodar e ver falhar.** `npm test -w @voleka/api`
- [x] **Passo 3: implementar.** `instanteEmChapeco` descobre a diferença do fuso com `Intl.DateTimeFormat`, sem escrever `-03:00` no código.
- [x] **Passo 4: rodar e ver passar**, com `npm run arquitetura`.
- [x] **Passo 5: commit.** `Partida: opções do jogo, posições e horário de Chapecó`

---

### Tarefa 2: Domínio: criar a partida e saber a situação

**Arquivos:**
- Criar em `apps/api/src/dominio/partida/`: `partida.ts`, `criar-partida.ts`, `situacao.ts`, `prazos.ts`, com os testes

**Interfaces:**
- Consome: tudo da Tarefa 1.
- Produz:

```ts
type Prazo = { horasAntes: number } | { data: string; hora: string };
interface DadosDaPartida extends OpcoesDoJogo {
  categoria: Categoria; nivel: FaixaDeNivel; outrasRegras: string;
  data: string; hora: string; duracaoMin: number; local: { quadra: string; endereco: string } | null;
  vagas: number; minimo: number; organizadorJoga: boolean; posicoes: Posicao[];
  prazoParaFechar: Prazo; prazoParaDesistir: Prazo;
  preco: string; orientacoes: string; publica: boolean;
}
interface Confirmado { pessoaId: string; posicoes: Posicao[]; desde: Date }
interface Partida extends OpcoesDoJogo {
  id: string; codigo: string; organizadorId: string; cidade: 'Chapecó';
  categoria: Categoria; nivel: FaixaDeNivel; outrasRegras: string | null;
  inicio: Date; duracaoMin: number; local: { quadra: string; endereco: string | null } | null;
  vagas: number; minimo: number; prazoParaFechar: Date; prazoParaDesistir: Date;
  precoCentavos: number | null; orientacoes: string | null; publica: boolean;
  criadaEm: Date; confirmados: Confirmado[];
}
type Situacao = 'aberta' | 'confirmada' | 'aguardando' | 'encerrada';  // 'cancelada' chega na funcionalidade 8
function criarPartida(dados: DadosDaPartida, quem: { id: string; codigo: string; organizadorId: string }, agora: Date): Partida;
function situacaoDa(partida: Partida, agora: Date): Situacao;
function vagasRestantes(partida: Partida): number;      // RN-56
function faltamParaOMinimo(partida: Partida): number;   // RN-56
function ehAdmin(partida: Partida, pessoaId: string): boolean;
```

- [x] **Passo 1: escrever os testes que falham**

- `RN-01: quem cria é o organizador`. `RN-60 e RN-23: se vai jogar, começa confirmado, ocupa uma vaga e conta para o mínimo`. Se não vai, a lista de confirmados começa vazia, e `posicoes` é ignorado.
- `RN-109: quem vai jogar numa partida que pede posição precisa marcar`.
- `RN-57: sem quadra, o local fica null`. Quadra em branco → `QUADRA_INVALIDA`. Endereço em branco → `null`.
- Horário: no passado ou igual a agora → `HORARIO_PASSADO`; mais de 1 ano → `DATA_LONGE`; ilegível → `HORARIO_INVALIDO`.
- `RN-121`: duração 29 e 481, vagas 1 e 41, mínimo 1 e maior que as vagas, e números quebrados (`12.5`) são recusados. Os limites exatos são aceitos.
- Prazos: `{ horasAntes: 24 }` → 24 horas antes do início. Com data e hora → aquele instante. Vencido, igual ao início ou depois dele → o código do prazo certo.
- Opções incoerentes → erro comum (`Error`), porque o site nunca manda isso. A rota responde 400 antes.
- `RN-18: com o mínimo, a situação é confirmada`. Mínimo 2 e só o organizador → `aberta`. Prazo para fechar vencido sem o mínimo → `aguardando` (RN-16). No instante do início → `encerrada` (RN-17), mesmo com o mínimo.
- `RN-56`: 12 vagas, mínimo 10 e 1 confirmado → restam 11 e faltam 9. Com o mínimo atingido, faltam 0.

- [x] **Passo 2: rodar e ver falhar. Passo 3: implementar. Passo 4: rodar e ver passar.**
- [x] **Passo 5: commit.** `Partida: criação com todas as regras e situação calculada`

---

### Tarefa 3: Banco: guardar e buscar partidas

**Arquivos:**
- Criar: `adaptadores/saida/postgres/esquema/{partidas,participacoes}.ts`, `migracoes/0003_partidas.sql` (gerada com `--name partidas`), `adaptadores/saida/postgres/partidas-postgres.ts`, `aplicacao/portas/partidas.ts`, `test/fakes/{partidas-em-memoria,partida-de-teste}.ts`, `test/integracao/partidas-postgres.int-spec.ts`
- Modificar: `aplicacao/portas/segredos.ts` e o adaptador (`codigoDoLink(): string`)

**Interfaces:**
- Produz:

```ts
interface Partidas {
  /** null se esta pessoa já usou esta chave. */
  criar(partida: Partida, chave: string): Promise<Partida | null>;
  porChave(organizadorId: string, chave: string): Promise<Partida | null>;
  porCodigo(codigo: string): Promise<Partida | null>;
  /** As que a pessoa organiza ou joga. */
  daPessoa(pessoaId: string, limite: number): Promise<Partida[]>;
  criadasDesde(organizadorId: string, desde: Date): Promise<number>;
}
```

Tabela `partidas`: `codigo` único, `(organizador_id, chave)` único, `nivel_de` e `nivel_ate`, `inicio`, `prazo_para_fechar` e `prazo_para_desistir` em `timestamptz`, `preco_centavos`, `cidade`, e `CHECK (minimo <= vagas)`. Tabela `participacoes`: chave `(partida_id, pessoa_id)`, `situacao` (só `'confirmado'` por enquanto), `posicoes text[]` e `desde`. Índices por `organizador_id`, `participacoes.pessoa_id` e `inicio`. A série da RN-11 não precisa de coluna agora: entra depois como coluna opcional.

- [x] **Passo 1: escrever os testes que falham**

- `a partida volta do banco igual`, com todos os campos preenchidos e com todos os opcionais vazios.
- `a mesma chave duas vezes ao mesmo tempo cria uma partida só`, sem deixar participação solta. Outra pessoa com a mesma chave cria a dela.
- `daPessoa traz as que organiza e as que joga, sem repetir`, da mais recente para a mais antiga.
- `codigoDoLink` tem 10 caracteres do alfabeto, e 1.000 sorteios não repetem.
- O teste de RLS que já existe passa com as tabelas novas.

- [x] **Passo 2: rodar e ver falhar.** `npm run test:integracao -w @voleka/api`
- [x] **Passo 3: implementar. Passo 4: rodar e ver passar.**
- [x] **Passo 5: commit.** `Partida: tabelas e repositório`

---

### Tarefa 4: API: criar, ver e listar as minhas

**Arquivos:**
- Criar: `aplicacao/partida/{criar-partida,ver-partida,minhas-partidas}.ts`, `adaptadores/entrada/http/{partidas.controller,ler-nova-partida,sessao-opcional.guard,para-partida-da-api}.ts`, `modulos/partida.module.ts`, `packages/contratos/src/partida.ts`, `test/e2e/partida.e2e-spec.ts`
- Modificar: `app.module.ts`, `docs/02`, `docs/03`, `docs/04`, `docs/05` e `docs/14`

**Interfaces:**
- Rotas: `POST /partidas` (logado) → 201 `PartidaDaApi`; `GET /partidas/:codigo` (login opcional) → `PartidaDaApi`; `GET /minhas-partidas` (logado) → `{ proximas: PartidaDaApi[]; anteriores: PartidaDaApi[] }`.
- Contratos: os tipos da Tarefa 1, `Prazo`, `NovaPartida` (= `DadosDaPartida` mais `chave: string`, um UUID) e:

```ts
interface PartidaDaApi {
  codigo: string; modalidade; formato; categoria; nivel; jeitoDeJogar; bloqueioContaToque; usaLibero;
  outrasRegras: string | null; inicio: string; duracaoMin: number;
  local: { quadra: string; endereco: string | null } | null;
  vagas: number; minimo: number; quantosConfirmados: number; vagasRestantes: number; faltamParaOMinimo: number;
  situacao: 'aberta' | 'confirmada' | 'aguardando' | 'encerrada'; prazoParaFechar: string; prazoParaDesistir: string;
  precoCentavos: number | null; publica: boolean;
  souAdmin: boolean; souConfirmado: boolean;
  organizador: string | null;                                   // null sem login
  confirmados: { nome: string; posicoes: Posicao[] }[] | null;  // null sem login
  orientacoes: string | null;                                   // só confirmados e admins
}
```

- [x] **Passo 1: escrever os testes que falham**

- `sem login não cria (RN-02)` → 401. `com login cria e a resposta traz o código do link (RN-14)`.
- `repetir a criação com a mesma chave devolve a mesma partida`, com 201 e o mesmo código, também quando as duas chegam ao mesmo tempo.
- `a 21ª partida em 24 horas é recusada (RN-121)` → 429 `MUITAS_PARTIDAS`. Repetir uma chave já usada não conta.
- `sem login, a resposta não tem nome de ninguém (RN-06)`: o texto inteiro da resposta não contém o nome do organizador, e `confirmados`, `organizador` e `orientacoes` são `null`.
- `logado vê os nomes e as posições (RN-111)`, sem orientações. `confirmado vê as orientações`. `admin que não joga vê as orientações (D-92)`.
- `a partida privada abre por quem tem o link (RN-12)`. Código que não existe → 404.
- `token vencido na página da partida` → responde como sem login, e não 401, para o link do WhatsApp sempre abrir.
- `/minhas-partidas`: próximas da mais perto para a mais longe, anteriores da mais recente para a mais antiga, no máximo 50 ao todo. A partida passa para anteriores quando o jogo **termina**, e não quando começa.
- Corpo com tipo errado, modalidade desconhecida, opções incoerentes ou chave que não é UUID → 400, sem repetir o valor na mensagem nem no registro.

- [x] **Passo 2: rodar e ver falhar. Passo 3: implementar. Passo 4: rodar e ver passar**, com lint e arquitetura.
- [x] **Passo 5: commit.** `Partida: criar, ver pelo link e listar as minhas`

---

### Tarefa 5: Site: criar a partida em 4 passos

**Arquivos:**
- Criar em `apps/web/src/app/`: `compartilhado/escolha/escolha.component.ts` (grupo de botões de opção, com uma ou várias marcadas), `funcionalidades/criar-partida/{criar-partida.page,rascunho.service,sugestoes,passo-jogo.component,passo-quando.component,passo-vagas.component,passo-detalhes.component}.ts`, `compartilhado/partida/nomes.ts` (nome de cada opção em português), com os testes
- Modificar: `app.routes.ts` (`/partidas/nova`, com login), `api.service.ts`, `jogos.page.ts` e `minhas-partidas.page.ts` (botão **Criar partida**)

**Interfaces:**
- Consome: `ApiService`, `ArmazenamentoService`, `Formulario`, `vk-campo`, `vk-tela`.
- Produz: `RascunhoService` (`vk.rascunho` no aparelho, com a chave e os dados, válido por 24 horas, apagado ao criar) e `sugestoes.ts`:

```ts
const FORMATOS: Record<Modalidade, Formato[]>;                              // RN-115, o primeiro é o padrão
function vagasSugeridas(formato: Formato): number;                          // RN-115
function minimoSugerido(formato: Formato, vagas: number): number;           // RN-117
function prazoSugerido(inicio: Date, agora: Date): { horasAntes: number } | null;  // RN-59
```

- [ ] **Passo 1: escrever os testes que falham**

- `sugestões`: vagas 12, 10, 8 e 4. Mínimo 10, 8, 6 e 4. Prazo: faltando 24 horas ou mais → 24; menos de 24 → 2; menos de 2 → nenhum.
- `o formato, o jeito, o bloqueio e o líbero só aparecem quando a modalidade pede (RN-113 e RN-116)`, com os padrões: 6x6 na quadra e 2x2 nas outras, bloqueio "não" na quadra e "sim" na areia, líbero "não".
- `mudar a modalidade tira da partida o que não existe mais`: o corpo enviado para futevôlei tem `jeitoDeJogar`, `bloqueioContaToque` e `usaLibero` iguais a `null`, e `posicoes` vazio.
- `mudar o formato atualiza vagas e mínimo`, a não ser que a pessoa já tenha mudado o número.
- `nível`: marcar Iniciante e Avançado marca também Intermediário. Marcar Livre desmarca os outros.
- `Continuar com algo faltando` mostra "Escolha uma opção." no primeiro campo que falta, com o foco nele, e não avança.
- `a pergunta do prazo muda com a quadra (D-24)`, com os textos do documento 04. `as opções de prazo que já passaram ficam desligadas`.
- `recarregar a página mantém o passo e o que foi preenchido`, e o botão voltar do celular volta um passo.
- `erro da API leva ao passo do campo`, com a mensagem, sem perder o resto.
- `sem conexão ao criar, tocar de novo manda a mesma chave`. Depois de criar, o rascunho some e a próxima partida usa outra chave.
- `criada, abre a página da partida` sem deixar o formulário no caminho do botão voltar.

- [ ] **Passo 2: rodar e ver falhar. Passo 3: implementar. Passo 4: rodar e ver passar**, e criar uma partida no Chrome em 360 px.
- [ ] **Passo 5: commit.** `Site: criar partida em 4 passos`

---

### Tarefa 6: Site: página da partida e compartilhar

**Arquivos:**
- Criar: `funcionalidades/partida/{partida.page,mensagem-da-partida,compartilhar.component}.ts`, `compartilhado/partida/cartao-da-partida.component.ts`, `apps/web/public/previa.png` (1200 x 630, com o logo), com os testes
- Modificar: `app.routes.ts` (`/p/:codigo`, sem login), `compartilhado/formatos.ts`, `index.html` (título e imagem da prévia), `public/_headers` (`/p/*` com `X-Robots-Tag: noindex`), `minhas-partidas.page.ts`

**Interfaces:**
- Produz:

```ts
function mensagemDaPartida(partida: PartidaDaApi, link: string): string;          // documento 04, seção 5.3
function formatarDia(iso: string): string;                                        // 'qui, 24/12'
function formatarHorario(iso: string, duracaoMin: number): string;                // '20h às 22h', '19h30 às 21h'
function enderecoDoMapa(local: { quadra: string; endereco: string | null }): string;
```

- [ ] **Passo 1: escrever os testes que falham**

- `mensagemDaPartida` igual aos dois exemplos do documento 04, com e sem local. Sem preço, a linha some. Rodízio completo e areia 2x2 não têm a linha 🎯. Futevôlei sem outras regras não tem a linha 📋. Faltando 0 para o mínimo, a linha diz "12 vagas · time fechado".
- `o horário é o de Chapecó em qualquer fuso`: os testes rodam com `TZ=Asia/Tokyo`, e `2026-12-24T23:00:00Z` vira `'qui, 24/12'` e `'20h às 22h'`. Jogo que passa da meia-noite mostra `'23h à 1h'`.
- `sem login` mostra a quantidade de confirmados e não mostra nomes nem orientações. `logado` mostra o organizador, os nomes e as posições.
- `"Local a definir"` sem link do mapa (RN-57). Com local, o link abre `https://www.google.com/maps/search/?api=1&query=...`, em outra aba.
- `só o admin vê Compartilhar no grupo, Copiar link e Copiar mensagem`. Compartilhar abre `https://wa.me/?text=` com a mensagem. Copiar avisa "Copiado", também para o leitor de tela. Se o navegador não deixar copiar, a mensagem aparece num campo para a pessoa copiar.
- `"Partida criada!" só aparece logo depois de criar`.
- Partida que não existe mostra a mensagem e um botão para Jogos. Sem conexão mostra **Tentar de novo**.
- `Minhas partidas` mostra próximas e anteriores com cartões, e, sem nenhuma, um convite para criar.

- [ ] **Passo 2: rodar e ver falhar. Passo 3: implementar. Passo 4: rodar e ver passar**, e fazer o caminho inteiro no Chrome em 360 px, com e sem login.
- [ ] **Passo 5: commit.** `Site: página da partida e mensagem para o grupo`

---

### Tarefa 7: Revisão, publicação e teste no celular

- [ ] **Passo 1:** revisão final da branch inteira por um revisor novo, e uma rodada de correções com teste.
- [ ] **Passo 2 (dono do produto):** ver os prints das telas e aprovar.
- [ ] **Passo 3 (dono do produto):** abrir o pull request e fazer o merge, depois do merge do login.
- [ ] **Passo 4 (dono do produto):** no celular, criar uma partida, compartilhar num grupo de teste do WhatsApp e abrir o link em outro celular, sem login. Conferir a prévia do link.
- [ ] **Passo 5:** conferir em produção que a resposta sem login não tem nomes, e marcar a funcionalidade como pronta no documento 15.
