import { Component, Input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { UserDataService } from '../../services/user-data.service';

@Component({
  selector: 'app-nav-bar',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './nav-bar.component.html',
  styleUrl: './nav-bar.component.scss'
})
export class NavBarComponent {
  @Input() title: string = '';
  @Input() link: string = '';
  @Input() bgImage: string = '';
  @Input() fontSize?: string;

  constructor(private userData: UserDataService) {}

  get isVisited(): boolean {
    return this.userData.isNavVisited(this.link);
  }

  onNavigate(): void {
    this.userData.markNavVisited(this.link);
  }
}
