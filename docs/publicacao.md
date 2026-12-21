# Publicação

> Onde fica cada peça do Voleka em produção. **Nenhum valor secreto entra neste arquivo**: senhas e chaves ficam no gerenciador de senhas do criador e nas configurações de cada serviço.
>
> Situação: tudo publicado em 19/12/2026, a partir da `main`. A `main` só recebe pull request com o check `verificar` passando. A cópia do banco desse dia foi restaurada com sucesso.

## Serviços

| Peça | Serviço | Endereço ou nome | Região | Plano |
|---|---|---|---|---|
| Banco | Supabase | projeto `voleka` (organização `voleka`) | East US (North Virginia) | Free |
| API | Render | `https://organiza-volei.onrender.com` (no ar desde 19/12/2026) | Virginia (US East) | Free |
| Site | Cloudflare Pages | `https://voleka.pages.dev` (projeto `voleka`, no ar desde 19/12/2026) | — | Free |
| Alerta do relógio | healthchecks.io | check `voleka-relogio` (verde desde 19/12/2026) | — | Free |
| Cópia do banco | GitHub Actions | workflow `copia-do-banco.yml`, todo dia às 3h | — | Free |

Nenhum deles pede cartão. Se algum pedir, pare: o caso volta para o dono do produto (D-07).

## Variáveis da API (Render)

| Variável | O que é | De onde vem |
|---|---|---|
| `DATABASE_URL` | Endereço do banco | Supabase, *Connect → Session pooler* (porta 5432), com o final abaixo |
| `RELOGIO_SEGREDO` | Segredo entre o banco e a API | `openssl rand -hex 32`. O mesmo valor vai para o Vault do Supabase |
| `HEALTHCHECKS_URL` | Endereço de ping | healthchecks.io |
| `ORIGEM_DO_SITE` | Único site que pode chamar a API pelo navegador | `https://voleka.pages.dev` |
| `LOGIN_SEGREDO` | Segredo dos códigos de login e das sessões. Obrigatório a partir do login: sem ele, a API não sobe | `openssl rand -hex 32`. Não troque depois de publicar: todos teriam de entrar de novo |
| `GOOGLE_CLIENT_ID` | O registro do Voleka no Google, para o botão "Entrar com Google". Obrigatório a partir do login. Não é secreto | Google Cloud, *APIs e serviços → Credenciais* |
| `BREVO_CHAVE` | Chave da API do Brevo, que manda os e-mails. Obrigatória a partir do login | Brevo, *SMTP e API → Chaves de API*, com acesso **Restrito** e só **E-mails transacionais: Todos**. A chave atual foi criada em 21/12/2026 |
| `EMAIL_REMETENTE` | O remetente dos e-mails, confirmado no Brevo | Brevo, *Remetentes, domínios e IPs dedicados* |
| `EMAILS_ROOT` | O e-mail do root (RN-119). Opcional, separado por vírgula | O dono do produto |
| `VAPID_PUBLICA` e `VAPID_PRIVADA` | O par de chaves das notificações no celular. Opcionais: sem elas, os avisos vão só por e-mail. Com só uma, a API não sobe | `npx web-push generate-vapid-keys`, na pasta do projeto. A privada é secreta |

**A chave do Brevo vence.** A atual vale até **21/12/2027**, e vence antes se passar 90 dias sem uso. Vencida, nenhum e-mail sai, nem o código de login. Antes disso, gere uma chave nova no Brevo, com as mesmas permissões, troque o `BREVO_CHAVE` no Render e apague a antiga. No Brevo, o bloqueio por IP fica desligado, porque o Render muda de IP sem avisar.

**Não troque o par VAPID depois de publicar.** Cada celular se inscreve com a chave pública, e um par novo silencia todos até cada pessoa abrir o site de novo.

**O `DATABASE_URL` precisa terminar com `?uselibpqcompat=true&sslmode=require`.** Sem isso, a API conecta no banco sem criptografia, e os dados passam abertos pela internet. Só com `sslmode=require` a conexão falha, porque o certificado do Supabase não é assinado por uma autoridade pública.

## Acesso ao site (Cloudflare)

A conta do Cloudflare bloqueia por padrão todo endereço que não tenha uma regra de acesso (erro 1050). O Voleka precisa abrir pelo link do WhatsApp sem login (D-01), então ele tem uma regra própria, em *Zero Trust → Controles de acesso → Aplicativos → voleka - Cloudflare Pages*:

- **Destino:** só `voleka.pages.dev`, com o campo *Subdomínio* vazio.
- **Política:** `Acesso Público`, do tipo *Bypass*. Ela também é usada por outro aplicativo da conta, então uma mudança nela vale para os dois.

Se o site passar a pedir login, essa política saiu do aplicativo. Se voltar o erro 1050, o aplicativo foi apagado. Um domínio próprio, no futuro, vai precisar da mesma regra.

## Segredos do GitHub (*Settings → Secrets and variables → Actions*)

| Segredo | O que é |
|---|---|
| `SUPABASE_DB_URL` | O endereço do Session pooler, terminando só com `?sslmode=require` (aqui quem conecta é o `pg_dump`) |
| `AGE_CHAVE_PUBLICA` | A linha `age1…` do par de chaves da cópia. Tem 62 caracteres |

Gere o par com o `age` do Ubuntu (`sudo apt install age`). Versões mais novas, de outras fontes, podem gerar um tipo de chave bem maior, que o GitHub Actions não consegue usar.

### Cuidados com a cópia num repositório público (D-86)

- **A chave privada é a única proteção das cópias.** Ela fica só no gerenciador de senhas. Se vazar, gere outro par, troque o `AGE_CHAVE_PUBLICA` e apague os artefatos antigos no GitHub.
- **O GitHub desliga os workflows agendados depois de 60 dias sem atividade no repositório.** Se o projeto ficar parado, confira em *Actions → Cópia do banco* se ela continua ligada.

## Ordem para publicar pela primeira vez

Os detalhes de cada passo estão nas Tarefas 11 e 12 do [plano da fundação](superpowers/plans/2026-12-03-fundacao.md).

1. **Supabase:** criar o projeto e **desligar a Data API**.
2. **healthchecks.io:** criar o check, com período de 1 minuto e tolerância de 5.
3. **Render:** criar o serviço com as variáveis acima. Conferir `GET /saude`.
4. **`apps/web/src/environments/environment.prod.ts`:** pôr o endereço do Render em `apiUrl`.
5. **Relógio:** rodar [`infra/supabase/relogio.sql`](../infra/supabase/relogio.sql) no SQL Editor. Conferir o check verde depois de 3 minutos.
6. **Cloudflare Pages:** comando `npm ci && npm run build -w @voleka/web`, saída `apps/web/www`, variável `NODE_VERSION=24`.
7. **Cópia do banco:** gerar o par de chaves e criar os dois segredos do GitHub.
8. **Merge na `main`**, e depois a regra que exige o check `verificar` e um pull request.
9. **Cópia do banco:** rodar o workflow à mão e [restaurar a cópia](../infra/restaurar-copia.md). O GitHub só deixa rodar um workflow à mão, ou pelo horário, quando ele já está na `main`.
