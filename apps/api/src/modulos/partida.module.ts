import { Module } from '@nestjs/common';
import { MinhaParticipacaoController } from '../adaptadores/entrada/http/minha-participacao.controller.js';
import { PartidasController } from '../adaptadores/entrada/http/partidas.controller.js';
import { PedidosController } from '../adaptadores/entrada/http/pedidos.controller.js';
import { TimeController } from '../adaptadores/entrada/http/time.controller.js';
import { LimiteDeBuscasEmMemoria } from '../adaptadores/saida/memoria/limite-de-buscas-em-memoria.js';
import { Avisos } from '../aplicacao/avisos/avisos.js';
import { AvisosDosPedidos } from '../aplicacao/avisos/avisos-dos-pedidos.js';
import { BuscarPessoas } from '../aplicacao/participacao/buscar-pessoas.js';
import { ConvitesDaPartida } from '../aplicacao/participacao/convites-da-partida.js';
import { MinhaParticipacao } from '../aplicacao/participacao/minha-participacao.js';
import { PedidosDaPartida } from '../aplicacao/participacao/pedidos-da-partida.js';
import { VencerConvite } from '../aplicacao/participacao/vencer-convite.js';
import { CriarPartida } from '../aplicacao/partida/criar-partida.js';
import { ListarJogos } from '../aplicacao/partida/listar-jogos.js';
import { MinhasPartidas } from '../aplicacao/partida/minhas-partidas.js';
import { OrganizacaoDaPartida } from '../aplicacao/partida/organizacao-da-partida.js';
import { VerMeuHorario } from '../aplicacao/partida/ver-meu-horario.js';
import { VerPartida } from '../aplicacao/partida/ver-partida.js';
import { type Agenda, AGENDA } from '../aplicacao/portas/agenda.js';
import { type Participacoes, PARTICIPACOES } from '../aplicacao/portas/participacoes.js';
import { type Partidas, PARTIDAS } from '../aplicacao/portas/partidas.js';
import { type Pessoas, PESSOAS } from '../aplicacao/portas/pessoas.js';
import { type Relogio, RELOGIO } from '../aplicacao/portas/relogio.js';
import { type Segredos, SEGREDOS } from '../aplicacao/portas/segredos.js';
import { type Transacao, TRANSACAO } from '../aplicacao/portas/transacao.js';
import { AvisosModule } from './avisos.module.js';
import { ContaModule } from './conta.module.js';
import { RepositoriosDaPartidaModule } from './repositorios-da-partida.module.js';

/** Tudo o que os casos de uso da partida podem precisar. Cada um declara só o que usa. */
interface Dependencias {
  relogio: Relogio;
  agenda: Agenda;
  transacao: Transacao;
  partidas: Partidas;
  participacoes: Participacoes;
  pessoas: Pessoas;
  segredos: Segredos;
  avisos: Avisos;
  avisosDosPedidos: AvisosDosPedidos;
}

const DEPENDENCIAS = Symbol('DependenciasDaPartida');

const casoDeUso = <T>(classe: new (deps: Dependencias) => T) => ({
  provide: classe,
  inject: [DEPENDENCIAS],
  useFactory: (deps: Dependencias) => new classe(deps),
});

@Module({
  imports: [AvisosModule, ContaModule, RepositoriosDaPartidaModule],
  controllers: [PartidasController, MinhaParticipacaoController, PedidosController, TimeController],
  providers: [
    {
      provide: DEPENDENCIAS,
      inject: [
        RELOGIO,
        AGENDA,
        TRANSACAO,
        PARTIDAS,
        PARTICIPACOES,
        PESSOAS,
        SEGREDOS,
        Avisos,
        AvisosDosPedidos,
      ],
      useFactory: (
        relogio: Relogio,
        agenda: Agenda,
        transacao: Transacao,
        partidas: Partidas,
        participacoes: Participacoes,
        pessoas: Pessoas,
        segredos: Segredos,
        avisos: Avisos,
        avisosDosPedidos: AvisosDosPedidos,
      ): Dependencias => ({
        relogio,
        agenda,
        transacao,
        partidas,
        participacoes,
        pessoas,
        segredos,
        avisos,
        avisosDosPedidos,
      }),
    },
    casoDeUso(CriarPartida),
    casoDeUso(ListarJogos),
    casoDeUso(VerPartida),
    casoDeUso(VerMeuHorario),
    casoDeUso(MinhasPartidas),
    casoDeUso(MinhaParticipacao),
    casoDeUso(PedidosDaPartida),
    casoDeUso(ConvitesDaPartida),
    {
      provide: BuscarPessoas,
      inject: [DEPENDENCIAS],
      useFactory: (deps: Dependencias) =>
        new BuscarPessoas({ ...deps, limite: new LimiteDeBuscasEmMemoria() }),
    },
    casoDeUso(OrganizacaoDaPartida),
    casoDeUso(VencerConvite),
  ],
  exports: [VencerConvite],
})
export class PartidaModule {}
