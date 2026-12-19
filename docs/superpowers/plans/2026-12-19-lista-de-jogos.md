# Lista de jogos — Plano de Implementação

> **Para agentes:** SUB-SKILL OBRIGATÓRIA: use superpowers:subagent-driven-development ou superpowers:executing-plans para executar este plano tarefa por tarefa. Os passos usam caixas de seleção (`- [ ]`) para acompanhar o progresso.

**Objetivo:** a aba Jogos mostra as partidas públicas que ainda vão acontecer em Chapecó, com filtros, para qualquer pessoa, com ou sem login.

**Arquitetura:** o domínio ganha o `FiltroDeJogos` e as regras dele (dia, horário e nível). O caso de uso `ListarJogos` pede ao repositório só o que passa no filtro. A rota `GET /partidas` não olha quem está pedindo e por isso nunca carrega nome nem orientação. No site, os filtros ficam no endereço (`/jogos?modalidade=areia&dia=hoje`), e a tela só lê o endereço.

**Tecnologias:** as que já existem. Nenhuma biblioteca nova.

**Especificação:** [documento 05](../../05-fluxo-entrar-na-partida.md) (seção 4), [documento 02](../../02-regras-de-negocio.md) (seção 7), regras RN-02, RN-06, RN-09, RN-12, RN-53 a RN-57, RN-107 e RN-115.

## Decisões tomadas para este plano

Todas são **[ESCOLHA DO CLAUDE]** e o dono do produto pode mudar.

| # | Decisão | Motivo |
|---|---|---|
| D-96 | **Os limites dos filtros:** manhã é antes das 12h, tarde é das 12h às 17h59 e noite é a partir das 18h, pelo horário em que o jogo começa. "Próximos 7 dias" vai de hoje até o mesmo dia da semana que vem | O jogo das 18h é o da noite para quem trabalha. No sábado, a pessoa quer ver também o sábado seguinte |
| D-97 | **Partida de nível livre aparece em todo filtro de nível** | Ela aceita todos (RN-09) |
| D-98 | **Os filtros ficam no endereço da página** | Abrir uma partida e voltar mantém os filtros, e dá para mandar a lista já filtrada no grupo |

**Fica para depois, na ordem do documento 15:** "Lotada — entrar na lista de espera" vira ação na funcionalidade 7 (até lá o cartão diz só "Lotada"), e o aviso "2 coisas precisam de você" é da 13.

## Telas

```
JOGOS  /jogos                        FILTROS ABERTOS                 SEM RESULTADO
┌──────────────────────┐            ┌──────────────────────┐        ┌──────────────────────┐
│ Voleka               │            │ Jogos                │        │ Jogos                │
│ Jogos                │            │ [Filtros ▴]          │        │ [Filtros (2)]        │
│ [Filtros (2)]        │            │ Dia                  │        │ (Areia ×)(Hoje ×)    │
│ (Areia ×)(Hoje ×)    │            │ (Hoje)(Amanhã)       │        │                      │
│ ┌──────────────────┐ │            │ (Próximos 7 dias)    │        │ Nenhum jogo com vaga │
│ │ cartão da partida│ │            │ (Escolher data)      │        │ para esses filtros   │
│ └──────────────────┘ │            │ Horário              │        │ [Limpar filtros]     │
│ ┌──────────────────┐ │            │ (Manhã)(Tarde)(Noite)│        │                      │
│ │ cartão da partida│ │            │ Modalidade  (…)      │        │ Organiza um jogo?    │
│ └──────────────────┘ │            │ Categoria   (…)      │        │ Criar partida        │
│ Organiza um jogo?    │            │ Nível       (…)      │        │                      │
│ Criar partida        │            │ [Ver jogos]          │        │                      │
└──────────────────────┘            └──────────────────────┘        └──────────────────────┘
```

Uma escolha por filtro. Tocar de novo na opção marcada desmarca. A lista muda na hora, e **Ver jogos** só fecha os filtros.

## Restrições globais

Valem as [restrições do plano de conta e login](2026-12-19-conta-e-login.md#restrições-globais) e as [de criar partida](2026-12-19-criar-partida.md#restrições-globais), com estas a mais:

- **A partida privada nunca aparece na lista** (RN-12), nem na resposta da API.
- **A resposta da lista não tem nome, posição nem orientação**, para ninguém, nem para quem está logado.
- Branch: `funcionalidade/lista-de-jogos`, a partir de `funcionalidade/criar-partida` enquanto ela não estiver na `main`.

## Pontos de atenção na revisão

1. **Partida privada vazando** pela lista ou por um filtro.
2. **Hoje e amanhã perto da meia-noite:** às 22h de Chapecó já é outro dia em UTC. Teste na Tarefa 1.
3. **Endereço com filtro que não existe** (link antigo ou digitado): a tela ignora o valor estranho e mostra a lista. Teste na Tarefa 3.
4. **Trocar de filtro rápido:** a resposta atrasada do filtro anterior não aparece por cima da nova. Teste na Tarefa 3.
5. **Voltar da partida para a lista** mantém os filtros. Teste na Tarefa 3.

---

### Tarefa 1: Domínio: filtro de jogos

**Arquivos:** criar `apps/api/src/dominio/partida/filtro-de-jogos.ts` e `apps/api/src/dominio/tempo/dia-em-chapeco.ts`, com os testes.

**Interfaces — produz:**

```ts
type DiaDoFiltro = 'hoje' | 'amanha' | '7dias' | { data: string };   // AAAA-MM-DD
type Periodo = 'manha' | 'tarde' | 'noite';
interface FiltroDeJogos {
  modalidade: Modalidade | null; categoria: Categoria | null; nivel: Nivel | null;
  dia: DiaDoFiltro | null; periodo: Periodo | null;
}
interface Intervalo { de: Date; ate: Date }                              // ate não entra
function intervaloDo(dia: DiaDoFiltro, agora: Date): Intervalo;          // HORARIO_INVALIDO se a data não existe
const HORAS_DO_PERIODO: Record<Periodo, { de: number; ate: number }>;    // 0-12, 12-18, 18-24
function apareceNaLista(partida: Partida, filtro: FiltroDeJogos, agora: Date): boolean; // RN-09, RN-12, RN-54, RN-55
function diaEmChapeco(instante: Date): string;                           // 'AAAA-MM-DD'
```

- [x] **Passo 1: testes que falham**
  - `RN-55`: aparecem aberta, confirmada, aguardando e lotada. Não aparecem a privada nem a que já começou (no minuto do início ela já saiu).
  - `RN-09`: faixa iniciante a intermediário aparece em iniciante e intermediário, e não em avançado. Livre aparece nos três (D-97).
  - `RN-54`: modalidade e categoria iguais. Jogo às 11h59 é manhã, 12h é tarde, 17h59 é tarde, 18h é noite.
  - `hoje` às 22h30 de Chapecó (já amanhã em UTC) ainda é hoje. `amanha` na virada do mês e do ano. `7dias` num sábado inclui o sábado seguinte até 23h59, e não o domingo depois.
- [x] **Passo 2: ver falhar. Passo 3: implementar. Passo 4: ver passar.**
- [x] **Passo 5: commit.** `Jogos: regras do filtro`

### Tarefa 2: API: buscar e listar

**Arquivos:** modificar `aplicacao/portas/partidas.ts`, `adaptadores/saida/postgres/partidas-postgres.ts`, `partidas.controller.ts`, `para-partida-da-api.ts`, `modulos/partida.module.ts`, `packages/contratos/src/partida.ts`, `test/fakes/partidas-em-memoria.ts`. Criar `aplicacao/partida/listar-jogos.ts` e `adaptadores/entrada/http/ler-filtro.ts`.

**Interfaces — produz:**

```ts
// contratos
interface ResumoDaPartida { /* os campos de PartidaDaApi que todos veem */ }
interface PartidaDaApi extends ResumoDaPartida { souAdmin; souConfirmado; organizador; confirmados; orientacoes }
// porta Partidas
jogos(filtro: FiltroDeJogos, agora: Date, limite: number): Promise<Partida[]>;   // da mais perto para a mais longe
// rota, sem login: GET /partidas?modalidade&categoria&nivel&dia&periodo → ResumoDaPartida[] (até 100)
```

- [x] **Passo 1: testes que falham**
  - Integração: com as mesmas partidas, o Postgres devolve o mesmo que `apareceNaLista`, para cada valor de cada filtro e para combinações. Ordem por início. Respeita o limite.
  - Ponta a ponta: sem login responde 200. A partida privada não aparece. O texto inteiro da resposta não tem nome, posição nem orientação, mesmo com login. Filtro com valor que não existe responde 400, e valor repetido também.
- [x] **Passo 2: ver falhar. Passo 3: implementar. Passo 4: ver passar.**
- [x] **Passo 5: commit.** `Jogos: buscar com filtros`

### Tarefa 3: Site: aba Jogos

**Arquivos:** criar `funcionalidades/jogos/{filtros.component,filtros}.ts` e os testes. Modificar `jogos.page.ts`, `cartao-da-partida.component.ts` (jeito de jogar quando pede posição), `api.service.ts`, `compartilhado/carregamento/carregamento.ts` (a resposta atrasada não vale).

- [x] **Passo 1: testes que falham**
  - Mostra os cartões da API, na ordem, sem login. Lotada diz "Lotada". Com posições, o cartão diz o jeito de jogar.
  - Escolher Areia muda o endereço para `?modalidade=areia` e busca com o filtro. Tocar de novo limpa. O botão conta os filtros, e o "×" tira um.
  - Escolher data mostra o campo de data e busca com `dia=AAAA-MM-DD`.
  - Abrir uma partida e voltar mantém os filtros. Valor estranho no endereço é ignorado.
  - A resposta atrasada do filtro anterior não troca a lista.
  - Sem resultado com filtros: "Nenhum jogo com vaga para esses filtros", **Limpar filtros** e o convite. Sem nenhum jogo e sem filtro: "Ainda não há jogos marcados." e o convite.
  - Sem conexão: **Tentar de novo**.
- [x] **Passo 2: ver falhar. Passo 3: implementar. Passo 4: ver passar**, e fazer o caminho no Chrome em 360 px.
- [x] **Passo 5: commit.** `Site: lista de jogos com filtros`

### Tarefa 4: Revisão e publicação

- [ ] **Passo 1:** revisão final por um revisor novo, e uma rodada de correções com teste.
- [ ] **Passo 2 (dono do produto):** ver os prints e aprovar.
- [ ] **Passo 3 (dono do produto):** merge, depois do merge de criar partida.
- [ ] **Passo 4:** conferir em produção que a partida privada não aparece, e marcar como pronta no documento 15.
