import { Component, Input, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ARTICLES } from '../articles-page/articles-page.component';

@Component({
  selector: 'app-article',
  standalone: true,
  imports: [],
  templateUrl: './article.component.html',
  styleUrl: './article.component.scss'
})
export class ArticleComponent implements OnInit {
  @Input() title: string = '';
  @Input() author: string = '';
  @Input() date: string = '';
  @Input() paragraphs: string[] = [];

  constructor(private route: ActivatedRoute) {}

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id !== null) {
      const article = ARTICLES[Number(id)];
      if (article) {
        this.title = article.title;
        this.author = article.author;
        this.date = article.date;
        this.paragraphs = article.paragraphs;
      }
    }
  }
}
