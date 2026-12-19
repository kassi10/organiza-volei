# Visão do Produto

> Nome: **Voleka** (D-69)
> Última atualização: 19/12/2026

## 1. O problema

Quem joga vôlei em Chapecó costuma participar de vários grupos de WhatsApp e mesmo assim não consegue fechar time. O grupo tem quadra marcada, mas faltam 2 ou 3 pessoas, e o jogo é cancelado ou acontece incompleto.

Os jogadores existem, mas estão espalhados por grupos diferentes. Um grupo com vaga sobrando não fica sabendo que outro grupo tem gente querendo jogar no mesmo horário.

Hoje, completar um jogo depende de:

- mandar mensagem em vários grupos;
- controlar quem confirmou numa lista copiada e colada no WhatsApp;
- correr atrás de substituto quando alguém desiste em cima da hora.

## 2. Objetivo

**Conectar quem quer jogar às partidas que têm vagas abertas em Chapecó**, sem que a pessoa precise entrar permanentemente em outro grupo.

O app não substitui o WhatsApp. O grupo continua conversando por lá e usa o app só para **organizar a partida**: um link com as vagas, quem confirmou, quem está na espera e quem desistiu.

### Exemplo de uso

> O grupo tem quadra marcada na quinta, às 20h, mas só 9 pessoas confirmaram. O organizador cria a partida no app, adiciona os jogadores fixos e deixa 3 vagas abertas. Ele manda o link no grupo do WhatsApp, e os fixos confirmam por ali. Jogadores de outros grupos veem a partida na lista de jogos de Chapecó e pedem para entrar. O organizador aprova quem quiser. Se alguém desiste, o primeiro da lista de espera é avisado e tem um tempo curto para assumir a vaga.

## 3. Para quem

| Perfil | O que precisa |
|---|---|
| **Organizador (admin)** | Fechar o time até o prazo, escolher quem entra e saber quem realmente vai |
| **Jogador fixo** | Confirmar a presença de forma simples, sem ficar procurando a lista no grupo |
| **Jogador avulso** | Achar jogos com vaga no horário e nível dele, mesmo sem conhecer o grupo |

Qualquer pessoa pode ter os três papéis: organizar uma partida e jogar como avulso em outra. No MVP, o app é só para **maiores de 18 anos**.

## 4. Proposta de valor

- **Um link único por partida.** Todo mundo confirma no mesmo lugar, venha de qual grupo vier.
- **Vitrine de jogos com vaga em Chapecó**, com filtros por modalidade, nível, categoria e horário.
- **O organizador decide quem entra**, aprovando ou recusando cada pedido.
- **Lista de espera automática**: quando abre uma vaga, o próximo da fila é avisado.
- **Histórico de compromisso**: o app registra os jogos cumpridos, as desistências tardias e as faltas. Os admins veem esse histórico ao decidir sobre um pedido.

## 5. Plataforma

**Site responsivo para celular (web app / PWA).** O fluxo começa num link compartilhado no WhatsApp, então a pessoa precisa abrir e usar na hora, sem instalar nada. Mais para frente, quem usa muito pode instalar o site na tela inicial (PWA).

## 6. Princípio de custo

O app **não tem receita** no início. Por isso:

- **A primeira versão precisa ter custo zero** ou o mais próximo disso, usando só serviços gratuitos.
- **Um gasto novo só entra se houver engajamento comprovado**: as pessoas precisam usar o app de verdade antes.
- **Todo gasto extra precisa vir com uma forma de gerar receita** que o pague. Exemplo: avisos automáticos pelo WhatsApp como recurso pago para organizadores.

## 7. Escopo da primeira versão (MVP)

### Organizador
- Criar a partida, pública ou privada, com modalidade, categoria, nível esperado, formato, jeito de jogar quando a partida pede posição, regras combinadas, local (ou local a definir), data e horário, preço médio, total de vagas, quantidade mínima, prazo para fechar e prazo para desistir.
- Ver a posição de cada pedido e de cada confirmado, quando a partida pede posição, para decidir quem entra (RN-110 e RN-111).
- Criar de novo uma partida a partir de outra, com os mesmos dados e o grupo sugerido como fixos.
- Adicionar co-organizadores.
- Adicionar jogadores fixos (já cadastrados), que confirmam a presença pelo link da partida.
- Compartilhar o link da partida, que é um só para todos.
- Aprovar ou recusar pedidos de participação, um a um ou todos de uma vez. Ao recusar, escolher entre uma mensagem padrão e um motivo pronto.
- Acompanhar confirmações, desistências e lista de espera.
- Editar a partida e cancelá-la, com um motivo opcional.
- Decidir o que fazer quando o prazo vence sem atingir o mínimo.
- Remover jogadores e cancelar convites de fixos.
- Informar se o jogo aconteceu e marcar quem faltou, até 48 horas depois do jogo.

### Jogador
- Ver as partidas com vaga em Chapecó.
- Filtrar por modalidade, categoria, nível e data/horário.
- Pedir para participar, com uma mensagem opcional para o organizador. Quando a partida pede posição, informar uma ou mais posições, ou "jogo em qualquer" (RN-109).
- Confirmar a presença pelo link quando for adicionado como fixo, ou recusar o convite. Se a partida pede posição, informar a posição ao confirmar (RN-109).
- Receber a confirmação e as orientações do jogo.
- Entrar na lista de espera, ver a posição na fila e ser avisado quando surgir vaga. Sair da fila quando quiser.
- Confirmar de novo quando a partida muda de data, horário, duração, local, modalidade ou categoria.
- Desistir da partida, sabendo até quando dá para desistir sem registro.
- Justificar uma falta marcada pelo admin ou uma desistência tardia.
- Acompanhar em Minhas partidas o que precisa de resposta, os próximos jogos, os jogos anteriores e o próprio histórico.
- Editar nome e telefone, e excluir a própria conta.

## 8. Fora do MVP (previsto para o futuro)

| Funcionalidade | Observação |
|---|---|
| Partidas recorrentes (ex.: toda quinta às 20h) | O modelo de dados deve permitir isso desde já |
| Nível do jogador (iniciante, intermediário, avançado) | No MVP o nível fica só na partida |
| Consequências para desistência tardia ou falta | No MVP o app só registra; a regra será definida depois |
| Pagamento pelo app | No MVP o preço é só informativo |
| Disponibilidade do jogador com aviso automático de jogos compatíveis | No MVP o jogador apenas consulta a lista |
| Outras cidades | O modelo já guarda a cidade, mas o MVP atende só Chapecó |
| Avisos automáticos pelo WhatsApp | Só depois de comprovar engajamento e com um modelo de receita (ver seção 6) |

## 9. Como saber se está funcionando

- **Taxa de partidas fechadas:** partidas que atingiram o mínimo até o prazo.
- **Vagas preenchidas por avulsos:** quantas vagas foram ocupadas por gente de fora do grupo.
- **Tempo para fechar:** da criação da partida até atingir o mínimo.
- **Substituições pela lista de espera:** desistências que foram cobertas.
- **Organizadores recorrentes:** quem cria uma segunda partida.
