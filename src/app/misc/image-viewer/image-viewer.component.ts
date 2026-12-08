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

  private isDragging = false;
  private startX = 0;
  private startY = 0;

  zoomIn(container: HTMLElement): void {
    if (this.scale < 20) {
      const nextScale = Math.min(20, this.scale * 1.5);
      const factor = nextScale / this.scale;
      this.panX *= factor;
      this.panY *= factor;
      this.scale = nextScale;
      this.clampPan(container);
    }
  }

  zoomOut(container: HTMLElement): void {
    if (this.scale > 1) {
      const next = this.scale / 1.5;
      const nextScale = next < 1.05 ? 1 : next;
      if (nextScale === 1) {
        this.scale = 1;
        this.panX = 0;
        this.panY = 0;
      } else {
        const factor = nextScale / this.scale;
        this.panX *= factor;
        this.panY *= factor;
        this.scale = nextScale;
        this.clampPan(container);
      }
    }
  }

  onMouseDown(event: MouseEvent): void {
    if (this.scale <= 1) {
      return;
    }
    this.isDragging = true;
    this.startX = event.clientX - this.panX;
    this.startY = event.clientY - this.panY;
  }

  onMouseMove(event: MouseEvent, container: HTMLElement): void {
    if (!this.isDragging) {
      return;
    }
    this.panX = event.clientX - this.startX;
    this.panY = event.clientY - this.startY;
    this.clampPan(container);
  }

  onMouseUp(): void {
    this.isDragging = false;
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
