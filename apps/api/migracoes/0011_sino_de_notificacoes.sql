CREATE TABLE "notificacoes" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"pessoa_id" uuid NOT NULL,
	"codigo" text NOT NULL,
	"tipo" text NOT NULL,
	"quem" uuid,
	"dados" jsonb NOT NULL,
	"criada_em" timestamp with time zone NOT NULL,
	"lida_em" timestamp with time zone
);
--> statement-breakpoint
ALTER TABLE "notificacoes" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "notificacoes" ADD CONSTRAINT "notificacoes_pessoa_id_pessoas_id_fk" FOREIGN KEY ("pessoa_id") REFERENCES "public"."pessoas"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "notificacoes" ADD CONSTRAINT "notificacoes_codigo_partidas_codigo_fk" FOREIGN KEY ("codigo") REFERENCES "public"."partidas"("codigo") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "notificacoes" ADD CONSTRAINT "notificacoes_quem_pessoas_id_fk" FOREIGN KEY ("quem") REFERENCES "public"."pessoas"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "notificacoes_pessoa_criada_em" ON "notificacoes" USING btree ("pessoa_id","criada_em");--> statement-breakpoint
CREATE INDEX "notificacoes_criada_em" ON "notificacoes" USING btree ("criada_em");