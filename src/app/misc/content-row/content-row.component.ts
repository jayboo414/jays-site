import { Component, Input } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-content-row',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './content-row.component.html',
  styleUrl: './content-row.component.scss'
})
export class ContentRowComponent {
  @Input() title: string = '';
  @Input() author: string = '';
  @Input() date: string = '';
  @Input() link?: string;
}
