CREATE TABLE "participacoes" (
	"partida_id" uuid NOT NULL,
	"pessoa_id" uuid NOT NULL,
	"situacao" text NOT NULL,
	"posicoes" text[] NOT NULL,
	"desde" timestamp with time zone NOT NULL,
	CONSTRAINT "participacoes_partida_id_pessoa_id_pk" PRIMARY KEY("partida_id","pessoa_id")
);
--> statement-breakpoint
ALTER TABLE "participacoes" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "partidas" (
	"id" uuid PRIMARY KEY NOT NULL,
	"codigo" text NOT NULL,
	"organizador_id" uuid NOT NULL,
	"chave" uuid NOT NULL,
	"cidade" text NOT NULL,
	"modalidade" text NOT NULL,
	"categoria" text NOT NULL,
	"nivel_de" text,
	"nivel_ate" text,
	"formato" text NOT NULL,
	"jeito_de_jogar" text,
	"bloqueio_conta_toque" boolean,
	"usa_libero" boolean,
	"outras_regras" text,
	"inicio" timestamp with time zone NOT NULL,
	"duracao_min" integer NOT NULL,
	"quadra" text,
	"endereco" text,
	"vagas" integer NOT NULL,
	"minimo" integer NOT NULL,
	"prazo_para_fechar" timestamp with time zone NOT NULL,
	"prazo_para_desistir" timestamp with time zone NOT NULL,
	"preco_centavos" integer,
	"orientacoes" text,
	"publica" boolean NOT NULL,
	"criada_em" timestamp with time zone NOT NULL,
	CONSTRAINT "partidas_codigo_unique" UNIQUE("codigo"),
	CONSTRAINT "partidas_organizador_chave" UNIQUE("organizador_id","chave"),
	CONSTRAINT "partidas_minimo_cabe" CHECK ("partidas"."minimo" <= "partidas"."vagas")
);
--> statement-breakpoint
ALTER TABLE "partidas" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "participacoes" ADD CONSTRAINT "participacoes_partida_id_partidas_id_fk" FOREIGN KEY ("partida_id") REFERENCES "public"."partidas"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "participacoes" ADD CONSTRAINT "participacoes_pessoa_id_pessoas_id_fk" FOREIGN KEY ("pessoa_id") REFERENCES "public"."pessoas"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "partidas" ADD CONSTRAINT "partidas_organizador_id_pessoas_id_fk" FOREIGN KEY ("organizador_id") REFERENCES "public"."pessoas"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "participacoes_pessoa_id" ON "participacoes" USING btree ("pessoa_id");--> statement-breakpoint
CREATE INDEX "partidas_inicio" ON "partidas" USING btree ("inicio");