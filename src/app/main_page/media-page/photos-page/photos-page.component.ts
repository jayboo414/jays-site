import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { InfiniteNavListComponent } from '../../../misc/infinite-nav-list/infinite-nav-list.component';

interface NavItem {
  title: string;
  link: string;
  bgImage?: string;
}

@Component({
  selector: 'app-photos-page',
  standalone: true,
  imports: [InfiniteNavListComponent],
  templateUrl: './photos-page.component.html',
  styleUrl: './photos-page.component.scss'
})
export class PhotosPageComponent implements OnInit {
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
    { title: 'FLOWERS', link: '/photos/flowers' },
    { title: 'ART', link: '/photos/art' },
    { title: 'BUILDINGS', link: '/photos/buildings' },
    { title: 'MUSEUMS', link: '/photos/museums' }
  ];

  category: string | null = null;

  constructor(private route: ActivatedRoute) {}

  ngOnInit(): void {
    this.category = this.route.snapshot.paramMap.get('category');
    const shuffled = [...this.availableImages].sort(() => Math.random() - 0.5);
    this.navItems = [...this.navItems]
      .sort((a, b) => a.title.localeCompare(b.title))
      .map((item, index) => ({
        ...item,
        bgImage: shuffled[index % shuffled.length]
      }));
  }
}
