# Fixos e co-organizadores — Plano de Implementação

> **Para agentes:** SUB-SKILL OBRIGATÓRIA: use superpowers:subagent-driven-development ou superpowers:executing-plans para executar este plano tarefa por tarefa. Os passos usam caixas de seleção (`- [ ]`) para acompanhar o progresso.

**Objetivo:** quem organiza adiciona os fixos do grupo e outras pessoas para ajudar a organizar, e o fixo confirma a presença pelo link, informando a posição quando a partida pede.

**Arquitetura:** o convite é mais uma situação da participação, e ocupa vaga. Os co-organizadores ficam numa tabela própria e entram em `adminsDa`, que já é o único lugar que diz quem organiza. Toda mudança trava a linha da partida, como nos pedidos. O convite vence por uma tarefa do relógio, que confere o prazo de novo antes de agir.

**Tecnologias:** as que já existem. Nenhuma biblioteca nova.

**Especificação:** [documento 04](../../04-fluxo-criar-partida.md) (seção 5.2), [documento 05](../../05-fluxo-entrar-na-partida.md) (seções 5.2, 5.4 e 6), [documento 08](../../08-fluxo-desistir-e-remover.md) (seções 5.1 e 6), [documento 12](../../12-fluxo-minhas-partidas.md) (seção 5), regras RN-21 a RN-27, RN-33, RN-65, RN-83 e RN-109.

## Decisões tomadas para este plano

Todas são **[ESCOLHA DO CLAUDE]** e o dono do produto pode mudar.

| # | Decisão | Motivo |
|---|---|---|
| D-105 | **Pelo nome, o organizador só encontra quem já esteve numa partida com ele, e quem pediu ou foi chamado nesta. Pelo telefone completo, encontra qualquer pessoa cadastrada** | Com a busca por nome aberta, qualquer conta nova poderia listar o nome de todo mundo. Quem tem o telefone já conhece a pessoa |
| D-106 | **A busca mostra o nome e o último jogo junto, nunca o telefone.** Cada pessoa procura até 30 telefones por hora | O último jogo separa duas pessoas com o mesmo nome. O limite impede descobrir nomes tentando telefones em sequência |
| D-107 | **O convite vence sozinho pelo relógio**, no prazo para fechar, ou 2 horas antes do jogo se foi feito depois. Feito nas últimas 2 horas, vale até o jogo começar | RN-27. As últimas 2 horas não estavam na regra |
| D-108 | **Só vira fixo quem está fora da partida.** Quem tem pedido esperando é aprovado no pedido, e quem está na lista de espera continua na ordem dela | Um convite não pode furar a fila de quem pediu antes |
| D-109 | **O co-organizador pode sair da organização sozinho** | Ele é adicionado sem confirmar, e sem isso receberia avisos sem ter como parar |
| D-110 | **Um admin que não joga pode se adicionar como fixo** | É o caminho para o admin entrar no jogo até a edição existir (funcionalidade 11) |
| D-111 | **Cada partida tem até 5 co-organizadores** | Todos recebem os avisos de pedidos, e os e-mails de aviso são 100 por dia para o app inteiro (D-100) |

**Fica para depois:** a trava de uma partida por horário (6), as ofertas para a lista de espera quando um convite é recusado, cancelado ou vence (7), remover da partida (9), os fixos sugeridos pelo **Criar de novo** (11) e "Precisa de você" (13).

## Restrições globais

Valem as [restrições do plano de conta e login](2026-12-19-conta-e-login.md#restrições-globais), as [de criar partida](2026-12-19-criar-partida.md#restrições-globais) e as [de pedir e aprovar](2026-12-19-pedir-e-aprovar.md#restrições-globais), com estas a mais:

- **A busca nunca devolve telefone, e-mail nem nascimento**, e só responde para admin de uma partida que ainda não começou.
- **O texto da busca nunca vai para os registros**, porque pode ser um telefone. Por isso ele vai no corpo de um `POST`, e não no endereço.
- Convites pendentes e co-organizadores só aparecem para os admins. Sem login, e para os outros, só a quantidade de vagas.
- Branch: `funcionalidade/fixos-e-co-organizadores`, a partir de `funcionalidade/pedir-para-participar` enquanto ela não estiver na `main`.

## Pontos de atenção na revisão

1. **Dois convites ao mesmo tempo para a última vaga**, ou um convite e uma aprovação: só um ocupa. Teste na Tarefa 3, com o Postgres.
2. **O fixo confirma no mesmo minuto em que o convite vence ou é cancelado:** vale quem travou primeiro, e a tela diz que o convite não vale mais. Testes nas Tarefas 1 e 3.
3. **Alguém sem conta de admin usando a busca** para descobrir nomes. Teste na Tarefa 4.
4. **Um co-organizador mexendo em quem é admin**, ou removendo o organizador. Teste na Tarefa 2.
5. **Quem foi recusado e depois virou fixo** confirma normalmente (RN-33), e quem deixou o convite vencer pode pedir (RN-65). Teste na Tarefa 1.

---

### Tarefa 1: Domínio: convidar, confirmar e recusar

**Arquivos:** criar `apps/api/src/dominio/participacao/convidar.ts` e `.spec.ts`; modificar `participacao.ts`, `pedir.ts`, `dominio/partida/partida.ts`, `criar-partida.ts`.

**Produz:**
- `SituacaoDaParticipacao` ganha `'convidado' | 'convite-recusado' | 'convite-expirado' | 'convite-cancelado'`. `Participacao` ganha `convidadoPor: string | null` e `convidadoEm: Date | null`.
- `Partida` ganha `convidados: { pessoaId: string; convidadoEm: Date }[]`, e `vagasRestantes` desconta também os convites. `faltamParaOMinimo` continua só com confirmados.
- `convidar(partida, atuais: ReadonlyMap<string, Participacao>, pessoaIds, quem, agora): Participacao[]`
- `confirmarPresenca(partida, atual, posicoes, agora): Participacao`, `recusarConvite(partida, atual, agora): Participacao`
- `cancelarConvite(partida, atual, quem, agora): Participacao`, `vencerConvite(partida, atual, agora): Participacao`
- `limiteDoConvite(partida, convidadoEm: Date): Date`
- Erros novos: `SEM_VAGA` "Não há vaga para todas as pessoas escolhidas.", `JA_ESTA_NA_PARTIDA` "Esta pessoa já está na partida ou já pediu para entrar.", `CONVITE_NAO_VALE` "Este convite não vale mais. Você pode pedir para participar.", `JA_CONFIRMOU` "Esta pessoa já confirmou a presença."

- [x] **Passo 1: testes:**
  - Com 2 vagas, convidar 3 pessoas não convida ninguém (`SEM_VAGA`). Com 3, convida as três, e as vagas chegam a zero.
  - Convida quem nunca esteve, quem foi recusado (RN-33), quem cancelou e quem deixou o convite vencer. Recusa quem está confirmado, pendente ou na espera. Quem já está convidado fica como está.
  - Só admin convida e cancela. Depois do começo do jogo, ninguém.
  - Confirmar sem posição, numa partida que pede, dá `POSICAO_INVALIDA`. Confirmar duas vezes não muda nada. Com o convite cancelado, vencido ou recusado, `CONVITE_NAO_VALE`.
  - Recusar e depois pedir vira pedido pendente normal (RN-65). Quem está convidado e manda um pedido continua convidado.
  - Convite com o prazo passado não é aceito, mesmo antes de o relógio rodar, e a pessoa já pode pedir. Cancelar o convite de quem acabou de confirmar dá `JA_CONFIRMOU`.
  - Limite: convite antes do prazo para fechar vence no prazo; depois dele, 2 horas antes do jogo; nas últimas 2 horas, no começo do jogo. `vencerConvite` antes do limite não muda nada.
- [x] **Passo 2:** ver falhar. **Passo 3:** implementar. **Passo 4:** ver passar, com lint e arquitetura.
- [x] **Passo 5: commit** `Fixos: convidar, confirmar e recusar`

### Tarefa 2: Domínio: co-organizadores

**Arquivos:** criar `apps/api/src/dominio/partida/organizacao.ts` e `.spec.ts`; modificar `partida.ts`.

**Produz:**
- `Partida` ganha `coOrganizadores: { pessoaId: string; desde: Date }[]`, na ordem em que entraram. `adminsDa` devolve o organizador e depois eles.
- `adicionarCoOrganizador(partida, pessoaId, quem, agora): CoOrganizador[]`, `tirarCoOrganizador(partida, pessoaId, quem): CoOrganizador[]`
- Erros novos: `SO_O_ORGANIZADOR` "Só quem criou a partida pode mudar quem organiza.", `MUITOS_CO_ORGANIZADORES` "Uma partida tem até 5 co-organizadores.", `PARTIDA_ENCERRADA` "Esta partida já terminou."

- [x] **Passo 1: testes:** só o organizador adiciona e tira (RN-22); o co-organizador tira só a si mesmo (D-109); ninguém tira o organizador; adicionar quem já é não muda nada nem a ordem; o 6º é recusado (D-111); depois do fim do jogo não muda mais; quem era confirmado continua confirmado ao sair da organização; o co-organizador aprova pedidos e convida fixos.
- [x] **Passo 2:** ver falhar. **Passo 3:** implementar. **Passo 4:** ver passar.
- [x] **Passo 5: commit** `Partida: co-organizadores`

### Tarefa 3: Banco e casos de uso

**Arquivos:** criar `esquema/co-organizadores.ts`, migração `fixos_e_co_organizadores`, `aplicacao/participacao/{convites-da-partida,vencer-convite}.ts`, `aplicacao/partida/organizacao-da-partida.ts`; modificar `participacoes-postgres.ts`, `partidas-postgres.ts`, `partida-vista.ts`, `minha-participacao.ts`, `montar-aviso.ts`, os repositórios em memória.

**Produz:**
- Tabela `co_organizadores` (`partida_id`, `pessoa_id`, `desde`, chave com os dois, RLS). `participacoes` ganha `convidado_por` e `convidado_em`, e a lista de situações do `check` cresce.
- `ConvitesDaPartida.convidar(admin, codigo, pessoaIds)`, `.cancelar(admin, codigo, pessoaId)`; `MinhaParticipacao.confirmar(pessoaId, codigo, posicoes)`, `.recusarConvite(pessoaId, codigo)`; `OrganizacaoDaPartida.adicionar(...)`, `.tirar(...)`. Todos devolvem `PartidaVista`.
- Tarefa `vencer-convite` com `{ codigo, pessoaId }`.
- Aviso novo `convite-cancelado` (RN-83). O aviso `partida-confirmada` também sai quando a confirmação de um fixo completa o mínimo.
- `PartidaVista` ganha `souOrganizador`, `convidados` e `coOrganizadores` (só para admin), e `minha.situacao` ganha `'convidado'` com `convidadoPor` (nome).

- [x] **Passo 1: testes de integração:** os mesmos casos nos dois repositórios; dois convites ao mesmo tempo para a última vaga; convite e aprovação ao mesmo tempo para a última vaga; confirmar e vencer ao mesmo tempo. Próximas traz as partidas em que a pessoa é convidada ou co-organizadora, e Anteriores, as em que foi co-organizadora.
- [x] **Passo 2: testes de caso de uso:** o convite que vence libera a vaga; se o prazo mudou, a tarefa se agenda de novo; cancelar avisa a pessoa, e quem recusou sozinho não recebe aviso; os avisos de pedidos chegam a todos os admins.
- [x] **Passo 3:** ver falhar. **Passo 4:** implementar. **Passo 5:** ver passar, com a migração aplicada num banco que já tem partidas.
- [x] **Passo 6: commit** `Fixos e co-organizadores: banco e casos de uso`

### Tarefa 4: Rotas e busca de pessoas

**Arquivos:** criar `aplicacao/participacao/buscar-pessoas.ts`, `aplicacao/portas/limite-de-buscas.ts`, `adaptadores/saida/memoria/limite-de-buscas-em-memoria.ts`, `adaptadores/entrada/http/time.controller.ts`, `packages/contratos/src/time.ts`; modificar `minha-participacao.controller.ts`, `para-partida-da-api.ts`, `pessoas-postgres.ts`.

**Produz:**
- `POST /partidas/:codigo/pessoas` `{ busca }` → `PessoaAchada[] { pessoa, nome, ultimoJogo: string | null, lugar: 'confirmado' | 'convidado' | 'pendente' | 'espera' | null, admin: boolean }`, até 20. Sem texto, devolve quem jogou com o admin por último.
- `POST /partidas/:codigo/convites` `{ pessoas }`, `DELETE /partidas/:codigo/convites/:pessoa`, `POST /partidas/:codigo/organizadores` `{ pessoa }`, `DELETE /partidas/:codigo/organizadores/:pessoa`, `POST /partidas/:codigo/presenca` `{ posicoes }`, `DELETE /partidas/:codigo/presenca`. Todas devolvem `PartidaDaApi`.

- [x] **Passo 1: testes:**
  - Pelo nome, sem acento e sem diferença de maiúscula, só aparece quem esteve numa partida com o admin. Uma pessoa desconhecida com o mesmo nome não aparece. `%` e `_` são texto.
  - Pelo telefone em qualquer formato, acha qualquer pessoa, e só com o número completo.
  - Quem não é admin recebe 403, e o 31º telefone procurado na hora recebe 429. A resposta não tem telefone nem e-mail, e o texto buscado não aparece nos registros.
  - e2e: convidar, confirmar com posição, cancelar, recusar, virar co-organizador e aprovar um pedido, com cada resposta vista pelo admin, pelo fixo e por outra pessoa logada.
- [x] **Passo 2:** ver falhar. **Passo 3:** implementar. **Passo 4:** ver passar, com lint e arquitetura.
- [x] **Passo 5: commit** `Fixos e co-organizadores: rotas e busca`

### Tarefa 5: Site: o fixo confirma

**Arquivos:** modificar `meu-lugar.component.ts`, `partida.page`, `pedir.page.ts`, `nomes.ts`, `api.service.ts`.

- [x] **Passo 1: testes:**
  - O convidado vê "Você foi convidado por Ana Souza", a posição quando a partida pede, **Confirmar presença** e **Não vou**. Sem posição, o erro aparece no campo.
  - Depois de confirmar, vê as orientações. Depois de **Não vou**, vê **Pedir para participar**.
  - Sem login, **Quero jogar** passa pelo login e confirma sozinho quando não há posição para informar. Quando há, volta para a partida com o convite aberto (D-31).
  - Convite que não vale mais: mensagem, e a página mostra o botão de qualquer outra pessoa.
  - As bolas mostram as vagas reservadas de outro jeito, e a conta bate com o número. Minhas partidas: "Convite para confirmar" e "Co-organizador".
- [x] **Passo 2:** ver falhar. **Passo 3:** implementar. **Passo 4:** ver passar, com lint e build.
- [x] **Passo 5: commit** `Site: confirmar presença como fixo`

### Tarefa 6: Site: adicionar fixos e co-organizadores

**Arquivos:** criar `funcionalidades/time/{adicionar.page,organizacao.component}.ts`; modificar `partida.page`, `app.routes.ts`, `api.service.ts`.

- [x] **Passo 1: testes:**
  - `/p/:codigo/fixos` começa com quem jogou junto por último. A busca espera a pessoa parar de digitar, e uma resposta atrasada não cobre a mais nova. Dá para marcar várias pessoas, até o número de vagas, e o botão conta as marcadas.
  - Quem já está na partida aparece com a situação, e sem marcar. Ninguém encontrado: "Peça para a pessoa se cadastrar pelo link da partida", com **Copiar link**.
  - Sem vaga, a tela diz isso, e a página da partida não oferece **Adicionar fixos**.
  - `/p/:codigo/organizadores` só abre para o organizador, e adiciona uma pessoa por vez.
  - Na partida, o admin vê os convites pendentes com **Cancelar convite**, e a organização, com **Remover** para o organizador e **Sair da organização** para o próprio co-organizador, os dois com confirmação.
- [x] **Passo 2:** ver falhar. **Passo 3:** implementar. **Passo 4:** ver passar, com lint e build.
- [x] **Passo 5:** percorrer no Chrome em 360 px: buscar, convidar, confirmar, cancelar e aprovar como co-organizador.
- [x] **Passo 6: commit** `Site: adicionar fixos e co-organizadores`

### Tarefa 7: Revisão e publicação

- [x] **Passo 1:** revisão final por um revisor novo, e uma rodada de correções com teste. Entraram o limite de 3 convites (D-112), a busca por quem já está nesta partida (D-105) e a ação depois do login fora do endereço.
- [ ] **Passo 2 (dono do produto):** ver os prints e aprovar.
- [ ] **Passo 3 (dono do produto):** merge, depois de pedir e aprovar, e teste no celular com outra pessoa do grupo.
- [ ] **Passo 4:** conferir em produção e marcar como pronta no documento 15.
