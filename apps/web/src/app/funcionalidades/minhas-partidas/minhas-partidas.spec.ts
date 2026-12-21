import type { MeuLugar, MinhasPartidas } from '@voleka/contratos';
import { abrir } from '../../testes/abrir';
import { lugarDeTeste, partidaDeTeste } from '../../testes/partida-de-teste';
import { textoDe } from '../../testes/texto-de';

describe('Minhas partidas', () => {
  beforeEach(() => {
    localStorage.clear();
    localStorage.setItem('vk.token', '"token"');
  });

  it('mostra as próximas e as anteriores em cartões que abrem a partida', async () => {
    const tela = await abrir('/minhas-partidas');
    tela.chamada('/minhas-partidas').flush({
      proximas: [
        partidaDeTeste(),
        partidaDeTeste({ codigo: 'lotada2345', local: null, vagasRestantes: 0 }),
      ],
      anteriores: [partidaDeTeste({ codigo: 'antiga2345', situacao: 'encerrada' })],
    } satisfies MinhasPartidas);
    await tela.pronta();

    const cartoes = [
      ...tela.elemento.querySelectorAll<HTMLAnchorElement>('vk-cartao-da-partida a'),
    ];
    const textos = cartoes.map(textoDe);
    expect(cartoes.map((cartao) => cartao.getAttribute('href'))).toEqual([
      '/p/abcde23456',
      '/p/lotada2345',
      '/p/antiga2345',
    ]);
    expect(textos[0]).toBe(
      'qui, 24/12, 20h às 22h Aberta Organizador Confirmado Vôlei de quadra, 6x6, posições definidas Misto, intermediário a avançado ' +
        'Arena Exemplo 11 vagas, faltam 9 para o mínimo',
    );
    expect(textos[1]).toContain('Local a definir Lotada');
    expect(textos[2]).not.toContain('vagas');
    expect([...tela.elemento.querySelectorAll('h2')].map((h2) => h2.textContent)).toEqual([
      'Próximas',
      'Anteriores',
    ]);
  });

  it('cada cartão diz o lugar da pessoa (documento 12, seção 5)', async () => {
    const tela = await abrir('/minhas-partidas');
    const comLugar = (situacao: MeuLugar['situacao'], lugarNaEspera: number | null = null) =>
      partidaDeTeste({
        codigo: `${situacao}${lugarNaEspera ?? ''}`,
        souAdmin: false,
        souOrganizador: false,
        minha: lugarDeTeste({ situacao, lugarNaEspera }),
      });
    tela.chamada('/minhas-partidas').flush({
      proximas: [
        partidaDeTeste({ codigo: 'joga' }),
        partidaDeTeste({ codigo: 'organiza', minha: null }),
        comLugar('confirmado'),
        comLugar('pendente'),
        comLugar('espera', 2),
        comLugar('convidado'),
        partidaDeTeste({ codigo: 'ajuda', souOrganizador: false, minha: null }),
      ],
      anteriores: [],
    } satisfies MinhasPartidas);
    await tela.pronta();

    const etiquetas = [...tela.elemento.querySelectorAll('vk-cartao-da-partida')].map((cartao) =>
      [...cartao.querySelectorAll('.etiqueta')].map(textoDe),
    );
    expect(etiquetas).toEqual([
      ['Organizador', 'Confirmado'],
      ['Organizador'],
      ['Confirmado'],
      ['Pedido pendente'],
      ['Lista de espera (2º)'],
      ['Convite para confirmar'],
      ['Co-organizador'],
    ]);
  });

  it('sem nenhuma, convida a criar', async () => {
    const tela = await abrir('/minhas-partidas');
    tela.chamada('/minhas-partidas').flush({ proximas: [], anteriores: [] });
    await tela.pronta();

    expect(tela.elemento.textContent).toContain('Você ainda não tem partidas.');
    expect(tela.elemento.querySelector('h2')).toBeNull();
    expect(tela.link('Criar partida')).toBeDefined();
  });

  it('sem conexão, deixa tentar de novo', async () => {
    const tela = await abrir('/minhas-partidas');
    tela.chamada('/minhas-partidas').error(new ProgressEvent('error'));
    await tela.pronta();
    expect(tela.elemento.textContent).toContain('Sem conexão. Tente de novo.');

    tela.botao('Tentar de novo').click();
    tela.chamada('/minhas-partidas').flush({ proximas: [partidaDeTeste()], anteriores: [] });
    await tela.pronta();
    expect(tela.elemento.textContent).toContain('Arena Exemplo');
  });
});
