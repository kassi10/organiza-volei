# Voleka — partidas de vôlei em Chapecó

Rede de jogadores avulsos para completar partidas de vôlei de quadra, vôlei de areia e futevôlei em Chapecó.

## Documentação

1. [Visão do produto](docs/01-visao-do-produto.md): problema, objetivo, público e escopo do MVP
2. [Regras de negócio](docs/02-regras-de-negocio.md): partida, entrada, lista de espera, desistências e busca
3. [Decisões e pendências](docs/03-decisoes-e-pendencias.md): login, avisos e o que ainda está em aberto
4. [Fluxo: Criar partida](docs/04-fluxo-criar-partida.md): passo a passo do organizador, do login ao link enviado no grupo
5. [Fluxo: Entrar na partida](docs/05-fluxo-entrar-na-partida.md): passo a passo do jogador, do link ou da lista de jogos até o pedido ou a confirmação
6. [Fluxo: Aprovar e recusar pedidos](docs/06-fluxo-aprovar-pedidos.md): passo a passo do admin, do aviso de novos pedidos até cada pessoa confirmada, na lista de espera ou recusada
7. [Fluxo: Lista de espera](docs/07-fluxo-lista-de-espera.md): fila, ofertas de vaga, madrugada, reta final e o que o admin acompanha
8. [Fluxo: Desistir e remover](docs/08-fluxo-desistir-e-remover.md): desistência dentro e fora do prazo, passagem da organização, remoção e cancelamento de convite
9. [Fluxo: Editar e cancelar](docs/09-fluxo-editar-e-cancelar.md): mudanças na partida, nova confirmação dos jogadores e cancelamento
10. [Fluxo: Prazo vencido sem o mínimo](docs/10-fluxo-prazo-sem-minimo.md): confirmar mesmo assim, prorrogar ou cancelar, e o que acontece enquanto ninguém decide
11. [Fluxo: Depois do jogo](docs/11-fluxo-depois-do-jogo.md): se o jogo aconteceu, faltas, justificativas e como fica o histórico
12. [Fluxo: Minhas partidas e perfil](docs/12-fluxo-minhas-partidas.md): pendências com prazo, próximos jogos, histórico, perfil e exclusão da conta
13. [Roteiro: conversa com organizadores](docs/13-roteiro-conversa-organizadores.md): perguntas para validar os fluxos com organizadores de outros grupos antes de programar
14. [Requisitos técnicos](docs/14-requisitos-tecnicos.md): site, servidor, banco, relógio dos prazos, avisos, login, LGPD, arquitetura hexagonal, custos e riscos
15. [Plano de desenvolvimento](docs/15-plano-de-desenvolvimento.md): ordem das funcionalidades, passo a passo de cada uma, definição de pronto e marcos. O plano detalhado de cada funcionalidade fica em `docs/superpowers/plans/`
16. [Publicação](docs/publicacao.md): onde fica cada peça em produção, as variáveis e a ordem para publicar

## Rodar no computador

Precisa do Node 24 (`nvm install 24`) e do Docker.

```bash
npm install
docker compose up -d --wait                    # banco e caixa de e-mails de teste
cp apps/api/.env.exemplo apps/api/.env         # preencha os segredos: openssl rand -hex 32
npm run migracao:aplicar -w @voleka/api        # cria as tabelas
npm run start:dev -w @voleka/api               # API em http://localhost:3000/saude
npm start -w @voleka/web                       # site em http://localhost:8100
                                               # e-mails em http://localhost:8025
```

Antes de enviar código: `npm run lint && npm run arquitetura && npm test && npm run build`. Os testes com banco sobem o próprio Postgres: `npm run test:integracao -w @voleka/api` e `npm run test:e2e -w @voleka/api`.
