# Uma partida por horário — Plano de Implementação

> **Para agentes:** SUB-SKILL OBRIGATÓRIA: use superpowers:subagent-driven-development ou superpowers:executing-plans para executar este plano tarefa por tarefa. Os passos usam caixas de seleção (`- [ ]`) para acompanhar o progresso.

**Objetivo:** ninguém fica confirmado em dois jogos no mesmo horário. Ao ser confirmada num, a pessoa sai sozinha dos pedidos, das listas de espera e dos convites dos outros, e é avisada.

**Arquitetura:** uma consulta traz os jogos em aberto de uma pessoa, e o domínio diz quais se sobrepõem, onde ela já joga e de onde ela sai. Toda mudança no lugar de alguém trava primeiro a linha da pessoa e depois a da partida, como o documento 14 já manda (seção 5.8). Por isso dá para tirar a pessoa das outras partidas sem travar cada uma. Os três jeitos de ficar confirmado usam a mesma função: aprovação, confirmação do fixo e criação da partida.

**Tecnologias:** as que já existem. Nenhuma biblioteca nova.

**Especificação:** regras RN-35 a RN-37 e RN-60, [documento 04](../../04-fluxo-criar-partida.md) (passo 3), [documento 05](../../05-fluxo-entrar-na-partida.md) (seções 5.2, 5.3, 5.4, 6 e 8), [documento 06](../../06-fluxo-aprovar-pedidos.md) (seções 5 e 10), [documento 14](../../14-requisitos-tecnicos.md) (seção 5.8).

## Decisões tomadas para este plano

Todas são **[ESCOLHA DO CLAUDE]** e o dono do produto pode mudar.

| # | Decisão | Motivo |
|---|---|---|
| D-113 | **Duas partidas coladas não são no mesmo horário:** uma que termina às 20h e outra que começa às 20h podem ser jogadas pela mesma pessoa | A regra fala em horários que se sobrepõem. O tempo de deslocamento é decisão da pessoa |
| D-114 | **Organizar sem jogar não ocupa o horário da pessoa** | A RN-35 fala de quem está confirmado. Um organizador pode ter dois jogos na mesma quadra |
| D-115 | **O organizador pode convidar quem já joga em outra partida naquele horário, e o app não conta isso a ele.** A pessoa vê o bloqueio e só pode tocar em **Não vou** | Mostrar isso ao organizador revelaria onde a pessoa vai jogar |
| D-116 | **O aviso da saída vai num envio só:** junto com o da vaga, quando o pedido é aprovado, ou sozinho, quando a própria pessoa confirma ou cria | Os e-mails de aviso são 100 por dia para o app inteiro (D-100) |
| D-117 | **Para o organizador, o pedido de quem foi confirmado em outro jogo aparece só como cancelado** | O motivo diria onde a pessoa vai jogar |

**Fica para depois:** aceitar a oferta de vaga, que é mais um jeito de ficar confirmado, e oferecer à lista de espera a vaga de um convite que acabou assim (7); desistir da partida em que está confirmada (9); mudar o horário de uma partida que já tem gente (11).

## Restrições globais

Valem as [restrições do plano de conta e login](2026-12-19-conta-e-login.md#restrições-globais) e as dos planos seguintes, com estas a mais:

- **Ordem das travas: primeiro as pessoas, na ordem do id, e depois a partida.** Nunca o contrário.
- **A outra partida só aparece para a própria pessoa.** O organizador não vê em que outro jogo alguém está, nem de onde saiu.
- O aviso guarda só ids e códigos de partida.
- Branch: `funcionalidade/uma-partida-por-horario`, a partir de `funcionalidade/fixos-e-co-organizadores` enquanto ela não estiver na `main`.

## Pontos de atenção na revisão

1. **Dois organizadores aprovam a mesma pessoa no mesmo instante**, em partidas no mesmo horário: só uma confirma, e a outra mostra que o pedido foi cancelado. Teste na Tarefa 2, com o Postgres.
2. **Aprovar vários de uma vez enquanto uma das pessoas confirma em outro jogo:** as travas não podem se esperar para sempre. Teste na Tarefa 2.
3. **Um organizador recusa no mesmo instante em que a pessoa é confirmada em outra partida:** a recusa não pode virar cancelamento, porque quem foi recusado não pede de novo (RN-33). Teste na Tarefa 2.
4. **A tela ficou velha:** a pessoa foi confirmada em outro jogo e toca em **Enviar pedido**, ou em **Criar partida**. Testes nas Tarefas 1 e 4.
5. **A partida atravessa a meia-noite**, ou começa quando a outra termina. Teste na Tarefa 1.

---

### Tarefa 1: Domínio: horário e outras partidas

**Arquivos:** criar `apps/api/src/dominio/partida/horario.ts`, `apps/api/src/dominio/participacao/outras.ts` e os `.spec.ts`; modificar `criar-partida.ts` e `erro-de-regra.ts`.

**Produz:**
- `type Horario = Pick<Partida, 'inicio' | 'duracaoMin'>`, `noMesmoHorario(a: Horario, b: Horario): boolean`
- `lerHorario({ data, hora, duracaoMin }, agora): Horario`, tirado de `criarPartida`
- `interface LugarEmPartida { partida: Pick<Partida, 'id' | 'codigo' | 'modalidade' | 'formato' | 'inicio' | 'duracaoMin' | 'prazoParaFechar'>; minha: Participacao }`
- `noHorario(esta: Horario & { id?: string }, lugares, agora): { joga: LugarEmPartida | null; sai: LugarEmPartida[] }`: `joga` é onde a pessoa está confirmada, e `sai` são os pedidos, as listas de espera e os convites que ainda valem.
- `sairPorOutra(minha: Participacao): Participacao`: pedido e lista de espera viram `cancelado`, e convite vira `convite-recusado`.
- Erro `JA_JOGA_NO_HORARIO`: "Você já está confirmado em outra partida nesse horário."

- [x] **Passo 1: testes:** sobrepõe por um minuto, uma dentro da outra, coladas (não), a que atravessa a meia-noite, dias diferentes (não); a própria partida não conta; pedido em jogo que já começou e convite vencido não entram em `sai`.
- [x] **Passo 2:** ver falhar. **Passo 3:** implementar. **Passo 4:** ver passar, com lint e arquitetura.

### Tarefa 2: Banco, casos de uso e avisos

**Arquivos:** criar `aplicacao/participacao/tirar-das-outras.ts`, `aplicacao/partida/ver-meu-horario.ts`; modificar `pessoas-postgres.ts`, `participacoes-postgres.ts`, `minha-participacao.ts`, `pedidos-da-partida.ts`, `convites-da-partida.ts`, `vencer-convite.ts`, `criar-partida.ts`, `partida-vista.ts`, `avisos.ts`, `montar-aviso.ts`, os envios e os repositórios em memória.

**Produz:**
- `Pessoas.travar(ids: readonly string[]): Promise<void>`, sempre na ordem do id.
- `Participacoes.emAberto(pessoaIds, agora): Promise<LugarEmPartida[]>`: confirmado, pendente, espera ou convidado em partidas que ainda não terminaram, da mais perto para a mais longe.
- `outrasNoHorario(participacoes, partida, pessoaIds, agora): Promise<Map<string, NoHorario>>`, uma consulta para todas as pessoas, e `tirarDasOutras(participacoes, horario): Promise<string[]>`: os códigos de onde a pessoa saiu.
- Pedir, confirmar como fixo e criar jogando recusam com `JA_JOGA_NO_HORARIO`. Aprovar quem já joga em outra cancela o pedido.
- Convidar, cancelar convite, vencer convite, aprovar e recusar também travam a pessoa.
- `Aviso` ganha `saiuDe?: string[]`, e o tipo novo `saiu-das-outras`.
- `PartidaVista.outroJogo: LugarEmPartida | null` e `vaiSairDe: LugarEmPartida[]`, só para quem pode entrar: quem está fora, ou foi convidado.
- `VerMeuHorario.executar(pessoaId, { data, hora, duracaoMin })`.

- [x] **Passo 1: testes de caso de uso:** os três jeitos de confirmar tiram das outras e avisam uma vez; ir para a lista de espera não tira de nenhuma; criar sem jogar não tira de nenhuma; mudar a posição não tira de nenhuma.
- [x] **Passo 2: testes de integração:** os três pontos de atenção do começo, cada um repetido; o mesmo caso de `emAberto` nos dois repositórios.
- [x] **Passo 3:** ver falhar. **Passo 4:** implementar. **Passo 5:** ver passar.

### Tarefa 3: Rotas

**Arquivos:** modificar `partidas.controller.ts`, `para-partida-da-api.ts`, `packages/contratos/src/partida.ts`.

**Produz:**
- `OutroJogo { codigo, modalidade, formato, inicio, duracaoMin, situacao }`; `PartidaDaApi` ganha `outroJogo: OutroJogo | null` e `vaiSairDe: OutroJogo[]`.
- `GET /meu-horario?data=&hora=&duracaoMin=` → `MeuHorario { outroJogo, vaiSairDe }`, para o passo 3 da criação.

- [x] **Passo 1: testes e2e:** pedir, confirmar e criar com outro jogo no horário; a resposta para o organizador não fala do outro jogo; sem login, 401.
- [x] **Passo 2:** ver falhar. **Passo 3:** implementar. **Passo 4:** ver passar, com lint e arquitetura.
- [x] **Passo 5: commit** `Uma partida por horário: regras, banco e rotas`

### Tarefa 4: Site

**Arquivos:** criar `compartilhado/partida/outro-jogo.ts`, `ja-joga.component.ts` e `vai-sair.component.ts`, `criar-partida/aviso-do-horario.component.ts` e `nucleo/navegacao/uma-pagina-por-endereco.ts`; modificar `partida.page`, `convite.component.ts`, `pedir.page.ts`, `pode-pedir.ts`, `passo-vagas.component.ts`, `passo-detalhes.component.ts`, `rascunho.service.ts`, `criar-partida.page.ts`, `api.service.ts`, `pedidos/textos.ts`.

- [x] **Passo 1: testes:**
  - Confirmado em outro jogo no horário: no lugar do botão, "Você já está confirmado em Vôlei de areia, qui, 24/12, às 19h, nesse horário", com o link para ele. O convidado só vê **Não vou**.
  - O fixo com pedido em outro jogo vê "Ao confirmar, você sai de:" com a lista, e os botões **Confirmar mesmo assim** e **Voltar**. Depois do login, a presença não é confirmada sozinha nesse caso (documento 05, seção 6).
  - Pedir com a tela velha volta para a partida, que mostra qual é o outro jogo.
  - Na criação, "Você vai jogar?" fica em Não e desligado, com o motivo, quando ela já joga no horário. Com pedidos no horário, o aviso aparece antes de **Criar partida**. Sem conexão para conferir, a criação segue, e a API decide.
- [x] **Passo 2:** ver falhar. **Passo 3:** implementar. **Passo 4:** ver passar, com lint e build.
- [x] **Passo 5:** percorrer no Chrome em 360 px.
- [x] **Passo 6: commit** `Site: uma partida por horário`

### Tarefa 5: Revisão e publicação

- [x] **Passo 1:** revisão final por um revisor novo, e uma rodada de correções com teste.
- [ ] **Passo 2 (dono do produto):** ver os prints e aprovar.
- [ ] **Passo 3 (dono do produto):** merge, depois de fixos e co-organizadores.
- [ ] **Passo 4:** conferir em produção e marcar como pronta no documento 15.
