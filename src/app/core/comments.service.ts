import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import { AppConstants } from './app.constants';
import { Comment } from './models';

@Injectable({ providedIn: 'root' })
export class CommentsService {
  private readonly http = inject(HttpClient);

  private url(slug: string): string {
    return `${AppConstants.api}/articles/${encodeURIComponent(slug)}/comments`;
  }

  add(slug: string, body: string): Observable<Comment> {
    return this.http
      .post<{ comment: Comment }>(this.url(slug), { comment: { body } })
      .pipe(map((res) => res.comment));
  }

  getAll(slug: string): Observable<Comment[]> {
    return this.http.get<{ comments: Comment[] }>(this.url(slug)).pipe(map((res) => res.comments));
  }

  destroy(commentId: Comment['id'], slug: string): Observable<unknown> {
    return this.http.delete(`${this.url(slug)}/${commentId}`);
  }
}
