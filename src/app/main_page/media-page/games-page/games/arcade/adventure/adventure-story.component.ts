import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ADVENTURE_STORIES, AdventureNode, AdventureOption, AdventureStory } from './adventure-stories.data';
import { SoundEffectsService } from '../../../../../../services/sound-effects.service';
import { UserDataService } from '../../../../../../services/user-data.service';

@Component({
  selector: 'app-adventure-story',
  standalone: true,
  imports: [],
  templateUrl: './adventure-story.component.html',
  styleUrl: './adventure-story.component.scss'
})
export class AdventureStoryComponent implements OnInit {
  story!: AdventureStory;
  currentNode!: AdventureNode;
  stepsTaken = 0;

  constructor(
    private route: ActivatedRoute,
    private sfx: SoundEffectsService,
    private userData: UserDataService
  ) {}

  ngOnInit(): void {
    this.route.paramMap.subscribe((params) => {
      const id = params.get('id') ?? 'kitchen';
      this.story = ADVENTURE_STORIES[id] ?? ADVENTURE_STORIES['kitchen'];
      this.restart(false);
    });
  }

  choose(option: AdventureOption): void {
    const next = this.story.nodes[option.nextId];
    if (!next) return;
    this.currentNode = next;
    this.stepsTaken++;

    if (next.isEnding) {
      if (next.sceneTheme.motif === 'victory') {
        this.sfx.playWin();
      } else {
        this.sfx.playGameOver();
      }
      this.userData.incrementStat(`adventure_${this.story.id}_played`);
    } else {
      this.sfx.playClick();
    }
  }

  restart(playSfx = true): void {
    this.currentNode = this.story.nodes[this.story.startNodeId];
    this.stepsTaken = 0;
    if (playSfx) {
      this.sfx.playClick();
    }
  }
}
