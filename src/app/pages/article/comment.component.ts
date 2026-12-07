import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Comment } from '../../core/models';
import { UserService } from '../../core/user.service';
import { AvatarDirective } from '../../shared/avatar.directive';

@Component({
  selector: 'app-comment',
  imports: [RouterLink, DatePipe, AvatarDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="card">
      <div class="card-block">
        <p class="card-text">{{ comment().body }}</p>
      </div>
      <div class="card-footer">
        <a class="comment-author" [routerLink]="['/@' + comment().author.username]">
          <img conduitAvatar [src]="comment().author.image" class="comment-author-img" />
        </a>
        &nbsp;
        <a class="comment-author" [routerLink]="['/@' + comment().author.username]">{{
          comment().author.username
        }}</a>
        <span class="date-posted">{{ comment().createdAt | date: 'longDate' }}</span>
        @if (canModify()) {
          <span class="mod-options">
            <i
              class="ion-trash-a"
              role="button"
              aria-label="Delete comment"
              (click)="delete.emit()"
            ></i>
          </span>
        }
      </div>
    </div>
  `,
})
export class CommentComponent {
  private readonly user = inject(UserService);

  readonly comment = input.required<Comment>();
  readonly delete = output<void>();
  protected readonly canModify = computed(
    () => this.user.current()?.username === this.comment().author.username,
  );
}
