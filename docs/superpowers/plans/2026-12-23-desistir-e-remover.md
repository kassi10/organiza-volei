# Desistir, remover e oferecer a vaga — plano

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Quem está confirmado desiste, o admin remove alguém e oferece a vaga ao primeiro da fila. Junto, duas melhorias pedidas em 23/12/2026: quem está logado aparece no topo, e a pessoa se vê em destaque na partida.

**Architecture:** As regras ficam no domínio (`dominio/participacao`). `MinhaParticipacao` ganha a desistência, e `ConvitesDaPartida` ganha a remoção e a oferta. A oferta é um convite que guarda a hora do pedido.

**Tech Stack:** Nest, Drizzle e Postgres; Angular; Vitest.

**Spec:** `docs/superpowers/specs/2026-12-23-desistir-e-remover-design.md`

## Global Constraints

- Node 24. Domínio sem importar nada de fora (`npm run arquitetura`).
- Trava sempre a pessoa antes da partida (documento 14, seção 5.8).
- A notificação nunca traz o nome de outra pessoa. O e-mail pode trazer.
- A justificativa tem até 200 letras.
- Commits só quando o dono do produto pedir.

## Review Focus

- Dois toques em "Oferecer a vaga": só a primeira pessoa recebe a oferta (tarefa 1 e 3).
- Desistir, pedir de novo e ser aprovado: a desistência tardia continua guardada (tarefa 3).
- O organizador desiste sem ninguém para assumir: nada muda (tarefa 1 e 3).
- Alguém removido tenta pedir de novo pelo link (tarefa 1).
- Vaga livre com fila: aprovar e convidar não furam a fila, na API e na tela (tarefas 1, 3 e 6).

### Task 1: Domínio

**Files:** Create `apps/api/src/dominio/participacao/sair-da-vaga.ts` e `.spec.ts`; Modify `participacao.ts`, `pedir.ts`, `convidar.ts`, `responder.ts`, `partida.ts`, `erro-de-regra.ts`.

**Produces:**
- Situações `desistiu`, `desistiu-tarde`, `removido`.
- `desistir(partida, atual: Participacao | null, agora): Participacao`
- `quemAssume(partida, confirmadas: readonly Participacao[]): string | null`: co-organizador mais antigo; senão, a menor `pedidoEm ?? convidadoEm ?? desde`, sem o organizador.
- `podeRemover(partida, pessoaId, quem): boolean` e `remover(partida, atual: Participacao | null, quem, agora): Participacao`
- `oferecerVaga(partida, fila, pessoaId, quem, agora): Participacao`, `ehOferta(participacao): boolean`
- `vagasParaNovos(partida, naFila): number`; `aprovar` e `convidar` recebem `naFila = 0` no fim.
- Erros `NINGUEM_PARA_ASSUMIR`, `NAO_ESTA_MAIS_NA_PARTIDA`, `NAO_PODE_REMOVER`, `FILA_MUDOU`, `VAGAS_DA_FILA`.

- [x] Testes: no prazo exato é `desistiu`, um instante depois é `desistiu-tarde`, com o jogo começado dá `PARTIDA_JA_COMECOU`; ordem de quem assume; quem remove quem; removido não pede de novo; a oferta guarda `pedidoEm` e `convites`; cancelar a oferta volta para `espera`; aprovar e convidar respeitam a fila.
- [x] Ver falhar, implementar, ver passar.

### Task 2: Banco

**Files:** Modify `esquema/participacoes.ts`, `participacoes-postgres.ts`, `partidas-postgres.ts`, `medicoes-postgres.ts`, portas e fakes; Create `esquema/desistencias-tardias.ts` e a migração 0010.

**Produces:** `Participacoes.registrarDesistenciaTardia({ pessoaId, partidaId, desistiuEm, justificativa })`; `Partidas.passarOrganizacao(partidaId, pessoaId)`, que troca o organizador e tira a pessoa dos co-organizadores.

- [x] Aprovados no painel: `respondido_em` na janela e situação diferente de `recusado`.
- [x] Testes de integração das duas funções e das contagens.

### Task 3: Casos de uso e avisos

**Files:** Modify `minha-participacao.ts`, `convites-da-partida.ts`, `pedidos-da-partida.ts`, `vencer-convite.ts`, `avisos.ts`, `montar-aviso.ts`, `partida-vista.ts` e módulos; Create `avisos/avisar-vaga-aberta.ts`.

**Produces:**
- `MinhaParticipacao.desistir(pessoaId, codigo, justificativa)`; `ConvitesDaPartida.remover(admin, codigo, pessoaId)` e `.oferecer(admin, codigo, pessoaId)`.
- Avisos `vaga-aberta` (com `quem`, `como` e `assumiu`), `nova-organizacao`, `removido` e `oferta-cancelada`.
- `PartidaVista`: `confirmados` com `pessoaId` (só admin), `eu` e `podeRemover`; `fila` (só admin); `quemAssume` (só o organizador que joga).

- [x] Testes de cada caminho, das permissões e de quem recebe cada aviso.

### Task 4: Rotas e contrato

**Produces:** `POST /partidas/:codigo/desistencia {justificativa}`, `DELETE /partidas/:codigo/jogadores/:pessoa`, `POST /partidas/:codigo/oferta {pessoa}`.

- [x] Teste ponta a ponta: desistir tarde com a fila andando pela oferta, remover, e a organização passando adiante.

### Task 5: Quem está logado, no topo

**Files:** Create `apps/web/src/app/nucleo/sessao/quem-sou.component.ts`; Modify `abas.page.ts` e `tela.component.ts`.

- [x] Com login, a inicial e o primeiro nome, com link para o Perfil. Sem login, **Entrar**. Enquanto a API não responde, nada. Fora do login e dos textos legais.

### Task 6: Página da partida

**Files:** Create `partida/desistir.component.ts` e `partida/jogadores.component.ts`; Modify `meu-lugar.component.ts`, `partida.page.*`, `organizacao.component.ts`, `pode-adicionar.ts`, `adicionar.page.ts`, `pedidos/*`, `api.service.ts`.

- [x] Perguntar antes de cancelar o pedido ou sair da fila.
- [x] Desistir, dentro e fora do prazo, organizador com e sem quem assuma.
- [x] Confirmados e fila, com Remover e Oferecer a vaga. A pessoa se vê em destaque, com "Você".
- [x] As vagas da fila não contam como livres para aprovar nem para convidar.

### Task 7: Documentos, revisão e teste manual

- [x] Documentos 02, 03, 07, 08 e 15.
- [x] Todos os testes, lint e arquitetura.
- [x] Site no ar neste computador, com dados de teste.
