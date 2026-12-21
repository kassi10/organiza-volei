import { TestBed } from '@angular/core/testing';
import { ArmazenamentoService } from './armazenamento.service';

describe('ArmazenamentoService', () => {
  beforeEach(() => localStorage.clear());
  afterEach(() => vi.restoreAllMocks());

  it('guarda, lê e apaga', () => {
    const armazenamento = TestBed.inject(ArmazenamentoService);

    armazenamento.gravar('vk.teste', { nome: 'Ana' });
    expect(armazenamento.ler('vk.teste')).toEqual({ nome: 'Ana' });

    armazenamento.apagar('vk.teste');
    expect(armazenamento.ler('vk.teste')).toBeNull();
  });

  it('um valor estragado conta como vazio', () => {
    localStorage.setItem('vk.teste', '{quebrado');

    expect(TestBed.inject(ArmazenamentoService).ler('vk.teste')).toBeNull();
  });

  it('com o armazenamento do navegador bloqueado, vale até fechar a página', () => {
    const bloqueado = () => {
      throw new DOMException('bloqueado', 'SecurityError');
    };
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(bloqueado);
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(bloqueado);
    vi.spyOn(Storage.prototype, 'removeItem').mockImplementation(bloqueado);
    const armazenamento = TestBed.inject(ArmazenamentoService);

    expect(armazenamento.ler('vk.teste')).toBeNull();
    armazenamento.gravar('vk.teste', 'valor');
    expect(armazenamento.ler('vk.teste')).toBe('valor');
    armazenamento.apagar('vk.teste');
    expect(armazenamento.ler('vk.teste')).toBeNull();
  });
});
