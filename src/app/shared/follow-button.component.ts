import { ChangeDetectionStrategy, Component, inject, input, output, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Profile } from '../core/models';
import { ProfileService } from '../core/profile.service';
import { UserService } from '../core/user.service';

@Component({
  selector: 'app-follow-button',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <button
      type="button"
      class="btn btn-sm action-btn"
      [class.disabled]="isSubmitting()"
      [class.btn-outline-secondary]="!profile().following"
      [class.btn-secondary]="profile().following"
      (click)="toggle()"
    >
      <i class="ion-plus-round"></i>
      &nbsp; {{ profile().following ? 'Unfollow' : 'Follow' }} {{ profile().username }}
    </button>
  `,
})
export class FollowButtonComponent {
  private readonly profiles = inject(ProfileService);
  private readonly user = inject(UserService);
  private readonly router = inject(Router);

  readonly profile = input.required<Profile>();
  readonly profileChange = output<Profile>();
  protected readonly isSubmitting = signal(false);

  protected toggle(): void {
    if (!this.user.isAuthenticated()) {
      void this.router.navigateByUrl('/register');
      return;
    }
    const profile = this.profile();
    this.isSubmitting.set(true);
    const request = profile.following
      ? this.profiles.unfollow(profile.username)
      : this.profiles.follow(profile.username);
    request.subscribe({
      next: () => {
        this.isSubmitting.set(false);
        this.profileChange.emit({ ...profile, following: !profile.following });
      },
      error: () => this.isSubmitting.set(false),
    });
  }
}
