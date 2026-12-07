import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  linkedSignal,
} from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { Profile } from '../../core/models';
import { UserService } from '../../core/user.service';
import { AvatarDirective } from '../../shared/avatar.directive';
import { FollowButtonComponent } from '../../shared/follow-button.component';

@Component({
  selector: 'app-profile-page',
  imports: [RouterLink, RouterLinkActive, RouterOutlet, AvatarDirective, FollowButtonComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="profile-page">
      <div class="user-info">
        <div class="container">
          <div class="row">
            <div class="col-xs-12 col-md-10 offset-md-1">
              <img conduitAvatar [src]="profile().image" class="user-img" />
              <h4>{{ profile().username }}</h4>
              <p>{{ profile().bio }}</p>

              @if (isUser()) {
                <a routerLink="/settings" class="btn btn-sm btn-outline-secondary action-btn">
                  <i class="ion-gear-a"></i> Edit Profile Settings
                </a>
              } @else {
                <app-follow-button [profile]="profile()" (profileChange)="profile.set($event)" />
              }
            </div>
          </div>
        </div>
      </div>

      <div class="container">
        <div class="row">
          <div class="col-xs-12 col-md-10 offset-md-1">
            <div class="articles-toggle">
              <ul class="nav nav-pills outline-active">
                <li class="nav-item">
                  <a
                    class="nav-link"
                    [routerLink]="profileUrl()"
                    routerLinkActive="active"
                    [routerLinkActiveOptions]="{ exact: true }"
                  >
                    My Articles
                  </a>
                </li>
                <li class="nav-item">
                  <a
                    class="nav-link"
                    [routerLink]="[profileUrl(), 'favorites']"
                    routerLinkActive="active"
                    >Favorited Articles</a
                  >
                </li>
              </ul>
            </div>

            <router-outlet />
          </div>
        </div>
      </div>
    </div>
  `,
})
export class ProfileComponent {
  private readonly user = inject(UserService);

  /** Resolved by `profileResolver`. */
  readonly resolvedProfile = input.required<Profile>({ alias: 'profile' });
  protected readonly profile = linkedSignal(() => this.resolvedProfile());
  protected readonly isUser = computed(
    () => this.user.current()?.username === this.profile().username,
  );
  protected readonly profileUrl = computed(() => `/@${this.profile().username}`);
}
