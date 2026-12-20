import { Component, computed, inject } from '@angular/core';
import { JaJogaComponent } from '../../compartilhado/partida/ja-joga.component';
import { VaiSairComponent } from '../../compartilhado/partida/vai-sair.component';
import { RascunhoService } from './rascunho.service';

/** O que muda para quem cria quando ela já tem outra partida no mesmo horário (RN-60). */
@Component({
  selector: 'vk-aviso-do-horario',
  imports: [JaJogaComponent, VaiSairComponent],
  host: { role: 'status' },
  template: `
    @if (horario()?.outroJogo; as jogo) {
      <vk-ja-joga [jogo]="jogo">Você pode organizar esta partida, mas sem jogar.</vk-ja-joga>
    } @else if (vaiSairDe().length > 0) {
      <vk-vai-sair [jogos]="vaiSairDe()"><strong>Ao criar, você sai de:</strong></vk-vai-sair>
    }
  `,
  styles: `
    :host {
      display: block;
    }

    vk-ja-joga,
    vk-vai-sair {
      background: #fff;
      border: 1px solid var(--vk-atencao);
      border-radius: 0.875rem;
      margin-top: 0.875rem;
      padding: 0.75rem 1rem;
    }
  `,
})
export class AvisoDoHorarioComponent {
  private readonly rascunho = inject(RascunhoService);

  protected readonly horario = this.rascunho.meuHorario;
  /** Quem não vai jogar não ocupa o horário, e não sai de nenhuma (D-114). */
  protected readonly vaiSairDe = computed(() =>
    this.rascunho.valores().organizadorJoga ? (this.horario()?.vaiSairDe ?? []) : [],
  );
}
