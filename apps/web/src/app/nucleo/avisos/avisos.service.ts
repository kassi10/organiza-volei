import { inject, Injectable, signal } from '@angular/core';
import { firstValueFrom, from, timeout } from 'rxjs';
import { ApiService } from '../api/api.service';
import { ArmazenamentoService } from '../armazenamento/armazenamento.service';

/** O endereço deste aparelho que o servidor conhece. */
const APARELHO = 'vk.avisos';
/** O service worker só começa a instalar depois de o app abrir. */
const TEMPO_LIMITE_MS = 20_000;

export type EstadoDosAvisos =
  | 'verificando'
  | 'ativadas'
  | 'desligadas'
  /** A pessoa negou a permissão, e o navegador não deixa perguntar de novo. */
  | 'bloqueadas'
  /** No iPhone, primeiro o app precisa ir para a tela inicial. */
  | 'tela-inicial'
  | 'indisponiveis'
  /** A API não respondeu. */
  | 'sem-resposta';

/** As notificações deste aparelho (documento 14, seção 5.6). */
@Injectable({ providedIn: 'root' })
export class AvisosService {
  private readonly api = inject(ApiService);
  private readonly armazenamento = inject(ArmazenamentoService);

  private readonly estadoAtual = signal<EstadoDosAvisos>('verificando');
  private readonly emAndamento = signal(false);
  private readonly erro = signal(false);
  private verificacao: Promise<void> | null = null;

  readonly estado = this.estadoAtual.asReadonly();
  readonly ativando = this.emAndamento.asReadonly();
  /** A última tentativa de ativar não deu certo. */
  readonly falhou = this.erro.asReadonly();

  /** Descobre como está este aparelho. Com a permissão já dada, inscreve sem perguntar. */
  verificar(): Promise<void> {
    this.verificacao ??= this.descobrir()
      .catch(() => 'sem-resposta' as const)
      .then((estado) => this.estadoAtual.set(estado))
      .finally(() => (this.verificacao = null));
    return this.verificacao;
  }

  /** Alguém entrou ou abriu o app. Se já tinha permitido, o servidor volta a conhecer o aparelho. */
  async retomar(): Promise<void> {
    if (temSuporte() && Notification.permission === 'granted') {
      await this.verificar();
    }
  }

  /** Só dentro de um toque: a pergunta vem antes de qualquer espera, porque o iPhone exige isso. */
  async ativar(): Promise<void> {
    if (this.emAndamento()) {
      return;
    }
    this.emAndamento.set(true);
    this.erro.set(false);
    try {
      const permissao = await Notification.requestPermission();
      await this.verificar();
      this.erro.set(permissao === 'granted' && this.estadoAtual() !== 'ativadas');
    } finally {
      this.emAndamento.set(false);
    }
  }

  /**
   * Quem sai da conta não recebe mais avisos neste aparelho (D-104). Devolve a espera pelo
   * servidor, ou null se ele não conhecia o aparelho.
   */
  desligar(): Promise<void> | null {
    const aparelho = this.armazenamento.ler<string>(APARELHO);
    this.armazenamento.apagar(APARELHO);
    this.estadoAtual.set('verificando');
    this.erro.set(false);
    if (temSuporte()) {
      void desinscrever().catch(() => undefined);
    }
    if (aparelho === null) {
      return null;
    }
    return this.api.esquecerAparelho(aparelho).catch(() => undefined);
  }

  private async descobrir(): Promise<EstadoDosAvisos> {
    const suporte = temSuporte();
    if (!suporte && !faltaATelaInicial()) {
      return 'indisponiveis';
    }
    if (suporte && Notification.permission === 'denied') {
      return 'bloqueadas';
    }
    const { chave } = await this.api.chaveDosAvisos();
    if (chave === null) {
      return 'indisponiveis';
    }
    if (!suporte) {
      return 'tela-inicial';
    }
    if (Notification.permission !== 'granted') {
      return 'desligadas';
    }
    await this.inscrever(chave);
    return 'ativadas';
  }

  private async inscrever(chave: string): Promise<void> {
    const { endpoint, keys } = (await inscreverComChave(chave)).toJSON();
    this.armazenamento.gravar(APARELHO, endpoint);
    await this.api.inscreverAparelho({
      endereco: endpoint!,
      p256dh: keys!['p256dh'],
      auth: keys!['auth'],
    });
  }
}

async function inscreverComChave(chave: string): Promise<PushSubscription> {
  const recepcao = await abrirRecepcao();
  const opcoes = { userVisibleOnly: true, applicationServerKey: chave };
  try {
    return await recepcao.subscribe(opcoes);
  } catch (erro) {
    // A chave do servidor mudou, e a inscrição antiga não recebe mais nada.
    if (!(erro instanceof DOMException && erro.name === 'InvalidStateError')) {
      throw erro;
    }
    await desinscrever();
    return recepcao.subscribe(opcoes);
  }
}

async function desinscrever(): Promise<void> {
  const recepcao = await abrirRecepcao();
  await (await recepcao.getSubscription())?.unsubscribe();
}

/**
 * Direto no navegador, e não pelo SwPush do Angular: ele espera o service worker tomar conta da
 * página, e isso não acontece quando ela abre durante a instalação.
 */
async function abrirRecepcao(): Promise<PushManager> {
  const pronto = from(navigator.serviceWorker.ready).pipe(timeout(TEMPO_LIMITE_MS));
  return (await firstValueFrom(pronto)).pushManager;
}

function temSuporte(): boolean {
  return 'serviceWorker' in navigator && 'Notification' in window && 'PushManager' in window;
}

/** No iPhone, só o app da tela inicial recebe notificações, a partir do iOS 16.4. */
function faltaATelaInicial(): boolean {
  // Só o iPhone e o iPad têm esta propriedade.
  const { standalone, userAgent } = navigator as Navigator & { standalone?: boolean };
  const [, versao, parte] = /OS (\d+)_(\d+)/.exec(userAgent) ?? [];
  const antigo = versao !== undefined && Number(versao) + Number(parte) / 100 < 16.04;
  return standalone === false && !antigo;
}
