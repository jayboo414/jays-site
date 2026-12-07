import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-image-viewer',
  standalone: true,
  imports: [],
  templateUrl: './image-viewer.component.html',
  styleUrl: './image-viewer.component.scss'
})
export class ImageViewerComponent {
  @Input() src: string = '';
  @Input() alt: string = '';

  scale = 1;
  panX = 0;
  panY = 0;

  onLeftClick(event: MouseEvent): void {
    if (this.scale < 20) {
      const nextScale = Math.min(20, this.scale * 1.5);
      this.zoomAtPoint(event, nextScale);
    }
  }

  onRightClick(event: MouseEvent): void {
    event.preventDefault();
    if (this.scale > 1) {
      const next = this.scale / 1.5;
      const nextScale = next < 1.05 ? 1 : next;
      if (nextScale === 1) {
        this.scale = 1;
        this.panX = 0;
        this.panY = 0;
      } else {
        this.zoomAtPoint(event, nextScale);
      }
    }
  }

  private zoomAtPoint(event: MouseEvent, nextScale: number): void {
    const container = event.currentTarget as HTMLElement;
    const rect = container.getBoundingClientRect();
    const offsetX = event.clientX - (rect.left + rect.width / 2);
    const offsetY = event.clientY - (rect.top + rect.height / 2);
    const factor = nextScale / this.scale;

    this.panX = offsetX - factor * (offsetX - this.panX);
    this.panY = offsetY - factor * (offsetY - this.panY);
    this.scale = nextScale;
    this.clampPan(container);
  }

  private clampPan(container: HTMLElement): void {
    const img = container.querySelector('img');
    if (!img) {
      return;
    }
    const maxPanX = Math.max(0, (img.offsetWidth * this.scale - container.clientWidth) / 2);
    const maxPanY = Math.max(0, (img.offsetHeight * this.scale - container.clientHeight) / 2);
    this.panX = Math.max(-maxPanX, Math.min(maxPanX, this.panX));
    this.panY = Math.max(-maxPanY, Math.min(maxPanY, this.panY));
  }
}
