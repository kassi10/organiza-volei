CREATE TABLE "inscricoes_de_aviso" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"pessoa_id" uuid NOT NULL,
	"endereco" text NOT NULL,
	"p256dh" text NOT NULL,
	"auth" text NOT NULL,
	"inscrita_em" timestamp with time zone NOT NULL,
	CONSTRAINT "inscricoes_de_aviso_endereco_unique" UNIQUE("endereco")
);
--> statement-breakpoint
ALTER TABLE "inscricoes_de_aviso" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "inscricoes_de_aviso" ADD CONSTRAINT "inscricoes_de_aviso_pessoa_id_pessoas_id_fk" FOREIGN KEY ("pessoa_id") REFERENCES "public"."pessoas"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "inscricoes_de_aviso_pessoa_id" ON "inscricoes_de_aviso" USING btree ("pessoa_id");