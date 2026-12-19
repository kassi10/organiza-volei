-- Relógio do Voleka: a cada minuto, o banco chama POST /interno/relogio na API
-- (documento 14, seção 5.5).
--
-- Como rodar, no SQL Editor do Supabase:
--   1. Guarde o segredo no Vault. Rode a linha abaixo sozinha, com o valor de RELOGIO_SEGREDO
--      colado na hora. NUNCA salve o valor neste arquivo.
--
--        select vault.create_secret('<RELOGIO_SEGREDO>', 'relogio_segredo');
--
--   2. Rode o resto do arquivo. Se o endereço da API no Render mudar, troque a url abaixo.
--
-- Pode rodar de novo: cron.schedule com o mesmo nome substitui o agendamento anterior.

create extension if not exists pg_cron;
create extension if not exists pg_net;

-- O tempo limite de 30 s cobre uma execução lenta. Se a API estiver dormindo, a chamada serve
-- para acordá-la, e a do minuto seguinte processa o atraso.
select cron.schedule(
  'voleka-relogio',
  '* * * * *',
  $$
  select net.http_post(
    url := 'https://organiza-volei.onrender.com/interno/relogio',
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'X-Relogio-Segredo',
      (select decrypted_secret from vault.decrypted_secrets where name = 'relogio_segredo')
    ),
    body := '{}'::jsonb,
    timeout_milliseconds := 30000
  );
  $$
);

-- O pg_cron guarda uma linha por execução e nunca apaga. São 1.440 por dia, num banco de 500 MB.
select cron.schedule(
  'voleka-limpar-historico-do-cron',
  '30 6 * * *',
  $$ delete from cron.job_run_details where end_time < now() - interval '7 days' $$
);

-- Para conferir, depois de alguns minutos (status_code deve ser 200):
--   select status_code, content, error_msg, created from net._http_response order by id desc limit 5;
--
-- Para parar o relógio:
--   select cron.unschedule('voleka-relogio');
