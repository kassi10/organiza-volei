import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import type {
  EdicaoDoPerfil,
  NovaPartida,
  PartidaDaApi,
  PedidoDeCadastro,
  PessoaLogada,
  RespostaDeLogin,
} from '@voleka/contratos';
import { firstValueFrom, type Observable, timeout } from 'rxjs';
import { environment } from '../../../environments/environment';

/** Depois disto, a tela avisa que está sem conexão, em vez de ficar esperando para sempre. */
const TEMPO_LIMITE_MS = 20_000;

/** As chamadas à API do Voleka. O tokenInterceptor põe o token em todas. */
@Injectable({ providedIn: 'root' })
export class ApiService {
  private readonly http = inject(HttpClient);

  eu(): Promise<PessoaLogada> {
    return esperar(this.http.get<PessoaLogada>(endereco('/eu')));
  }

  editarPerfil(dados: EdicaoDoPerfil): Promise<PessoaLogada> {
    return esperar(this.http.patch<PessoaLogada>(endereco('/eu'), dados));
  }

  sair(): Promise<void> {
    return this.postar('/sair');
  }

  pedirCodigo(email: string): Promise<void> {
    return this.postar('/login/codigo', { email });
  }

  conferirCodigo(email: string, codigo: string): Promise<RespostaDeLogin> {
    return this.postar('/login/codigo/conferir', { email, codigo });
  }

  entrarComGoogle(credencial: string): Promise<RespostaDeLogin> {
    return this.postar('/login/google', { credencial });
  }

  cadastrar(pedido: PedidoDeCadastro): Promise<RespostaDeLogin> {
    return this.postar('/cadastro', pedido);
  }

  criarPartida(nova: NovaPartida): Promise<PartidaDaApi> {
    return this.postar('/partidas', nova);
  }

  private postar<T>(rota: string, corpo: object = {}): Promise<T> {
    return esperar(this.http.post<T>(endereco(rota), corpo));
  }
}

function endereco(rota: string): string {
  return environment.apiUrl + rota;
}

function esperar<T>(resposta: Observable<T>): Promise<T> {
  return firstValueFrom(resposta.pipe(timeout(TEMPO_LIMITE_MS)));
}
