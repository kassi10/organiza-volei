import { participacaoDeTeste } from '../../../test/fakes/participacao-de-teste.js';
import { partidaDeTeste } from '../../../test/fakes/partida-de-teste.js';
import { convidar } from '../participacao/convidar.js';
import { aprovar } from '../participacao/responder.js';
import { adicionarCoOrganizador, tirarCoOrganizador } from './organizacao.js';
import { adminsDa, ehAdmin } from './partida.js';

const AGORA = new Date('2026-12-19T15:00:00Z');
const FIM = new Date('2026-12-25T01:00:00Z');
const [ANA, BIA, CAIO] = ['pessoa-1', 'pessoa-2', 'pessoa-3'];
const erro = (codigo: string) => expect.objectContaining({ codigo });
const desde = new Date('2026-12-19T13:00:00Z');
const comBia = partidaDeTeste({ coOrganizadores: [{ pessoaId: BIA, desde }] });

describe('co-organizadores (RN-21 e RN-22)', () => {
  it('o organizador adiciona, e a ordem é a de entrada', () => {
    const lista = adicionarCoOrganizador(comBia, CAIO, ANA, AGORA);
    expect(lista).toEqual([
      { pessoaId: BIA, desde },
      { pessoaId: CAIO, desde: AGORA },
    ]);
    expect(adminsDa({ ...comBia, coOrganizadores: lista })).toEqual([ANA, BIA, CAIO]);
  });

  it('quem já organiza continua como está', () => {
    expect(adicionarCoOrganizador(comBia, BIA, ANA, AGORA)).toBe(comBia.coOrganizadores);
    expect(adicionarCoOrganizador(comBia, ANA, ANA, AGORA)).toBe(comBia.coOrganizadores);
  });

  it('são até 5 (D-111)', () => {
    const coOrganizadores = ['a', 'b', 'c', 'd', 'e'].map((pessoaId) => ({ pessoaId, desde }));
    const cheia = partidaDeTeste({ coOrganizadores });
    expect(() => adicionarCoOrganizador(cheia, CAIO, ANA, AGORA)).toThrow(
      erro('MUITOS_CO_ORGANIZADORES'),
    );
    expect(adicionarCoOrganizador(cheia, 'a', ANA, AGORA)).toBe(coOrganizadores);
  });

  it('só o organizador adiciona e tira, e o co-organizador sai sozinho (D-109)', () => {
    expect(() => adicionarCoOrganizador(comBia, CAIO, BIA, AGORA)).toThrow(
      erro('SO_O_ORGANIZADOR'),
    );
    const comDois = partidaDeTeste({
      coOrganizadores: [
        { pessoaId: BIA, desde },
        { pessoaId: CAIO, desde },
      ],
    });
    expect(() => tirarCoOrganizador(comDois, CAIO, BIA, AGORA)).toThrow(erro('SO_O_ORGANIZADOR'));
    expect(() => tirarCoOrganizador(comDois, BIA, 'de-fora', AGORA)).toThrow(
      erro('SO_O_ORGANIZADOR'),
    );
    expect(tirarCoOrganizador(comDois, BIA, BIA, AGORA)).toEqual([{ pessoaId: CAIO, desde }]);
    expect(tirarCoOrganizador(comDois, CAIO, ANA, AGORA)).toEqual([{ pessoaId: BIA, desde }]);
  });

  it('ninguém tira o organizador, nem ele mesmo', () => {
    expect(() => tirarCoOrganizador(comBia, ANA, BIA, AGORA)).toThrow(erro('SO_O_ORGANIZADOR'));
    expect(tirarCoOrganizador(comBia, ANA, ANA, AGORA)).toBe(comBia.coOrganizadores);
    expect(ehAdmin(comBia, ANA)).toBe(true);
  });

  it('durante o jogo ainda muda, e depois do fim, não', () => {
    const durante = new Date('2026-12-25T00:00:00Z');
    expect(adicionarCoOrganizador(comBia, CAIO, ANA, durante)).toHaveLength(2);
    expect(() => adicionarCoOrganizador(comBia, CAIO, ANA, FIM)).toThrow(erro('PARTIDA_ENCERRADA'));
    expect(() => tirarCoOrganizador(comBia, BIA, ANA, FIM)).toThrow(erro('PARTIDA_ENCERRADA'));
  });

  it('o co-organizador aprova pedidos e convida fixos', () => {
    expect(aprovar(comBia, [participacaoDeTeste({ pessoaId: CAIO })], BIA, AGORA)).toMatchObject([
      { situacao: 'confirmado', respondidoPor: BIA },
    ]);
    expect(convidar(comBia, new Map(), [CAIO], BIA, AGORA)).toMatchObject([{ convidadoPor: BIA }]);
  });
});
