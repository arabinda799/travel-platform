import { Injectable, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class ImagePreviewService {
  private readonly _visible = signal<boolean>(false);
  private readonly _src = signal<string>('');
  private readonly _title = signal<string>('');

  readonly visible = this._visible.asReadonly();
  readonly src = this._src.asReadonly();
  readonly title = this._title.asReadonly();

  open(src: string | null | undefined, title = ''): void {
    if (!src) return;
    this._src.set(src);
    this._title.set(title);
    this._visible.set(true);
  }

  close(): void {
    this._visible.set(false);
  }
}
