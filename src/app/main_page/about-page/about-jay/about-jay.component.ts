import { Component } from '@angular/core';

@Component({
  selector: 'app-about-jay',
  standalone: true,
  templateUrl: './about-jay.component.html',
  styleUrl: './about-jay.component.scss'
})
export class AboutJayComponent {
  activeTab: 'bio' | 'photos' = 'bio';

  readonly words = [
    'dreamer', 'photographer', 'boy', 'man', 'artist', 'athlete', 'activist',
    'developer', 'engineer', 'runner', 'gamer', 'optimist', 'lover', 'human',
    'brother', 'son', 'student', 'teacher', 'jokester', 'clown', 'adventurer',
    'explorer', 'scientist', 'creative', 'story teller', 'scholar', 'advocate',
    'competitor', 'analyst', 'neighbor', 'citizen', 'voyager', 'romantic',
    'player', 'hustler', 'leader', 'scroller', 'poster', 'friend', 'ally',
    'philosopher', 'dancer', 'visionary', 'tinkerer', 'voter', 'reader',
    'writer', 'cutie', 'penguin', 'alchemist', 'detective', 'wizard', 'American',
    'traveler', 'potato'

  ];
  currentWord = '';
  popping = false;

  constructor() {
    this.pickRandomWord();
  }

  pickRandomWord(animate = false): void {
    const pool = this.words.filter((w) => w !== this.currentWord);
    this.currentWord = pool[Math.floor(Math.random() * pool.length)];
    if (animate) {
      this.popping = false;
      requestAnimationFrame(() => {
        this.popping = true;
        setTimeout(() => (this.popping = false), 450);
      });
    }
  }

  readonly favorites = [
    { subject: 'Book', item: 'The Alchemist by Paulo Coelho' },
    { subject: 'Movie', item: 'The God Father Part II' },
    { subject: 'Song', item: 'Jigsaw Falling Into Place by Radiohead' },
    { subject: 'Color', item: 'Blue' },
    { subject: 'Food', item: 'Bacon cheeseburger' },
    { subject: 'Video game', item: 'Minecraft' },
    { subject: 'Soccer', item: 'Arsenal' },
    { subject: 'Basketball', item: 'Knicks' }
  ];

  readonly socials = [
    { platform: 'Instagram', handle: 'jay_boogaert', url: 'https://www.instagram.com/jay_boogaert/' },
    { platform: 'Instagram', handle: 'jayboo414', url: 'https://www.instagram.com/jayboo414/' },
    { platform: 'LinkedIn', handle: 'Jay van Adrichem Boogaert', url: 'https://www.linkedin.com/search/results/all/?keywords=Jay%20van%20Adrichem%20Boogaert' },
    { platform: 'Strava', handle: 'Jay Boogaert', url: 'https://www.strava.com/athletes/search?query=Jay%20Boogaert' },
    { platform: 'Substack', handle: 'jayboo414', url: 'https://substack.com/@jayboo414' }
  ];
}
