import { Component } from '@angular/core';
import { MusicService } from '../../../services/music.service';

@Component({
  selector: 'app-music-page',
  standalone: true,
  templateUrl: './music-page.component.html',
  styleUrl: './music-page.component.scss'
})
export class MusicPageComponent {
  constructor(public music: MusicService) {}

  onSongClick(index: number): void {
    if (this.music.currentIndex === index && this.music.isOverlayOpen) {
      this.music.togglePlay();
    } else {
      this.music.play(index);
    }
  }
}
