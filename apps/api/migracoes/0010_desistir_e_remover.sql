CREATE TABLE "desistencias_tardias" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"pessoa_id" uuid NOT NULL,
	"partida_id" uuid NOT NULL,
	"desistiu_em" timestamp with time zone NOT NULL,
	"justificativa" text
);
--> statement-breakpoint
ALTER TABLE "desistencias_tardias" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "participacoes" DROP CONSTRAINT "participacoes_situacao_valida";--> statement-breakpoint
ALTER TABLE "desistencias_tardias" ADD CONSTRAINT "desistencias_tardias_pessoa_id_pessoas_id_fk" FOREIGN KEY ("pessoa_id") REFERENCES "public"."pessoas"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "desistencias_tardias" ADD CONSTRAINT "desistencias_tardias_partida_id_partidas_id_fk" FOREIGN KEY ("partida_id") REFERENCES "public"."partidas"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "desistencias_tardias_pessoa" ON "desistencias_tardias" USING btree ("pessoa_id");--> statement-breakpoint
ALTER TABLE "participacoes" ADD CONSTRAINT "participacoes_situacao_valida" CHECK (situacao IN ('pendente', 'confirmado', 'espera', 'recusado', 'cancelado', 'convidado', 'convite-recusado', 'convite-expirado', 'convite-cancelado', 'desistiu', 'desistiu-tarde', 'removido'));