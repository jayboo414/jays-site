import { Component } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { SoundEffectsService } from '../../services/sound-effects.service';

@Component({
  selector: 'app-mute-button',
  standalone: true,
  imports: [TranslatePipe],
  template: `
    <button class="mute-btn" (click)="sfx.toggleMute()">
      {{ (sfx.isMuted ? 'GAMES_UI.UNMUTE_SFX' : 'GAMES_UI.MUTE_SFX') | translate }}
    </button>
  `,
  styles: [`
    .mute-btn {
      position: fixed;
      top: calc(1.5in + 0.75rem);
      left: 0.75rem;
      z-index: 50;
      padding: 0.4rem 0.75rem;
      font-size: 0.85rem;
      font-weight: bold;
      background: #ffffff;
      color: #000000;
      border: 3px solid #000000;
      cursor: pointer;
    }
    .mute-btn:hover {
      background: #000000;
      color: #ffffff;
    }
    @media (pointer: coarse), (max-width: 768px) {
      .mute-btn {
        display: none;
      }
    }
  `]
})
export class MuteButtonComponent {
  constructor(public sfx: SoundEffectsService) {}
}
