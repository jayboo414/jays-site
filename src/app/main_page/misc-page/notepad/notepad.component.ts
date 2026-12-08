import { Component } from '@angular/core';

@Component({
  selector: 'app-notepad',
  standalone: true,
  imports: [],
  templateUrl: './notepad.component.html',
  styleUrl: './notepad.component.scss'
})
export class NotepadComponent {
  text = '';

  constructor() {
    this.text = localStorage.getItem('jays_site_notepad') ?? '';
  }

  onInput(event: Event): void {
    this.text = (event.target as HTMLTextAreaElement).value;
    localStorage.setItem('jays_site_notepad', this.text);
  }

  clear(): void {
    this.text = '';
    localStorage.removeItem('jays_site_notepad');
  }
}
