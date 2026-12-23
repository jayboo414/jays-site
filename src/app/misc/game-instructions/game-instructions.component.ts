import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { UserDataService } from '../../services/user-data.service';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'app-game-instructions',
  standalone: true,
  imports: [TranslatePipe],
  templateUrl: './game-instructions.component.html',
  styleUrl: './game-instructions.component.scss'
})
export class GameInstructionsComponent implements OnInit {
  @Input() gameKey: string = '';
  @Input() title: string = '';
  @Input() instructions: string = '';
  @Input() controls: string[] = [];
  @Output() start = new EventEmitter<void>();

  constructor(
    private userData: UserDataService,
    private translate: TranslateService
  ) {}

  get displayTitle(): string {
    return this.lookup(`GAME_INSTRUCTIONS.${this.gameKey}.TITLE`, this.title);
  }

  get displayInstructions(): string {
    return this.lookup(`GAME_INSTRUCTIONS.${this.gameKey}.DESC`, this.instructions);
  }

  get displayControls(): string[] {
    return this.controls.map((ctrl, idx) =>
      this.lookup(`GAME_INSTRUCTIONS.${this.gameKey}.C${idx}`, ctrl)
    );
  }

  private lookup(key: string, fallback: string): string {
    if (!this.gameKey) return fallback;
    const translated = this.translate.instant(key);
    return translated && translated !== key ? translated : fallback;
  }

  ngOnInit(): void {
    if (this.gameKey && this.userData.shouldSkipInstructions(this.gameKey)) {
      this.start.emit();
    }
  }

  onDontShowAgain(): void {
    if (this.gameKey) {
      this.userData.setSkipInstructions(this.gameKey, true);
    }
    this.start.emit();
  }

  onDisableAll(): void {
    this.userData.disableAllTutorials();
    this.start.emit();
  }

  onStart(): void {
    this.start.emit();
  }
}
