// Variáveis obrigatórias, com valores de teste. Quem precisa do banco troca o DATABASE_URL
// antes de criar o módulo.
process.env.DATABASE_URL = 'postgres://teste:teste@localhost:1/teste';
process.env.RELOGIO_SEGREDO = 'segredo-de-teste-com-32-letras!!';
process.env.ORIGEM_DO_SITE = 'http://localhost:8100';
process.env.LOGIN_SEGREDO = 'segredo-do-login-com-32-letras!!';
process.env.GOOGLE_CLIENT_ID = 'teste.apps.googleusercontent.com';
process.env.MAILPIT_URL = 'http://localhost:1';
delete process.env.HEALTHCHECKS_URL;
delete process.env.EMAILS_ROOT;
delete process.env.BREVO_CHAVE;
delete process.env.VAPID_PUBLICA;
delete process.env.VAPID_PRIVADA;
