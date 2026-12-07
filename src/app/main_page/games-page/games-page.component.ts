import { Component, OnInit } from '@angular/core';
import { NavBarComponent } from '../../misc/nav-bar/nav-bar.component';

interface NavItem {
  title: string;
  link: string;
  bgImage?: string;
}

@Component({
  selector: 'app-games-page',
  standalone: true,
  imports: [NavBarComponent],
  templateUrl: './games-page.component.html',
  styleUrl: './games-page.component.scss'
})
export class GamesPageComponent implements OnInit {
  availableImages: string[] = [
    'images/flower_backgrounds/IMG_7433.JPG',
    'images/flower_backgrounds/P1011785.JPG',
    'images/flower_backgrounds/P1011843.JPG',
    'images/flower_backgrounds/P1011855.JPG',
    'images/flower_backgrounds/P1011909.JPG',
    'images/flower_backgrounds/P1011929.JPG',
    'images/flower_backgrounds/P1012178.JPG',
    'images/flower_backgrounds/P1012216.JPG',
    'images/flower_backgrounds/P1012312.JPG',
    'images/flower_backgrounds/P1014435.JPG',
    'images/flower_backgrounds/P1015074.JPG',
    'images/flower_backgrounds/P1015075.JPG',
    'images/flower_backgrounds/P1015079.JPG',
    'images/flower_backgrounds/P1015111.JPG',
    'images/flower_backgrounds/P1015112.JPG'
  ];

  navItems: NavItem[] = [
    { title: 'TIC-TAC-TOE', link: '/games/tic-tac-toe' },
    { title: 'WORD GUESSER', link: '/games/word-guesser' },
    { title: 'PENGUIN FLY', link: '/games/penguin-fly' },
    { title: 'COIN FLIP', link: '/games/coin-flip' }
  ];

  ngOnInit(): void {
    const shuffled = [...this.availableImages].sort(() => Math.random() - 0.5);
    this.navItems = this.navItems.map((item, index) => ({
      ...item,
      bgImage: shuffled[index % shuffled.length]
    }));
  }
}
