import { Component, Input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { UserDataService } from '../../services/user-data.service';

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

  constructor(private userData: UserDataService) {}

  get isRead(): boolean {
    return this.userData.isWritingRead(this.link);
  }

  markRead(): void {
    this.userData.setWritingRead(this.link, true);
  }

  onToggleRead(event: Event): void {
    const checked = (event.target as HTMLInputElement).checked;
    this.userData.setWritingRead(this.link, checked);
  }
}
