import { Component, Input, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ARTICLES } from '../articles-page/articles-page.component';
import { ABOUT_ARTICLES } from '../../../about-page/about-page.component';
import { UserDataService } from '../../../../services/user-data.service';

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

  showResetCookies = false;
  cookiesReset = false;

  constructor(
    private route: ActivatedRoute,
    private userData: UserDataService
  ) {}

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    const aboutIndex = this.route.snapshot.data['aboutIndex'];

    if (id !== null) {
      const article = ARTICLES[Number(id)];
      if (article) {
        this.title = article.title;
        this.author = article.author;
        this.date = article.date;
        this.paragraphs = article.paragraphs;
      }
    } else if (aboutIndex !== undefined) {
      const article = ABOUT_ARTICLES[Number(aboutIndex)];
      if (article) {
        this.title = article.title;
        this.author = article.author;
        this.date = article.date;
        this.paragraphs = article.paragraphs;
        this.showResetCookies = article.showResetCookies;
      }
    }
  }

  resetCookies(): void {
    this.userData.resetAll();
    this.cookiesReset = true;
  }
}
