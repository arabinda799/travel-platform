import { ChangeDetectionStrategy, Component, HostListener, inject } from '@angular/core';
import { ImagePreviewService } from '../../services/image-preview.service';

@Component({
  selector: 'lib-image-preview-overlay',
  standalone: true,
  imports: [],
  templateUrl: './image-preview-overlay.html',
  styleUrl: './image-preview-overlay.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ImagePreviewOverlayComponent {
  private readonly previewService = inject(ImagePreviewService);

  readonly visible = this.previewService.visible;
  readonly src = this.previewService.src;
  readonly title = this.previewService.title;

  @HostListener('document:keydown.escape')
  onEscape(): void {
    if (this.visible()) {
      this.close();
    }
  }

  close(): void {
    this.previewService.close();
  }

  openInNewTab(event: Event): void {
    event.stopPropagation();
    const url = this.src();
    if (url) {
      window.open(url, '_blank', 'noopener,noreferrer');
    }
  }
}
