import { Component, Input, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { SHORT_STORIES } from '../short-stories-page/short-stories-page.component';

@Component({
  selector: 'app-short-story',
  standalone: true,
  imports: [],
  templateUrl: './short-story.component.html',
  styleUrl: './short-story.component.scss'
})
export class ShortStoryComponent implements OnInit {
  @Input() title: string = '';
  @Input() author: string = '';
  @Input() date: string = '';
  @Input() paragraphs: string[] = [];
  @Input() externalUrl?: string;
  @Input() externalSource?: string;

  constructor(private route: ActivatedRoute) {}

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id !== null) {
      const story = SHORT_STORIES[Number(id)];
      if (story) {
        this.title = story.title;
        this.author = story.author;
        this.date = story.date;
        this.paragraphs = story.paragraphs;
        this.externalUrl = story.externalUrl;
        this.externalSource = story.externalSource;
      }
    }
  }
}
