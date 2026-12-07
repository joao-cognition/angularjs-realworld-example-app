import { ChangeDetectionStrategy, Component, computed, inject, model, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { ArticlesService } from '../../core/articles.service';
import { Article } from '../../core/models';
import { UserService } from '../../core/user.service';
import { ArticleMetaComponent } from '../../shared/article-meta.component';
import { FavoriteButtonComponent } from '../../shared/favorite-button.component';
import { FollowButtonComponent } from '../../shared/follow-button.component';

@Component({
  selector: 'app-article-actions',
  imports: [RouterLink, ArticleMetaComponent, FavoriteButtonComponent, FollowButtonComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-article-meta [article]="article()">
      @if (canModify()) {
        <span>
          <a class="btn btn-sm btn-outline-secondary" [routerLink]="['/editor', article().slug]">
            <i class="ion-edit"></i> Edit Article
          </a>
          <button
            type="button"
            class="btn btn-sm btn-outline-danger"
            [class.disabled]="isDeleting()"
            (click)="deleteArticle()"
          >
            <i class="ion-trash-a"></i> Delete Article
          </button>
        </span>
      } @else {
        <span>
          <app-follow-button
            [profile]="article().author"
            (profileChange)="article.set({ ...article(), author: $event })"
          />
          <app-favorite-button [article]="article()" (articleChange)="article.set($event)">
            {{ article().favorited ? 'Unfavorite' : 'Favorite' }} Article
            <span class="counter">({{ article().favoritesCount }})</span>
          </app-favorite-button>
        </span>
      }
    </app-article-meta>
  `,
})
export class ArticleActionsComponent {
  private readonly articles = inject(ArticlesService);
  private readonly user = inject(UserService);
  private readonly router = inject(Router);

  readonly article = model.required<Article>();
  protected readonly isDeleting = signal(false);
  protected readonly canModify = computed(
    () => this.user.current()?.username === this.article().author.username,
  );

  protected deleteArticle(): void {
    this.isDeleting.set(true);
    const goHome = () => void this.router.navigateByUrl('/');
    this.articles.destroy(this.article().slug).subscribe({ next: goHome, error: goHome });
  }
}
