import { ChangeDetectionStrategy, Component, inject, input, output, signal } from '@angular/core';
import { Router } from '@angular/router';
import { ArticlesService } from '../core/articles.service';
import { Article } from '../core/models';
import { UserService } from '../core/user.service';

@Component({
  selector: 'app-favorite-button',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <button
      type="button"
      class="btn btn-sm"
      [class.disabled]="isSubmitting()"
      [class.btn-outline-primary]="!article().favorited"
      [class.btn-primary]="article().favorited"
      (click)="toggle()"
    >
      <i class="ion-heart"></i> <ng-content />
    </button>
  `,
})
export class FavoriteButtonComponent {
  private readonly articles = inject(ArticlesService);
  private readonly user = inject(UserService);
  private readonly router = inject(Router);

  readonly article = input.required<Article>();
  readonly articleChange = output<Article>();
  protected readonly isSubmitting = signal(false);

  protected toggle(): void {
    if (!this.user.isAuthenticated()) {
      void this.router.navigateByUrl('/register');
      return;
    }
    const article = this.article();
    this.isSubmitting.set(true);
    const request = article.favorited
      ? this.articles.unfavorite(article.slug)
      : this.articles.favorite(article.slug);
    request.subscribe({
      next: () => {
        this.isSubmitting.set(false);
        this.articleChange.emit({
          ...article,
          favorited: !article.favorited,
          favoritesCount: article.favoritesCount + (article.favorited ? -1 : 1),
        });
      },
      error: () => this.isSubmitting.set(false),
    });
  }
}
