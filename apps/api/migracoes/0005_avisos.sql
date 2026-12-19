CREATE TABLE "emails_de_aviso" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"enviado_em" timestamp with time zone NOT NULL
);
--> statement-breakpoint
ALTER TABLE "emails_de_aviso" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "partidas" ADD COLUMN "pedidos_avisados_em" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "partidas" ADD COLUMN "pedidos_lembrados_em" timestamp with time zone;--> statement-breakpoint
CREATE INDEX "emails_de_aviso_enviado_em" ON "emails_de_aviso" USING btree ("enviado_em");