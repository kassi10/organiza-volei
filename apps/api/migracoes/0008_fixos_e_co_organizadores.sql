CREATE TABLE "co_organizadores" (
	"partida_id" uuid NOT NULL,
	"pessoa_id" uuid NOT NULL,
	"desde" timestamp with time zone NOT NULL,
	CONSTRAINT "co_organizadores_partida_id_pessoa_id_pk" PRIMARY KEY("partida_id","pessoa_id")
);
--> statement-breakpoint
ALTER TABLE "co_organizadores" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "participacoes" DROP CONSTRAINT "participacoes_situacao_valida";--> statement-breakpoint
ALTER TABLE "participacoes" ADD COLUMN "convidado_por" uuid;--> statement-breakpoint
ALTER TABLE "participacoes" ADD COLUMN "convidado_em" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "co_organizadores" ADD CONSTRAINT "co_organizadores_partida_id_partidas_id_fk" FOREIGN KEY ("partida_id") REFERENCES "public"."partidas"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "co_organizadores" ADD CONSTRAINT "co_organizadores_pessoa_id_pessoas_id_fk" FOREIGN KEY ("pessoa_id") REFERENCES "public"."pessoas"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "co_organizadores_pessoa_id" ON "co_organizadores" USING btree ("pessoa_id");--> statement-breakpoint
ALTER TABLE "participacoes" ADD CONSTRAINT "participacoes_convidado_por_pessoas_id_fk" FOREIGN KEY ("convidado_por") REFERENCES "public"."pessoas"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "pessoas_telefone" ON "pessoas" USING btree ("telefone");--> statement-breakpoint
ALTER TABLE "participacoes" ADD CONSTRAINT "participacoes_convidado_tem_data" CHECK (situacao <> 'convidado' OR convidado_em IS NOT NULL);--> statement-breakpoint
ALTER TABLE "participacoes" ADD CONSTRAINT "participacoes_situacao_valida" CHECK (situacao IN ('pendente', 'confirmado', 'espera', 'recusado', 'cancelado', 'convidado', 'convite-recusado', 'convite-expirado', 'convite-cancelado'));