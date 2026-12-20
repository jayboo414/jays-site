import { Component, OnInit } from '@angular/core';
import { InfiniteNavListComponent } from '../../../../misc/infinite-nav-list/infinite-nav-list.component';

interface NavItem {
  title: string;
  link: string;
  bgImage?: string;
}

@Component({
  selector: 'app-solar-system',
  standalone: true,
  imports: [InfiniteNavListComponent],
  templateUrl: './solar-system.component.html',
  styleUrl: './solar-system.component.scss'
})
export class SolarSystemComponent implements OnInit {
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
    { title: 'GLOBE', link: '/map/globe-amcharts' },
    { title: 'MOON', link: '/map/solar-system/moon' },
    { title: 'SATURN', link: '/map/solar-system/saturn' },
    { title: 'JUPITER', link: '/map/solar-system/jupiter' },
    { title: 'MARS', link: '/map/solar-system/mars' }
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
