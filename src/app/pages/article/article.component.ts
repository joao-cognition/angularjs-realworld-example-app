import {
  ChangeDetectionStrategy,
  Component,
  effect,
  inject,
  input,
  linkedSignal,
  signal,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { CommentsService } from '../../core/comments.service';
import { Article, Comment, Errors } from '../../core/models';
import { PageTitleStrategy } from '../../core/page-title.strategy';
import { UserService } from '../../core/user.service';
import { toErrors } from '../../core/errors';
import { AvatarDirective } from '../../shared/avatar.directive';
import { ListErrorsComponent } from '../../shared/list-errors.component';
import { MarkdownPipe } from '../../shared/markdown.pipe';
import { ArticleActionsComponent } from './article-actions.component';
import { CommentComponent } from './comment.component';

@Component({
  selector: 'app-article-page',
  imports: [
    FormsModule,
    RouterLink,
    AvatarDirective,
    ListErrorsComponent,
    MarkdownPipe,
    ArticleActionsComponent,
    CommentComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="article-page">
      <div class="banner">
        <div class="container">
          <h1>{{ article().title }}</h1>
          <div class="article-meta">
            <app-article-actions [(article)]="article" />
          </div>
        </div>
      </div>

      <div class="container page">
        <div class="row article-content">
          <div class="col-xs-12">
            <div [innerHTML]="article().body | markdown"></div>
            <ul class="tag-list">
              @for (tag of article().tagList; track tag) {
                <li class="tag-default tag-pill tag-outline">{{ tag }}</li>
              }
            </ul>
          </div>
        </div>

        <hr />

        <div class="article-actions">
          <app-article-actions [(article)]="article" />
        </div>

        <div class="row">
          <div class="col-xs-12 col-md-8 offset-md-2">
            @if (user.current(); as currentUser) {
              <div>
                <app-list-errors [errors]="commentErrors()" />
                <form class="card comment-form" (ngSubmit)="addComment()">
                  <fieldset [disabled]="isSubmitting()">
                    <div class="card-block">
                      <textarea
                        class="form-control"
                        placeholder="Write a comment..."
                        rows="3"
                        name="body"
                        [(ngModel)]="commentBody"
                      ></textarea>
                    </div>
                    <div class="card-footer">
                      <img conduitAvatar [src]="currentUser.image" class="comment-author-img" />
                      <button class="btn btn-sm btn-primary" type="submit">Post Comment</button>
                    </div>
                  </fieldset>
                </form>
              </div>
            } @else {
              <div>
                <a routerLink="/login">Sign in</a> or <a routerLink="/register">sign up</a> to add
                comments on this article.
              </div>
            }

            @for (comment of comments(); track comment.id) {
              <app-comment [comment]="comment" (delete)="deleteComment(comment)" />
            }
          </div>
        </div>
      </div>
    </div>
  `,
})
export class ArticleComponent {
  private readonly commentsService = inject(CommentsService);
  protected readonly user = inject(UserService);

  /** Resolved by `articleResolver`. */
  readonly resolvedArticle = input.required<Article>({ alias: 'article' });
  protected readonly article = linkedSignal(() => this.resolvedArticle());
  protected readonly comments = signal<Comment[]>([]);
  protected readonly commentErrors = signal<Errors | null>(null);
  protected readonly isSubmitting = signal(false);
  protected commentBody = '';

  constructor() {
    const titles = inject(PageTitleStrategy);
    effect((onCleanup) => {
      const { slug, title } = this.resolvedArticle();
      titles.setPageTitle(title);
      this.comments.set([]);
      const sub = this.commentsService
        .getAll(slug)
        .subscribe((comments) => this.comments.set(comments));
      onCleanup(() => sub.unsubscribe());
    });
  }

  protected addComment(): void {
    this.isSubmitting.set(true);
    this.commentsService.add(this.article().slug, this.commentBody).subscribe({
      next: (comment) => {
        this.comments.update((comments) => [comment, ...comments]);
        this.commentBody = '';
        this.commentErrors.set(null);
        this.isSubmitting.set(false);
      },
      error: (err) => {
        this.commentErrors.set(toErrors(err));
        this.isSubmitting.set(false);
      },
    });
  }

  protected deleteComment(comment: Comment): void {
    this.commentsService
      .destroy(comment.id, this.article().slug)
      .subscribe(() => this.comments.update((comments) => comments.filter((c) => c !== comment)));
  }
}
