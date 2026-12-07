import { Component } from '@angular/core';
import { ImageViewerComponent } from '../../misc/image-viewer/image-viewer.component';

@Component({
  selector: 'app-map-page',
  standalone: true,
  imports: [ImageViewerComponent],
  templateUrl: './map-page.component.html',
  styleUrl: './map-page.component.scss'
})
export class MapPageComponent {

}
