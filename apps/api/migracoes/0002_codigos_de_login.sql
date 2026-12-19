CREATE TABLE "codigos_de_login" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"email" text,
	"hash" text,
	"hash_do_ip" text,
	"tentativas" integer DEFAULT 0 NOT NULL,
	"criado_em" timestamp with time zone NOT NULL,
	"expira_em" timestamp with time zone NOT NULL,
	"usado_em" timestamp with time zone
);
--> statement-breakpoint
ALTER TABLE "codigos_de_login" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE INDEX "codigos_de_login_email_criado_em" ON "codigos_de_login" USING btree ("email","criado_em");--> statement-breakpoint
CREATE INDEX "codigos_de_login_criado_em" ON "codigos_de_login" USING btree ("criado_em");