import { Component, OnInit } from '@angular/core';
import { InfiniteNavListComponent } from '../../misc/infinite-nav-list/infinite-nav-list.component';

interface NavItem {
  title: string;
  link: string;
  bgImage?: string;
}

@Component({
  selector: 'app-misc-page',
  standalone: true,
  imports: [InfiniteNavListComponent],
  templateUrl: './misc-page.component.html',
  styleUrl: './misc-page.component.scss'
})
export class MiscPageComponent implements OnInit {
  availableImages: string[] = [
    'images/flower_backgrounds/IMG_7433.webp',
    'images/flower_backgrounds/P1011785.webp',
    'images/flower_backgrounds/P1011843.webp',
    'images/flower_backgrounds/P1011855.webp',
    'images/flower_backgrounds/P1011909.webp',
    'images/flower_backgrounds/P1011929.webp',
    'images/flower_backgrounds/P1012178.webp',
    'images/flower_backgrounds/P1012216.webp',
    'images/flower_backgrounds/P1012312.webp',
    'images/flower_backgrounds/P1014435.webp',
    'images/flower_backgrounds/P1015074.webp',
    'images/flower_backgrounds/P1015075.webp',
    'images/flower_backgrounds/P1015079.webp',
    'images/flower_backgrounds/P1015111.webp',
    'images/flower_backgrounds/P1015112.webp'
  ];

  navItems: NavItem[] = [
    { title: 'CALCULATOR', link: '/misc/calculator' },
    { title: 'CALENDAR', link: '/misc/calendar' },
    { title: 'NOTE PAD', link: '/misc/notepad' },
    { title: 'WEATHER', link: '/misc/weather' },
    { title: 'CLOCK', link: '/misc/clock' },
    { title: 'CONVERSIONS', link: '/misc/conversions' },
    { title: 'DICTIONARY', link: '/misc/dictionary' },
    { title: 'SCHEDULE', link: '/misc/schedule' },
    { title: 'SEARCH', link: '/misc/search' },
    { title: 'MAP', link: '/map' }
  ];

  ngOnInit(): void {
    const shuffled = [...this.availableImages].sort(() => Math.random() - 0.5);
    this.navItems = [...this.navItems]
      .sort((a, b) => a.title.localeCompare(b.title))
      .map((item, index) => ({
        ...item,
        bgImage: shuffled[index % shuffled.length]
      }));
  }
}
