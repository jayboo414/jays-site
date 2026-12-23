import { isPlatformBrowser } from '@angular/common';
import { Component, Inject, OnDestroy, OnInit, PLATFORM_ID } from '@angular/core';
import { UserDataService } from '../../services/user-data.service';

interface PetState {
  id: 'penguin' | 'dog' | 'cat';
  src: string;
  alt: string;
  x: number;
  dir: 1 | -1;
  speed: number;
  emote: string | null;
  emoteTimer: number;
  bobPhase: number;
}

const EMOTES = ['♥', '♪', '✦', '!', 'zZz', '☀', '~'];

@Component({
  selector: 'app-path-bar-pets',
  standalone: true,
  template: `
    <div class="pets-lane" aria-hidden="true">
      @for (pet of visiblePets; track pet.id) {
        <div
          class="pet-actor"
          [style.left.%]="pet.x"
          [style.transform]="pet.dir === -1 ? 'scaleX(-1)' : 'scaleX(1)'"
        >
          @if (pet.emote) {
            <span
              class="pet-emote"
              [style.transform]="pet.dir === -1 ? 'translateX(-50%) scaleX(-1)' : 'translateX(-50%)'"
            >
              {{ pet.emote }}
            </span>
          }
          <img
            class="pet-sprite"
            [class.hop]="!pet.emote"
            [src]="pet.src"
            [alt]="pet.alt"
            [style.filter]="getPetFilter(pet.id)"
          />
        </div>
      }
    </div>
  `,
  styles: [`
    :host {
      position: absolute;
      inset: 0;
      pointer-events: none;
      overflow: hidden;
      z-index: 2;
    }

    @media (max-width: 768px) {
      :host {
        display: none;
      }
    }

    .pets-lane {
      position: relative;
      width: 100%;
      height: 100%;
    }

    .pet-actor {
      position: absolute;
      bottom: 2px;
      display: flex;
      flex-direction: column;
      align-items: center;
      transition: left 0.14s linear;
    }

    .pet-sprite {
      height: 36px;
      width: auto;
      image-rendering: pixelated;
      display: block;
      filter: drop-shadow(0 2px 3px rgba(0, 0, 0, 0.22));
    }

    .pet-sprite.hop {
      animation: petBob 0.55s ease-in-out infinite alternate;
    }

    .pet-emote {
      position: absolute;
      top: -12px;
      left: 50%;
      background: rgba(255, 255, 255, 0.94);
      color: #000000;
      border: 1.5px solid #000000;
      border-radius: 999px;
      padding: 0 5px;
      font-size: 0.65rem;
      font-weight: 900;
      line-height: 1.25;
      white-space: nowrap;
      box-shadow: 0 2px 5px rgba(0, 0, 0, 0.2);
      animation: emotePop 0.25s ease-out;
    }

    @keyframes petBob {
      from {
        transform: translateY(0);
      }
      to {
        transform: translateY(-2.5px);
      }
    }

    @keyframes emotePop {
      from {
        opacity: 0;
        transform: translateX(-50%) translateY(4px) scale(0.8);
      }
      to {
        opacity: 1;
        transform: translateX(-50%) translateY(0) scale(1);
      }
    }
  `]
})
export class PathBarPetsComponent implements OnInit, OnDestroy {
  private readonly isBrowser: boolean;
  private tickTimer?: ReturnType<typeof setInterval>;

  private pets: PetState[] = [
    { id: 'penguin', src: 'images/pets/penguin.webp', alt: 'Penguin', x: 14, dir: 1, speed: 0.55, emote: null, emoteTimer: 0, bobPhase: 0 },
    { id: 'dog', src: 'images/pets/dog.webp', alt: 'Dog', x: 52, dir: -1, speed: 0.72, emote: null, emoteTimer: 0, bobPhase: 1 },
    { id: 'cat', src: 'images/pets/cat.webp', alt: 'Cat', x: 82, dir: -1, speed: 0.62, emote: null, emoteTimer: 0, bobPhase: 2 }
  ];

  constructor(
    private userData: UserDataService,
    @Inject(PLATFORM_ID) platformId: object
  ) {
    this.isBrowser = isPlatformBrowser(platformId);
  }

  get visiblePets(): PetState[] {
    const enabled = this.userData.getEnabledPets();
    return this.pets.filter((p) => enabled[p.id]);
  }

  getPetFilter(id: 'penguin' | 'dog' | 'cat'): string {
    const scheme = this.userData.getPetColors()[id] ?? 0;
    const base = 'drop-shadow(0 2px 3px rgba(0, 0, 0, 0.22))';
    const palettes: Record<'penguin' | 'dog' | 'cat', string[]> = {
      penguin: [
        base,
        `${base} hue-rotate(190deg) saturate(1.55) brightness(0.95)`,
        `${base} hue-rotate(145deg) saturate(0.75) brightness(1.18)`
      ],
      dog: [
        base,
        `${base} brightness(0.72) contrast(1.25) sepia(0.35)`,
        `${base} grayscale(0.88) brightness(1.12) contrast(1.08)`
      ],
      cat: [
        base,
        `${base} grayscale(0.92) brightness(0.68) contrast(1.3)`,
        `${base} hue-rotate(235deg) saturate(1.25) brightness(1.05)`
      ]
    };
    return palettes[id][scheme] ?? base;
  }

  ngOnInit(): void {
    if (!this.isBrowser) return;
    this.tickTimer = setInterval(() => this.step(), 140);
  }

  ngOnDestroy(): void {
    if (this.tickTimer) {
      clearInterval(this.tickTimer);
    }
  }

  private step(): void {
    const enabled = this.userData.getEnabledPets();
    for (const pet of this.pets) {
      if (!enabled[pet.id]) continue;

      if (pet.emoteTimer > 0) {
        pet.emoteTimer--;
        if (pet.emoteTimer === 0) {
          pet.emote = null;
        }
        continue;
      }

      if (Math.random() < 0.012) {
        pet.emote = EMOTES[Math.floor(Math.random() * EMOTES.length)];
        pet.emoteTimer = 14;
        continue;
      }

      if (Math.random() < 0.015) {
        pet.dir = pet.dir === 1 ? -1 : 1;
      }

      pet.x += pet.dir * pet.speed;
      if (pet.x < 4) {
        pet.x = 4;
        pet.dir = 1;
      } else if (pet.x > 92) {
        pet.x = 92;
        pet.dir = -1;
      }
    }
  }
}
