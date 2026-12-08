import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { UserDataService } from '../../services/user-data.service';

@Component({
  selector: 'app-game-instructions',
  standalone: true,
  imports: [],
  templateUrl: './game-instructions.component.html',
  styleUrl: './game-instructions.component.scss'
})
export class GameInstructionsComponent implements OnInit {
  @Input() gameKey: string = '';
  @Input() title: string = '';
  @Input() instructions: string = '';
  @Input() controls: string[] = [];
  @Output() start = new EventEmitter<void>();

  constructor(private userData: UserDataService) {}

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
