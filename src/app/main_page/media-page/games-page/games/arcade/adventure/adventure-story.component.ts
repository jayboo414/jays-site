import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ADVENTURE_STORIES, AdventureNode, AdventureOption, AdventureStory } from './adventure-stories.data';
import { SoundEffectsService } from '../../../../../../services/sound-effects.service';
import { UserDataService } from '../../../../../../services/user-data.service';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'app-adventure-story',
  standalone: true,
  imports: [TranslatePipe],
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
    private userData: UserDataService,
    private translate: TranslateService
  ) {}

  private tr(key: string, fallback: string): string {
    const t = this.translate.instant(key);
    return t && t !== key ? t : fallback;
  }

  get storyTitle(): string {
    return this.tr(`ADVENTURE.${this.story.id}.TITLE`, this.story.title);
  }

  get nodeText(): string {
    return this.tr(`ADVENTURE.${this.story.id}.NODES.${this.currentNode.id}.TEXT`, this.currentNode.text);
  }

  get nodeCaption(): string {
    return this.tr(`ADVENTURE.${this.story.id}.NODES.${this.currentNode.id}.CAPTION`, this.currentNode.sceneTheme.caption);
  }

  optionLabel(opt: AdventureOption, idx: number): string {
    return this.tr(`ADVENTURE.${this.story.id}.NODES.${this.currentNode.id}.O${idx}`, opt.label);
  }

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
