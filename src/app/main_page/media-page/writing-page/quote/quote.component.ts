import { Component, Input, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { QUOTES } from '../quotes-page/quotes-page.component';

@Component({
  selector: 'app-quote',
  standalone: true,
  imports: [],
  templateUrl: './quote.component.html',
  styleUrl: './quote.component.scss'
})
export class QuoteComponent implements OnInit {
  @Input() author: string = '';
  @Input() date: string = '';
  @Input() quote: string = '';

  constructor(private route: ActivatedRoute) {}

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id !== null) {
      const item = QUOTES[Number(id)];
      if (item) {
        this.author = item.author;
        this.date = item.date;
        this.quote = item.quote;
      }
    }
  }
}
