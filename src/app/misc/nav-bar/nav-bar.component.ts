import { Component, Input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { NavTheme, UserDataService } from '../../services/user-data.service';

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

  constructor(
    private userData: UserDataService,
    private translate: TranslateService
  ) {}

  get displayTitle(): string {
    const raw = (this.title || '').trim();
    if (!raw) return '';
    const key = `NAV.${raw.toUpperCase().replace(/[^A-Z0-9]+/g, '_').replace(/^_|_$/g, '')}`;
    const translated = this.translate.instant(key);
    return translated && translated !== key ? translated : raw;
  }

  get isVisited(): boolean {
    return this.userData.isNavVisited(this.link);
  }

  get navTheme(): NavTheme {
    return this.userData.getNavTheme();
  }

  get navHoverDisabled(): boolean {
    return this.userData.isNavHoverDisabled();
  }

  get customBgColor(): string | null {
    return this.navTheme === 'custom' ? this.userData.getCustomNavBgColor() : null;
  }

  get customTextColor(): string | null {
    return this.navTheme === 'custom' ? this.userData.getCustomNavTextColor() : null;
  }

  get navArrowStyle(): 'default' | 'black' | 'white' | 'custom' {
    return this.userData.getNavArrowStyle();
  }

  get customNavArrowColor(): string | null {
    return this.navArrowStyle === 'custom' ? this.userData.getCustomNavArrowColor() : null;
  }

  get resolvedBgImage(): string {
    if (this.navTheme !== 'default' || !this.bgImage) return 'none';
    const src = this.bgImage.replace('images/flower_backgrounds/', 'images/flower_backgrounds_mobile/');
    return `url(${src})`;
  }

  get resolvedFontSize(): string | null {
    if (typeof window !== 'undefined' && window.innerWidth <= 768) {
      const len = Math.max(this.title.trim().length, 1);
      // Scale to fill ~86% of viewport width without overflowing, capped at 5.2rem
      const vwPerChar = 122 / len;
      return `clamp(1.5rem, ${vwPerChar.toFixed(2)}vw, 5.2rem)`;
    }
    return this.fontSize || null;
  }

  onNavigate(): void {
    this.userData.markNavVisited(this.link);
  }
}
