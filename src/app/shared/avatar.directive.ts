import { Directive, input } from '@angular/core';

export const DEFAULT_AVATAR = 'default-avatar.svg';

/** `<img conduitAvatar [src]="...">` falls back to a bundled image for empty or broken avatar URLs. */
@Directive({
  selector: 'img[conduitAvatar]',
  host: {
    '[src]': 'src() || defaultAvatar',
    '(error)': 'onError($event)',
  },
})
export class AvatarDirective {
  readonly src = input<string | null | undefined>();
  protected readonly defaultAvatar = DEFAULT_AVATAR;

  protected onError(event: Event): void {
    const img = event.target as HTMLImageElement;
    if (!img.src.endsWith(DEFAULT_AVATAR)) {
      img.src = DEFAULT_AVATAR;
    }
  }
}
