import { Component, OnDestroy } from '@angular/core';
import { ContentRowComponent } from '../../../../misc/content-row/content-row.component';
import { UserDataService } from '../../../../services/user-data.service';
import { BreadcrumbService } from '../../../../services/breadcrumb.service';
import { BOOKS, BookEntry } from './books.data';
import { SHAKESPEARE_PLAYS } from './shakespeare-plays.data';
import { GUTENBERG_TOP100 } from './gutenberg-top100.data';

const ALL_BOOKS: BookEntry[] = [...BOOKS, ...SHAKESPEARE_PLAYS, ...GUTENBERG_TOP100];

export interface BookListRow {
  isFolder: boolean;
  title: string;
  author: string;
  date: string;
  count?: number;
  item?: BookEntry;
}

const FOLDER_AUTHORS = new Set(['William Shakespeare']);

@Component({
  selector: 'app-books-page',
  standalone: true,
  imports: [ContentRowComponent],
  templateUrl: './books-page.component.html',
  styleUrl: './books-page.component.scss'
})
export class BooksPageComponent implements OnDestroy {
  sortKey: 'title' | 'author' | 'date' | 'read' = 'title';
  sortAsc: boolean = true;
  activeFolderAuthor: string | null = null;

  constructor(
    private userData: UserDataService,
    private breadcrumbs: BreadcrumbService
  ) {
    if (typeof sessionStorage !== 'undefined') {
      this.activeFolderAuthor = sessionStorage.getItem('jays_books_active_folder');
      if (this.activeFolderAuthor) {
        this.breadcrumbs.setSubPath([
          { label: this.activeFolderAuthor, link: '/writing/books' }
        ]);
      }
    }
  }

  ngOnDestroy(): void {
    this.breadcrumbs.clearSubPath();
  }

  openFolder(author: string): void {
    this.activeFolderAuthor = author;
    this.breadcrumbs.setSubPath([{ label: author, link: '/writing/books' }]);
    if (typeof sessionStorage !== 'undefined') {
      sessionStorage.setItem('jays_books_active_folder', author);
    }
  }

  closeFolder(): void {
    this.activeFolderAuthor = null;
    this.breadcrumbs.clearSubPath();
    if (typeof sessionStorage !== 'undefined') {
      sessionStorage.removeItem('jays_books_active_folder');
    }
  }

  get displayRows(): BookListRow[] {
    if (this.activeFolderAuthor) {
      return ALL_BOOKS.filter((b) => b.author === this.activeFolderAuthor)
        .map((item) => ({
          isFolder: false,
          title: item.title,
          author: item.author,
          date: item.date,
          item
        }))
        .sort((a, b) => this.compareRows(a, b));
    }

    const counts = new Map<string, number>();
    for (const book of ALL_BOOKS) {
      counts.set(book.author, (counts.get(book.author) ?? 0) + 1);
    }

    const rows: BookListRow[] = [];
    const grouped = new Map<string, BookEntry[]>();
    for (const book of ALL_BOOKS) {
      if (FOLDER_AUTHORS.has(book.author) || (counts.get(book.author) ?? 0) > 1) {
        const list = grouped.get(book.author) ?? [];
        list.push(book);
        grouped.set(book.author, list);
      } else {
        rows.push({
          isFolder: false,
          title: book.title,
          author: book.author,
          date: book.date,
          item: book
        });
      }
    }

    for (const [author, items] of grouped.entries()) {
      rows.push({
        isFolder: true,
        title: 'Multiple Works',
        author,
        date: `${items.length} works`,
        count: items.length
      });
    }

    return rows.sort((a, b) => this.compareRows(a, b));
  }

  private compareRows(a: BookListRow, b: BookListRow): number {
    let cmp = 0;
    if (this.sortKey === 'read') {
      const aRead = a.item && this.userData.isWritingRead('/writing/books/' + this.getBookIndex(a.item)) ? 1 : 0;
      const bRead = b.item && this.userData.isWritingRead('/writing/books/' + this.getBookIndex(b.item)) ? 1 : 0;
      cmp = aRead - bRead;
    } else if (this.sortKey === 'date') {
      cmp = this.parseYear(a.date) - this.parseYear(b.date);
    } else {
      cmp = a[this.sortKey].localeCompare(b[this.sortKey]);
    }
    return this.sortAsc ? cmp : -cmp;
  }

  sortBy(key: 'title' | 'author' | 'date' | 'read'): void {
    if (this.sortKey === key) {
      this.sortAsc = !this.sortAsc;
    } else {
      this.sortKey = key;
      this.sortAsc = key !== 'date';
    }
  }

  getBookIndex(item: BookEntry): number {
    return ALL_BOOKS.indexOf(item);
  }

  private parseYear(date: string): number {
    const num = parseInt(date.replace(/\D/g, ''), 10);
    return date.toUpperCase().includes('BCE') ? -num : num;
  }
}
