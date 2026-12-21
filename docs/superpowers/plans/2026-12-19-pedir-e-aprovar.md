# Pedir para participar e aprovar — Plano de Implementação

> **Para agentes:** SUB-SKILL OBRIGATÓRIA: use superpowers:subagent-driven-development ou superpowers:executing-plans para executar este plano tarefa por tarefa. Os passos usam caixas de seleção (`- [ ]`) para acompanhar o progresso.

**Objetivo:** o avulso pede para participar pelo celular, quem organiza recebe o aviso por notificação e e-mail e aprova ou recusa, e o avulso é avisado e fica confirmado ou na lista de espera.

**Arquitetura:** cada pessoa tem no máximo uma participação por partida, e a participação muda de situação. As regras ficam em `dominio/participacao`, sem banco. Toda mudança trava a linha da partida (documento 14, seção 5.8). Os avisos são tarefas agendadas gravadas na mesma transação da mudança: elas só guardam ids, e o texto é montado na hora do envio. O e-mail e a notificação são tarefas separadas, para a falha de um não repetir o outro.

**Tecnologias:** as que já existem, mais a biblioteca `web-push` 4 (MPL-2.0) na API. No site, o `SwPush` do Angular, que já vem com o service worker.

**Especificação:** [documento 05](../../05-fluxo-entrar-na-partida.md) (seções 5 a 9), [documento 06](../../06-fluxo-aprovar-pedidos.md), [documento 12](../../12-fluxo-minhas-partidas.md) (seção 5), [documento 14](../../14-requisitos-tecnicos.md) (5.5, 5.6, 5.8 e 5.9), regras RN-04, RN-18, RN-28 a RN-34, RN-52, RN-62, RN-63, RN-66, RN-69 a RN-73 e RN-108 a RN-111.

## Decisões tomadas para este plano

Todas são **[ESCOLHA DO CLAUDE]** e o dono do produto pode mudar.

| # | Decisão | Motivo |
|---|---|---|
| D-99 | **Os avisos saem pelo relógio, em até 1 minuto** | O relógio já roda a cada minuto, tenta de novo quando falha e não perde aviso se o servidor reiniciar. Enviar na hora seria um segundo caminho para o mesmo trabalho |
| D-100 | **No máximo 100 e-mails de aviso em 24 horas.** Acima disso, o e-mail tenta de novo a cada hora, até o jogo começar. A notificação sai sempre | O Brevo dá 300 por dia, e o login pode usar 200. Um dia cheio de avisos não pode impedir ninguém de entrar |
| D-101 | **Até a funcionalidade 12, o histórico mostra só os jogos cumpridos**: os que terminaram com o mínimo de confirmados | Ninguém consegue marcar falta ainda. Mostrar "0 faltas" seria afirmar o que o app não sabe |
| D-102 | **A mensagem do pedido tem até 200 letras, e cada pessoa faz até 20 pedidos em 24 horas, sendo até 3 na mesma partida** (RN-122) | É uma mensagem curta, e o limite impede que alguém gaste os e-mails do dia |
| D-103 | **Quem organiza não pede na própria partida** | Quem criou sem marcar "vou jogar" entra pela edição, na funcionalidade 11 |
| D-104 | **Sair da conta apaga a inscrição de notificação daquele aparelho** | O próximo a usar o celular não pode receber os avisos de outra pessoa |

**Fica para depois, na ordem do documento 15:** fixos e co-organizadores (5), a trava de uma partida por horário, RN-35 e RN-37 (6), as ofertas da lista de espera (7), desistir e remover (9), faltas no histórico (12) e "Precisa de você" (13). Quem está na lista de espera já vê o lugar e já pode sair (RN-72 e RN-73).

## Telas

```
PÁGINA DA PARTIDA (avulso)     PEDIR  /p/:codigo/pedir        DEPOIS DE PEDIR
┌──────────────────────┐      ┌──────────────────────┐      ┌──────────────────────┐
│ … dados do jogo …    │      │ ← Pedir para         │      │ Aguardando aprovação │
│                      │      │   participar         │      │ Você pediu às 18h02. │
│ [Pedir para          │      │ O organizador vai ver│      │ [Cancelar pedido]    │
│  participar]         │      │ seu nome, telefone e │      │                      │
│ fixo no pé da tela   │      │ histórico.           │      │ Quer ser avisado     │
└──────────────────────┘      │ Posição (…)(…)(…)    │      │ quando o organizador │
                              │ Quer dizer algo?     │      │ responder?           │
                              │ [ Enviar pedido ]    │      │ [Permitir][Agora não]│
                              └──────────────────────┘      └──────────────────────┘

PEDIDOS  /p/:codigo/pedidos    DETALHE  …/pedidos/:pessoa     RECUSAR (na mesma tela)
┌──────────────────────┐      ┌──────────────────────┐      ┌──────────────────────┐
│ ← Pedidos (5)        │      │ ← Carla Dias         │      │ Recusar Carla?       │
│ 3 vagas livres       │      │ Pediu às 18h10       │      │ Carla não poderá     │
│ [x] Ana  18h02       │      │ Jogo em qualquer     │      │ pedir de novo nesta  │
│     Levantador       │      │ "sou amiga do Bruno" │      │ partida.             │
│     12 jogos         │      │ 8 jogos pelo app     │      │ (•) Sem motivo       │
│ [x] Bruno 18h05  💬  │      │ [Conversar no        │      │ ( ) Time já fechado  │
│ [Aprovar             │      │  WhatsApp]           │      │ ( ) Nível diferente  │
│  selecionados (2)]   │      │ [Aprovar] [Recusar]  │      │ [Recusar] [Voltar]   │
└──────────────────────┘      └──────────────────────┘      └──────────────────────┘
```

Aprovar vários pede confirmação com o resultado: "3 ficam confirmados e 2 vão para a lista de espera." Aprovar um só não pede.

## Restrições globais

Valem as [restrições do plano de conta e login](2026-12-19-conta-e-login.md#restrições-globais) e as [de criar partida](2026-12-19-criar-partida.md#restrições-globais), com estas a mais:

- **Telefone, mensagem e histórico só saem na rota de pedidos**, e só para admin da partida (RN-04 e RN-52). Nunca em `PartidaDaApi`.
- **As tarefas de aviso guardam só ids.** Nome, e-mail, telefone e mensagem nunca vão para `tarefas_agendadas`, para os registros nem para `ultimo_erro`.
- **O servidor só envia notificação para os serviços dos navegadores:** endereço `https` em `fcm.googleapis.com`, `*.push.services.mozilla.com`, `*.push.apple.com` ou `*.notify.windows.com`. O endereço vem do celular, e sem essa lista alguém faria o servidor chamar qualquer site.
- `VAPID_PUBLICA` e `VAPID_PRIVADA` são variáveis de ambiente opcionais. Sem elas, a API sobe normalmente e o site não oferece notificação.
- Branch: `funcionalidade/pedir-para-participar`, a partir de `funcionalidade/lista-de-jogos` enquanto ela não estiver na `main`.

## Pontos de atenção na revisão

1. **Duas aprovações ao mesmo tempo para a última vaga:** só uma pessoa fica confirmada, a outra vai para a lista de espera. Teste na Tarefa 4, com o Postgres.
2. **Pedido respondido, cancelado ou jogo começado enquanto a lista estava aberta:** nada muda, e a tela diz quem respondeu e quando (RN-71). Testes nas Tarefas 2, 4 e 7.
3. **Telefone ou mensagem aparecendo para quem não é admin.** Teste na Tarefa 4.
4. **Tocar duas vezes em Enviar pedido**, ou a resposta se perder: um pedido só, e um aviso só. Teste na Tarefa 3.
5. **Outra pessoa usando o mesmo celular** recebe a notificação da anterior. Testes nas Tarefas 6 e 8.

---

### Tarefa 1: Domínio: pedir, cancelar e mudar a posição

**Arquivos:** criar `apps/api/src/dominio/participacao/{participacao,pedir}.ts` e os testes; modificar `erro-de-regra.ts`, `filtro-de-erros.ts`.

**Entrega:**

```ts
type SituacaoDaParticipacao = 'pendente' | 'confirmado' | 'espera' | 'recusado' | 'cancelado';
type MotivoDaRecusa = 'time-fechado' | 'nivel' | 'historico';
interface Participacao {
  partidaId: string; pessoaId: string; situacao: SituacaoDaParticipacao;
  posicoes: Posicao[]; mensagem: string | null; pedidoEm: Date | null;
  respondidoPor: string | null; respondidoEm: Date | null; motivo: MotivoDaRecusa | null;
  /** Quando confirmou. */ desde: Date | null;
}
pedir(partida, atual: Participacao | null, pessoaId, { posicoes, mensagem }, agora): Participacao
sair(partida, atual: Participacao | null, agora): Participacao
mudarPosicao(partida, atual: Participacao | null, posicoes, agora): Participacao
```

- [x] **Passo 1: testes.** Com o número da regra no nome:
  - RN-28: quem não participa vira `pendente`, com `pedidoEm = agora`. Mensagem com espaços nas pontas é aparada, vazia vira `null`, e com 201 letras dá `TEXTO_LONGO`.
  - RN-108: sem posição numa partida que pede, `POSICAO_INVALIDA`. No rodízio, a posição recebida é ignorada.
  - RN-33: `recusado` pede de novo e recebe `NAO_PODE_PEDIR_DE_NOVO`. RN-32: `cancelado` pede de novo e vira `pendente` com hora nova.
  - `pendente`, `confirmado` ou `espera` pedindo de novo devolve o mesmo objeto, sem mudar a hora.
  - Admin da partida: `VOCE_ORGANIZA`. Na hora exata do início: `PARTIDA_JA_COMECOU`.
  - `sair`: de `pendente` ou `espera` vai para `cancelado`; `cancelado` devolve o mesmo; `confirmado` e `recusado` dão `PEDIDO_JA_RESPONDIDO`.
  - RN-110: `mudarPosicao` vale para `pendente`, `confirmado` e `espera`; para os outros, `NAO_PARTICIPA`.
- [x] **Passo 2:** rodar e ver falhar. **Passo 3:** implementar. **Passo 4:** ver passar, com lint e arquitetura.
- [x] **Passo 5: commit** `Participação: pedir, sair e mudar a posição`

Mensagens: `NAO_PODE_PEDIR_DE_NOVO` "Você não pode pedir de novo nesta partida." · `VOCE_ORGANIZA` "Você organiza esta partida." · `PARTIDA_JA_COMECOU` "Este jogo já começou." · `PEDIDO_JA_RESPONDIDO` "Seu pedido já foi respondido." · `NAO_PARTICIPA` "Você não está nesta partida." · `MUITOS_PEDIDOS` (429) "Você já fez muitos pedidos hoje. Tente de novo amanhã." · `SO_QUEM_ORGANIZA` (403) "Só quem organiza a partida pode fazer isso."

### Tarefa 2: Domínio: responder e lembrar

**Arquivos:** criar `apps/api/src/dominio/participacao/{responder,lembrete}.ts` e os testes; `apps/api/src/dominio/tempo/madrugada.ts` e o teste.

**Entrega:**

```ts
aprovar(partida: Partida, escolhidas: Participacao[], quem: string, agora: Date): Participacao[]
recusar(partida: Partida, escolhida: Participacao, motivo: MotivoDaRecusa | null, quem: string, agora: Date): Participacao
esperaResposta(participacao: Participacao, partida: Partida, agora: Date): boolean
quandoAvisarDosPedidos(ultimoAviso: Date | null, agora: Date): Date
proximoLembrete(pedidos: Date[], ultimoLembrete: Date | null, inicio: Date): Date | null
foraDaMadrugada(instante: Date): Date
```

- [x] **Passo 1: testes.**
  - RN-62 e RN-30: com 2 vagas e 3 pedidos passados fora de ordem, os 2 mais antigos ficam `confirmado` (com `desde`, `respondidoPor` e `respondidoEm`) e o terceiro vai para `espera`, mantendo `pedidoEm`. Empate de hora se resolve pelo id.
  - Quem não está `pendente` não entra no resultado de `aprovar` e não ocupa vaga.
  - Quem não é admin: `SO_QUEM_ORGANIZA`. Jogo começado: `PARTIDA_JA_COMECOU`. `recusar` quem já foi respondido devolve o mesmo objeto.
  - RN-31: `esperaResposta` é falso a partir do início.
  - RN-63: sem aviso antes, é agora; 5 minutos depois do último, é último + 15 minutos; 20 minutos depois, é agora.
  - RN-70: um pedido das 8h com jogo em 5 dias lembra às 20h; com lembrete às 20h, o próximo é às 20h do dia seguinte; pedido feito 10 horas antes do jogo lembra 2 horas depois; pedido antigo lembra ao entrar nas últimas 24 horas; pedido das 14h lembraria às 2h e sai às 7h; o que cairia depois do início é `null`; depois de lembrado nas últimas 24 horas, só um pedido novo lembra de novo.
  - Madrugada: 22h59 fica, 23h vai para as 7h do dia seguinte, 6h59 vai para as 7h do mesmo dia, 7h fica. Horário de Chapecó.
- [x] **Passo 2:** ver falhar. **Passo 3:** implementar. **Passo 4:** ver passar.
- [x] **Passo 5: commit** `Participação: aprovar, recusar e lembrar`

### Tarefa 3: Banco e caso de uso: pedir

**Arquivos:** migração `0004`; modificar `esquema/{participacoes,partidas}.ts`, `portas/partidas.ts`, `partidas-postgres.ts`, `partida-vista.ts`, `minhas-partidas.ts`, `para-partida-da-api.ts`, `contratos/partida.ts` e os fakes; criar `portas/participacoes.ts`, `participacoes-postgres.ts`, `aplicacao/participacao/{pedir-para-participar,sair-da-partida,mudar-posicao}.ts`, `participacao.controller.ts`.

**Banco:** em `participacoes`, as colunas `mensagem`, `pedido_em`, `respondido_por`, `respondido_em` e `motivo`, `desde` passa a aceitar vazio, e um `check` nas situações. Em `partidas`, `pedidos_avisados_em` e `pedidos_lembrados_em`.

**Porta:**

```ts
interface Participacoes {
  /** Trava a partida até o fim da transação (documento 14, seção 5.8). */
  travarPartida(codigo: string): Promise<Partida | null>;
  da(partidaId: string, pessoaId: string): Promise<Participacao | null>;
  /** Na ordem do pedido. */
  naPartida(partidaId: string, situacoes: readonly SituacaoDaParticipacao[]): Promise<Participacao[]>;
  daPessoa(pessoaId: string, partidaIds: readonly string[]): Promise<Map<string, Participacao>>;
  salvar(participacoes: readonly Participacao[]): Promise<void>;
  quantasPediu(pessoaId: string, desde: Date): Promise<number>;
}
```

**Rotas, todas com login:** `POST /partidas/:codigo/pedido` `{posicoes, mensagem}`, `DELETE /partidas/:codigo/pedido`, `PUT /partidas/:codigo/posicao` `{posicoes}`. As três devolvem `PartidaDaApi`, que ganha:

```ts
/** O lugar de quem está vendo. null sem login, ou se não participa. */
minha: { situacao: 'pendente' | 'confirmado' | 'espera' | 'recusado'; posicoes: Posicao[]; pedidoEm: string | null; lugarNaEspera: number | null } | null;
/** Quantos esperam resposta. null para quem não é admin. */
pedidosPendentes: number | null;
```

- [x] **Passo 1: testes** (unidade com fakes, integração com Postgres e e2e):
  - Pedir guarda e devolve `minha.situacao = 'pendente'`. Pedir duas vezes guarda uma participação e agenda um aviso só. RN-122: o 21º pedido em 24 horas dá `MUITOS_PEDIDOS`.
  - Partida privada aceita pedido pelo link. Código que não existe dá 404. Sem login dá 401.
  - RN-72: `lugarNaEspera` conta pela hora do pedido. RN-31: depois do início, `minha` de um pendente é `null`.
  - **Minhas partidas:** próximas incluem `pendente`, `confirmado` e `espera`. `recusado` e `cancelado` somem. Anteriores, só confirmado ou organizador.
  - A migração mantém as participações já gravadas. Todas as tabelas seguem com RLS.
- [x] **Passo 2:** ver falhar. **Passo 3:** implementar. **Passo 4:** ver passar.
- [x] **Passo 5: commit** `Participação: pedir pela API`

### Tarefa 4: Caso de uso: ver e responder os pedidos

**Arquivos:** criar `aplicacao/participacao/{ver-pedidos,aprovar-pedidos,recusar-pedido}.ts`, `pedidos.controller.ts`; modificar `portas/{pessoas,participacoes}.ts` e os adaptadores, `contratos/participacao.ts`.

**Rotas, só para admin:** `GET /partidas/:codigo/pedidos`, `POST …/pedidos/aprovar` `{pessoas: string[]}`, `POST …/pedidos/recusar` `{pessoa, motivo}`. As três devolvem:

```ts
interface PedidosDaPartida {
  partida: PartidaDaApi;
  pedidos: { pessoa: string; nome: string; telefone: string; pedidoEm: string; posicoes: Posicao[]; mensagem: string | null; jogosCumpridos: number }[];
  /** Só nas respostas de aprovar e recusar: o que aconteceu com cada um dos enviados. */
  respostas: { pessoa: string; nome: string; situacao: 'confirmado' | 'espera' | 'recusado' | 'cancelado'; por: string | null; em: string | null; agora: boolean }[];
}
```

`agora` é falso quando outra resposta, ou o cancelamento, chegou antes (RN-71).

- [x] **Passo 1: testes:**
  - Quem não é admin recebe 403 nas três rotas, e a resposta não tem telefone nem mensagem.
  - RN-62 com 2 vagas e 3 pedidos. RN-18: ao completar o mínimo, a partida fica `confirmada`.
  - RN-71: aprovar quem já foi recusado não muda nada e diz por quem e quando. RN-32: quem cancelou aparece como `cancelado`.
  - D-101: `jogosCumpridos` conta as partidas terminadas, com o mínimo, em que a pessoa estava confirmada.
  - **Postgres:** duas aprovações ao mesmo tempo para a última vaga dão um `confirmado` e um `espera`.
- [x] **Passo 2:** ver falhar. **Passo 3:** implementar. **Passo 4:** ver passar.
- [x] **Passo 5: commit** `Participação: ver e responder pedidos`

### Tarefa 5: Avisos por e-mail

**Arquivos:** criar `aplicacao/avisos/{avisos,montar-aviso,enviar-email-de-aviso,avisar-dos-pedidos,lembrar-dos-pedidos}.ts`, `modulos/avisos.module.ts`; modificar os casos de uso das Tarefas 3 e 4, `portas/fila-de-tarefas.ts`, `relogio.module.ts`.

**Entrega:** `Avisos.avisar(pessoas: string[], aviso: Aviso)`, chamado dentro da transação, agenda uma tarefa `enviar-email-de-aviso` por pessoa. `Aviso` é `{ tipo: 'pedidos' | 'lembrete' | 'confirmado' | 'espera' | 'recusado' | 'partida-confirmada'; partidaId: string }`. O texto sai de `montarAviso`.

| Aviso | Assunto |
|---|---|
| pedidos e lembrete | "3 pedidos esperando resposta em Vôlei de quadra, qui 24/12" (um só: "1 pedido esperando…") |
| confirmado | "Você está confirmado: Vôlei de quadra, qui 24/12, às 20h" |
| espera | "Você entrou na lista de espera: …" |
| recusado | "Seu pedido não foi aceito: …", com o motivo, se houver, e até 3 jogos do mesmo dia |
| partida-confirmada | "Jogo confirmado: …" |

- [x] **Passo 1: testes:**
  - RN-63: dois pedidos antes do relógio passar dão um aviso com "2 pedidos". Um terceiro, 5 minutos depois, sai aos 15 minutos com o total de pendentes. Sem pendentes na hora, não sai nada.
  - RN-70: o lembrete confere o estado na hora, reagenda o próximo e some quando todos foram respondidos.
  - RN-69: as sugestões são públicas, com vaga, no mesmo dia, sem as partidas que a pessoa organiza ou em que já tem participação. Sem nenhuma, só "Ver jogos".
  - RN-18: ao completar o mínimo, quem já estava confirmado recebe "Jogo confirmado", e quem acabou de ser aprovado recebe só o próprio aviso.
  - O aviso confere antes de enviar: quem foi aprovado e já não está confirmado não recebe. Repetir a tarefa depois de um erro envia de novo só aquele e-mail.
  - D-100: no 101º em 24 horas, a tarefa é reagendada para uma hora depois, e some se o jogo já começou.
  - Nome com `<b>` aparece como texto no HTML. `tarefas_agendadas.dados` só tem ids.
- [x] **Passo 2:** ver falhar. **Passo 3:** implementar. **Passo 4:** ver passar, e ver os e-mails no Mailpit.
- [x] **Passo 5: commit** `Avisos: e-mail para quem pede e para quem organiza`

### Tarefa 6: Notificação do site, na API

**Arquivos:** migração `0005` (`inscricoes_de_aviso`: endereço único, pessoa, chaves e data, com RLS); criar `portas/{inscricoes,envio-de-notificacao}.ts`, adaptadores Postgres e `notificacao-web-push.ts`, `aplicacao/avisos/{inscrever-aparelho,enviar-notificacao-de-aviso}.ts`, `avisos.controller.ts`; modificar `configuracao.ts`, `.env.example`, `docs/publicacao.md`.

**Rotas:** `GET /avisos/chave` → `{ chave: string | null }`; com login, `POST /avisos/inscricao` `{endereco, p256dh, auth}` e `DELETE /avisos/inscricao` `{endereco}`.

- [x] **Passo 1: testes:**
  - Inscrever o mesmo aparelho com outra pessoa troca o dono. Uma pessoa não apaga a inscrição de outra.
  - Endereço fora da lista dos navegadores, com `http`, com porta ou com usuário na URL: 400. No máximo 10 aparelhos por pessoa, e o mais antigo sai.
  - 404 ou 410 do serviço apaga a inscrição, sem erro. 500 tenta de novo.
  - Um aparelho que falha não faz o outro receber duas vezes: uma tarefa por aparelho.
  - Sem as chaves VAPID, `chave` é `null` e nenhuma tarefa de notificação é criada. Só uma das duas: a API não sobe.
  - O conteúdo segue o formato do service worker do Angular, e o toque abre a página da partida ou os pedidos.
- [x] **Passo 2:** ver falhar. **Passo 3:** implementar. **Passo 4:** ver passar.
- [x] **Passo 5: commit** `Avisos: notificação do site`

### Tarefa 7: Site: pedir e responder

**Arquivos:** criar `funcionalidades/partida/{acao-da-partida.component,pedir.page}.ts`, `funcionalidades/pedidos/{pedidos.page,pedido.page}.ts`, `compartilhado/partida/posicoes.component.ts` (sai do passo de criar partida); modificar `partida.page`, `cartao-da-partida.component.ts`, `minhas-partidas.page.ts`, `app.routes.ts`, `api.service.ts`.

- [x] **Passo 1: testes:**
  - Cada linha da tabela 5.2 do documento 05 que vale nesta etapa, com o botão e o destino.
  - Sem login, **Quero jogar** passa pelo login e cai na tela do pedido (D-31). Quem já pediu e abre `/pedir` volta para a partida.
  - A posição só aparece quando a partida pede. Enviar sem posição mostra o erro no campo. Tocar duas vezes manda um pedido só.
  - Pedidos: todos marcados, o botão conta os marcados, e a confirmação diz quantos ficam confirmados e quantos vão para a espera, com singular e plural. Sem vaga: "Aprovar para a lista de espera".
  - Depois de responder, a tela mostra o resultado. RN-71: "Bruno já tinha sido aprovado por Ana às 18h20".
  - Recusar mostra o aviso, os motivos com "Sem motivo" marcado, e **Voltar** não manda nada.
  - O link do WhatsApp abre `https://wa.me/55` com o número. Quem não é admin e abre `/pedidos` vê a mensagem da API e o caminho de volta.
  - Minhas partidas: etiquetas Organizador, Confirmado, Pedido pendente e Lista de espera (2º).
- [x] **Passo 2:** ver falhar. **Passo 3:** implementar. **Passo 4:** ver passar, com lint e build.
- [x] **Passo 5:** percorrer no Chrome em 360 px: pedir, aprovar vários, recusar, lista de espera.
- [x] **Passo 6: commit** `Site: pedir para participar e responder pedidos`

### Tarefa 8: Site: permitir notificações

**Arquivos:** criar `nucleo/avisos/avisos.service.ts`, `compartilhado/avisos/convite-de-avisos.component.ts`; modificar `partida.page`, `perfil.page`, `sessao.service.ts`.

- [x] **Passo 1: testes:**
  - Depois do pedido, aparece "Quer ser avisado quando o organizador responder?". **Agora não** esconde até o próximo pedido. Com a permissão já dada, inscreve sem perguntar.
  - No iPhone fora do app da tela inicial, aparece o passo a passo, e não o botão. Sem suporte, sem chave ou com a permissão negada, não aparece convite, e o perfil explica.
  - Sair da conta apaga a inscrição no servidor e no aparelho, mesmo se a API não responder (D-104).
  - No perfil: "Notificações ativadas" ou **Ativar**.
- [x] **Passo 2:** ver falhar. **Passo 3:** implementar. **Passo 4:** ver passar, com lint e build.
- [x] **Passo 5: commit** `Site: permitir notificações`

### Tarefa 9: Revisão e publicação

- [x] **Passo 1:** revisão final por um revisor novo, e uma rodada de correções com teste.
- [ ] **Passo 2 (dono do produto):** ver os prints e aprovar.
- [ ] **Passo 3 (dono do produto):** gerar as chaves VAPID e colocar no Render, seguindo `docs/publicacao.md`.
- [ ] **Passo 4 (dono do produto):** merge, depois da lista de jogos, e teste no Android e no iPhone, com notificação e e-mail.
- [ ] **Passo 5:** conferir em produção e marcar como pronta no documento 15.
