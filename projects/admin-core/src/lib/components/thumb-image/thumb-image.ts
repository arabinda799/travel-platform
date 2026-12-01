import { ChangeDetectionStrategy, Component, effect, inject, input, signal } from '@angular/core';
import { ImagePreviewService } from '../../services/image-preview.service';

@Component({
  selector: 'lib-thumb-image',
  standalone: true,
  imports: [],
  templateUrl: './thumb-image.html',
  styleUrl: './thumb-image.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ThumbImageComponent {
  private readonly imagePreview = inject(ImagePreviewService);

  readonly src = input<string | null | undefined>(null);
  readonly alt = input<string>('');
  readonly fallbackIcon = input<string>('image_not_supported');
  readonly previewable = input<boolean>(true);

  readonly state = signal<'loading' | 'loaded' | 'error'>('loading');

  constructor() {
    effect(() => {
      const s = this.src();
      this.state.set(s ? 'loading' : 'error');
    });
  }

  onLoad(): void { this.state.set('loaded'); }
  onError(): void { this.state.set('error'); }

  openPreview(event: Event): void {
    if (!this.previewable() || !this.src() || this.state() === 'error') return;
    event.stopPropagation();
    this.imagePreview.open(this.src(), this.alt() || 'Image Preview');
  }
}
