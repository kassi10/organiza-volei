CREATE TABLE "pedidos_feitos" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"pessoa_id" uuid NOT NULL,
	"partida_id" uuid NOT NULL,
	"feito_em" timestamp with time zone NOT NULL
);
--> statement-breakpoint
ALTER TABLE "pedidos_feitos" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "pedidos_feitos" ADD CONSTRAINT "pedidos_feitos_pessoa_id_pessoas_id_fk" FOREIGN KEY ("pessoa_id") REFERENCES "public"."pessoas"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "pedidos_feitos" ADD CONSTRAINT "pedidos_feitos_partida_id_partidas_id_fk" FOREIGN KEY ("partida_id") REFERENCES "public"."partidas"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "pedidos_feitos_pessoa" ON "pedidos_feitos" USING btree ("pessoa_id","feito_em");