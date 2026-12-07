import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  linkedSignal,
  signal,
} from '@angular/core';
import { takeUntilDestroyed, toObservable } from '@angular/core/rxjs-interop';
import { catchError, of, switchMap, tap } from 'rxjs';
import { ArticlesService } from '../core/articles.service';
import { Article, ArticleListConfig, ArticlesResponse } from '../core/models';
import { ArticlePreviewComponent } from './article-preview.component';
import { ListPaginationComponent } from './list-pagination.component';

@Component({
  selector: 'app-article-list',
  imports: [ArticlePreviewComponent, ListPaginationComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @for (article of articles(); track article.slug) {
      <app-article-preview [article]="article" />
    }

    @if (loading()) {
      <div class="article-preview">Loading articles...</div>
    } @else if (!articles().length) {
      <div class="article-preview">No articles are here... yet.</div>
    }

    @if (totalPages() > 1) {
      <app-list-pagination
        [totalPages]="totalPages()"
        [currentPage]="currentPage()"
        (pageChange)="currentPage.set($event)"
      />
    }
  `,
})
export class ArticleListComponent {
  private readonly articlesService = inject(ArticlesService);

  readonly limit = input(10);
  readonly config = input.required<ArticleListConfig>();

  /** Resets to page 1 whenever a new list config comes in. */
  protected readonly currentPage = linkedSignal({ source: this.config, computation: () => 1 });
  protected readonly articles = linkedSignal<ArticleListConfig, Article[]>({
    source: this.config,
    computation: () => [],
  });
  protected readonly loading = signal(false);
  protected readonly totalPages = signal(0);
  private readonly query = computed(() => ({
    page: this.currentPage(),
    config: this.config(),
    limit: this.limit(),
  }));

  constructor() {
    toObservable(this.query)
      .pipe(
        tap(() => this.loading.set(true)),
        switchMap(({ page, config, limit }) =>
          this.articlesService
            .query({
              type: config.type,
              filters: { ...config.filters, limit, offset: limit * (page - 1) },
            })
            .pipe(catchError(() => of<ArticlesResponse>({ articles: [], articlesCount: 0 }))),
        ),
        takeUntilDestroyed(),
      )
      .subscribe((res) => {
        this.loading.set(false);
        this.articles.set(res.articles);
        this.totalPages.set(Math.ceil(res.articlesCount / this.limit()));
      });
  }
}
