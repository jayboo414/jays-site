import { Component, Input, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { POEMS } from '../poems-page/poems-page.component';

@Component({
  selector: 'app-poem',
  standalone: true,
  imports: [],
  templateUrl: './poem.component.html',
  styleUrl: './poem.component.scss'
})
export class PoemComponent implements OnInit {
  @Input() title: string = '';
  @Input() author: string = '';
  @Input() date: string = '';
  @Input() lines: string[] = [];

  constructor(private route: ActivatedRoute) {}

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id !== null) {
      const poem = POEMS[Number(id)];
      if (poem) {
        this.title = poem.title;
        this.author = poem.author;
        this.date = poem.date;
        this.lines = poem.lines;
      }
    }
  }
}
