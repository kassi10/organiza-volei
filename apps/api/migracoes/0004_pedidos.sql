ALTER TABLE "participacoes" ALTER COLUMN "desde" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "participacoes" ADD COLUMN "mensagem" text;--> statement-breakpoint
ALTER TABLE "participacoes" ADD COLUMN "pedido_em" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "participacoes" ADD COLUMN "respondido_por" uuid;--> statement-breakpoint
ALTER TABLE "participacoes" ADD COLUMN "respondido_em" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "participacoes" ADD COLUMN "motivo" text;--> statement-breakpoint
ALTER TABLE "participacoes" ADD CONSTRAINT "participacoes_respondido_por_pessoas_id_fk" FOREIGN KEY ("respondido_por") REFERENCES "public"."pessoas"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "participacoes" ADD CONSTRAINT "participacoes_situacao_valida" CHECK (situacao IN ('pendente', 'confirmado', 'espera', 'recusado', 'cancelado'));--> statement-breakpoint
ALTER TABLE "participacoes" ADD CONSTRAINT "participacoes_confirmado_tem_data" CHECK (situacao <> 'confirmado' OR desde IS NOT NULL);