import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map, throwError } from 'rxjs';
import { AppConstants } from './app.constants';
import { Article, ArticleDraft, ArticleListConfig, ArticlesResponse } from './models';

export interface ArticleQuery {
  type: ArticleListConfig['type'];
  filters: Record<string, string | number>;
}

@Injectable({ providedIn: 'root' })
export class ArticlesService {
  private readonly http = inject(HttpClient);

  private url(slug: string, suffix = ''): string {
    return `${AppConstants.api}/articles/${encodeURIComponent(slug)}${suffix}`;
  }

  query(config: ArticleQuery): Observable<ArticlesResponse> {
    const feed = config.type === 'feed' ? '/feed' : '';
    return this.http.get<ArticlesResponse>(`${AppConstants.api}/articles${feed}`, {
      params: new HttpParams({ fromObject: config.filters }),
    });
  }

  get(slug: string): Observable<Article> {
    if (!slug.trim()) {
      return throwError(() => new Error('Article slug is empty'));
    }
    return this.http.get<{ article: Article }>(this.url(slug)).pipe(map((res) => res.article));
  }

  destroy(slug: string): Observable<unknown> {
    return this.http.delete(this.url(slug));
  }

  save(draft: ArticleDraft): Observable<Article> {
    const { slug, ...article } = draft;
    const request = slug
      ? this.http.put<{ article: Article }>(this.url(slug), { article })
      : this.http.post<{ article: Article }>(`${AppConstants.api}/articles`, { article });
    return request.pipe(map((res) => res.article));
  }

  favorite(slug: string): Observable<Article> {
    return this.http
      .post<{ article: Article }>(this.url(slug, '/favorite'), {})
      .pipe(map((res) => res.article));
  }

  unfavorite(slug: string): Observable<Article> {
    return this.http
      .delete<{ article: Article }>(this.url(slug, '/favorite'))
      .pipe(map((res) => res.article));
  }
}
