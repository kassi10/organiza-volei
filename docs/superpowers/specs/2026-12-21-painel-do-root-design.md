# Painel do root — design curto

> 21/12/2026. Aprovado pelo dono do produto em 21/12/2026.

## Por quê

O dono do produto quer acompanhar **como o Voleka está indo**: se as pessoas se cadastram, criam jogos e pedem para jogar. Até aqui, o documento 14 (seção 5.10) previa só consultas SQL no banco, sem painel. Agora o root ganha uma tela com os números.

## Objetivos

- Uma tela "Painel", que só o root (RN-119) abre, com números de cadastros, uso, jogos, organizadores e pedidos.
- Os números com janela de tempo vêm comparados com a semana anterior.
- Dá para abrir no celular, dentro do app.

## Fora desta vez

- **Nomes, e-mails, telefones ou qualquer dado de uma pessoa.** Só contagens. Por isso a política de privacidade não muda.
- Gráfico semana a semana. Volta à mesa quando houver umas oito semanas de dados.
- Histórico de pessoas ativas: o banco só guarda o último uso de cada sessão.
- As medições do documento 14 que dependem de funcionalidades que ainda não existem, como as ofertas da lista de espera (RN-77).
- Visitas sem login.

## Seria um fracasso se

- Um dado pessoal aparecesse no painel ou na resposta da API.
- Alguém que não é o root visse os números.
- A situação de uma partida no painel fosse calculada diferente do resto do app.
- Aparecesse algum custo.

## Abordagens consideradas

| Abordagem | Prós | Contras |
|---|---|---|
| **A. Tela no site + rota nova da API (escolhida)** | Abre no celular, dentro do app. Segue o padrão do código e reaproveita o `RootGuard` e a regra da situação. Custo zero | Funcionalidade pequena, mas completa: API, tela e testes |
| B. Consultas salvas no editor do Supabase | Nenhum código, pronta em minutos | Ruim no celular, uma consulta por vez, e dá acesso a todos os dados pessoais. Não é o painel pedido |
| C. Ferramenta de gráficos externa (Looker Studio, Metabase) | Gráficos prontos | Daria a um serviço de fora leitura de todos os dados pessoais. Ferramenta nova para aprender. Descartada |

O dono do produto escolheu a **A** em 21/12/2026.

## Os números

"Semana" quer dizer os **últimos 7 dias, contados a partir de agora**. "Semana anterior" são os 7 dias antes disso. **[ESCOLHA DO CLAUDE]** Janela móvel, e não semana do calendário: assim a comparação nunca fica pela metade numa segunda-feira.

| Linha | O que mostra | Comparação | De onde sai |
|---|---|---|---|
| Cadastros | Total de contas e quantas foram criadas na semana | Novos na semana × semana anterior | `pessoas.criada_em` |
| Ativos | Pessoas diferentes que usaram o app logadas nos últimos 7 e nos últimos 30 dias | Nenhuma: não há histórico | `sessoes.usada_em` |
| Jogos agora | Abertos, confirmados que ainda vão acontecer e aguardando decisão | Nenhuma: é o retrato de agora | Situação calculada pela regra do domínio (`situacaoDa`) |
| Jogos criados | Partidas criadas na semana | × semana anterior | `partidas.criada_em` |
| Organizadores | Quantas pessoas já criaram partida e quantas criaram mais de uma | Nenhuma | `partidas.organizador_id` |
| Pedidos | Pedidos para entrar feitos na semana e quantos foram aprovados na semana | Os dois × semana anterior | `participacoes.pedido_em`, `respondido_em` e `situacao` |

Detalhes:

- **Ativos:** a sessão só registra o uso uma vez por dia (`identificar-sessao.ts`), então a conta tem precisão de um dia. Quem saiu da conta perde a sessão e não conta. O painel mostra uma linha curta explicando que é "quem entrou logado".
- **Jogos agora:** conta partidas públicas e privadas. **[ESCOLHA DO CLAUDE]** As privadas também são uso do app. "Aguardando decisão" também aparece, porque é um jogo ainda em jogo (RN-16). A situação vem de `situacaoDa`, nunca de uma cópia da regra em SQL.
- **Organizadores:** **[ESCOLHA DO CLAUDE]** O total aparece junto dos recorrentes ("4 de 10 criaram mais de uma"). Os recorrentes são um indicador do documento 01, seção 9.
- **Pedidos aprovados:** pedidos respondidos na janela cuja situação hoje é `confirmado`, `espera` ou `cancelado`. Quem foi aprovado e depois saiu continua contando como aprovado. Quem foi recusado e depois convidado como fixo (RN-33) não conta.
- **Relógios:** a data do cadastro vem do relógio do banco, e o resto, do relógio da API. Por isso a janela da semana não tem fim: um cadastro "do futuro" por diferença de relógio conta na semana.
- **O root conta como qualquer pessoa.** **[ESCOLHA DO CLAUDE]** O root também joga e organiza. Tirá-lo complicaria as consultas por uma pessoa só.
- **Comparação:** mostra a diferença com seta, como em "↑ 3" e "↓ 1", ou a palavra "igual".

Esboço (o desenho final passa pela aprovação das telas, documento 15, passo 1):

```
Painel
─────────────────────────────────────
Cadastros         42     +6 na semana  ↑ 2
Ativos            18 na semana · 30 no mês
Jogos agora        3 abertos · 2 confirmados · 0 aguardando
Jogos criados      5 na semana  ↓ 1
Organizadores      4 de 10 criaram mais de uma
Pedidos           12 feitos ↑ 4 · 9 aprovados ↑ 3
```

## Como fica

- **API:** `GET /painel`, com `SessaoGuard` e `RootGuard`. Sem login dá 401, e quem não é root recebe 403. A resposta tem **só números**. O tipo da resposta fica em `packages/contratos`.
- **Aplicação:** um caso de uso que lê uma porta nova de contagens e calcula os "jogos agora" com `situacaoDa`. O adaptador Postgres faz as contagens.
- **Site:** a rota `/painel` exige login. O item "Painel" aparece na aba Perfil só quando `pessoa.root` é verdadeiro. **[ESCOLHA DO CLAUDE]** Quem não é root e digita `/painel` volta para o Perfil. Os números são carregados quando a tela abre, sem guardar cópia.

## Testes que provam

- Cada número, com um Postgres de verdade, nos casos de borda da janela (exatamente 7 dias, 14 dias).
- 401 sem login, 403 para quem não é root e 200 para o root.
- **A resposta não contém nenhum nome, e-mail ou telefone.** Um teste confere que só há números.
- Um teste ponta a ponta do caminho do root.
- O item "Painel" não aparece para quem não é root.
- Os testes citam RN-119 e D-120 no nome.

## Documentos a atualizar

- Documento 02, **RN-119**: o root passa a ter um poder, o painel de números, sem acesso a dados pessoais.
- Documento 03: a decisão nova **D-120**, com o motivo.
- Documento 14: as seções 2.2 e 5.10 deixam de dizer "sem painel".
- Documento 15: o painel entra como funcionalidade fora da ordem numerada.

## Para funcionar em produção

`EMAILS_ROOT` no Render precisa ter o e-mail do dono do produto. Sem ele, ninguém é root e o item não aparece.

## Fica para quem constrói

- Os nomes dos arquivos e da porta, seguindo o padrão do código.
- Se as contagens saem de uma consulta ou de várias.
- O texto e o visual final da tela, sobre a base visual, aprovados pelo dono do produto.
