import { Component, OnInit } from '@angular/core';
import { InfiniteNavListComponent } from '../../misc/infinite-nav-list/infinite-nav-list.component';

export const ABOUT_ARTICLES = [
  {
    title: 'About Jay',
    author: 'Jay van Adrichem Boogaert',
    date: '2026',
    paragraphs: ['Add your bio paragraphs here.'],
    showResetCookies: false
  },
  {
    title: 'About the Site',
    author: 'Jay van Adrichem Boogaert',
    date: '2026',
    paragraphs: ['Add paragraphs about the site here.'],
    showResetCookies: true
  }
];

interface NavItem {
  title: string;
  link: string;
  bgImage?: string;
}

@Component({
  selector: 'app-about-page',
  standalone: true,
  imports: [InfiniteNavListComponent],
  templateUrl: './about-page.component.html',
  styleUrl: './about-page.component.scss'
})
export class AboutPageComponent implements OnInit {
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
    { title: 'ABOUT JAY', link: '/about/jay' },
    { title: 'ABOUT THE SITE', link: '/about/site' }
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
