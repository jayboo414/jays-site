import { Component, Inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { TranslatePipe } from '@ngx-translate/core';
import { AchievementsService } from '../../../services/achievements.service';

interface StickyNote {
  id: number;
  text: string;
  x: number;
  y: number;
}

const STORAGE_KEY = 'jays_site_sticky_notes';

@Component({
  selector: 'app-notepad',
  standalone: true,
  imports: [TranslatePipe],
  templateUrl: './notepad.component.html',
  styleUrl: './notepad.component.scss'
})
export class NotepadComponent {
  notes: StickyNote[] = [];
  private draggingId: number | null = null;
  private dragOffsetX = 0;
  private dragOffsetY = 0;
  private readonly isBrowser: boolean;

  constructor(
    private achievements: AchievementsService,
    @Inject(PLATFORM_ID) platformId: object
  ) {
    this.isBrowser = isPlatformBrowser(platformId);
    if (this.isBrowser) {
      this.loadNotes();
    }
  }

  addNote(): void {
    if (this.notes.length >= 8) return;
    const pos = this.randomPosition();
    this.notes.push({
      id: Date.now() + Math.random(),
      text: '',
      x: pos.x,
      y: pos.y
    });
    this.saveNotes();
  }

  deleteNote(id: number): void {
    this.notes = this.notes.filter((n) => n.id !== id);
    this.saveNotes();
  }

  onTextInput(note: StickyNote, event: Event): void {
    note.text = (event.target as HTMLTextAreaElement).value;
    if (note.text.trim()) {
      this.achievements.trackEvent('note_taker');
    }
    this.saveNotes();
  }

  startDrag(note: StickyNote, event: MouseEvent): void {
    this.draggingId = note.id;
    this.dragOffsetX = event.clientX - note.x;
    this.dragOffsetY = event.clientY - note.y;
  }

  onDrag(event: MouseEvent): void {
    if (this.draggingId === null) return;
    const note = this.notes.find((n) => n.id === this.draggingId);
    if (!note) return;
    note.x = Math.max(0, event.clientX - this.dragOffsetX);
    note.y = Math.max(0, event.clientY - this.dragOffsetY);
  }

  stopDrag(): void {
    if (this.draggingId !== null) {
      this.draggingId = null;
      this.saveNotes();
    }
  }

  private randomPosition(): { x: number; y: number } {
    const maxX = Math.max(100, window.innerWidth - 280);
    const maxY = Math.max(100, window.innerHeight - 360);
    return {
      x: Math.floor(20 + Math.random() * (maxX - 20)),
      y: Math.floor(70 + Math.random() * (maxY - 70))
    };
  }

  private loadNotes(): void {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      try {
        const parsed = JSON.parse(raw) as StickyNote[];
        this.notes = parsed.slice(0, 8).map((n) => {
          const pos = this.randomPosition();
          return { ...n, x: pos.x, y: pos.y };
        });
        while (this.notes.length < 2) {
          this.addNote();
        }
        return;
      } catch {
        // Fallback to empty
      }
    }
    while (this.notes.length < 2) {
      this.addNote();
    }
  }

  private saveNotes(): void {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(this.notes));
  }
}
