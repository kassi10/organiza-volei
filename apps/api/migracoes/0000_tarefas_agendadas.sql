CREATE TABLE "tarefas_agendadas" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"tipo" text NOT NULL,
	"chave" text,
	"vence_em" timestamp with time zone NOT NULL,
	"dados" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"situacao" text DEFAULT 'pendente' NOT NULL,
	"tentativas" integer DEFAULT 0 NOT NULL,
	"ultimo_erro" text,
	"criada_em" timestamp with time zone DEFAULT now() NOT NULL,
	"executada_em" timestamp with time zone,
	CONSTRAINT "tarefas_agendadas_situacao_valida" CHECK (situacao IN ('pendente', 'feita', 'falhou', 'cancelada'))
);
--> statement-breakpoint
CREATE UNIQUE INDEX "tarefas_agendadas_chave_pendente" ON "tarefas_agendadas" USING btree ("chave") WHERE situacao = 'pendente';--> statement-breakpoint
CREATE INDEX "tarefas_agendadas_situacao_vence_em" ON "tarefas_agendadas" USING btree ("situacao","vence_em");