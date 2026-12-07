import {
  ChangeDetectionStrategy,
  Component,
  OnChanges,
  inject,
  input,
  signal,
} from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ArticlesService } from '../../core/articles.service';
import { toErrors } from '../../core/errors';
import { Article, Errors } from '../../core/models';
import { ListErrorsComponent } from '../../shared/list-errors.component';

@Component({
  selector: 'app-editor-page',
  imports: [ReactiveFormsModule, ListErrorsComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="editor-page">
      <div class="container page">
        <div class="row">
          <div class="col-md-10 offset-md-1 col-xs-12">
            <app-list-errors [errors]="errors()" />

            <form [formGroup]="form">
              <fieldset [disabled]="isSubmitting()">
                <fieldset class="form-group">
                  <input
                    class="form-control form-control-lg"
                    type="text"
                    placeholder="Article Title"
                    formControlName="title"
                  />
                </fieldset>
                <fieldset class="form-group">
                  <input
                    class="form-control"
                    type="text"
                    placeholder="What's this article about?"
                    formControlName="description"
                  />
                </fieldset>
                <fieldset class="form-group">
                  <textarea
                    class="form-control"
                    rows="8"
                    placeholder="Write your article (in markdown)"
                    formControlName="body"
                  ></textarea>
                </fieldset>
                <fieldset class="form-group">
                  <input
                    class="form-control"
                    type="text"
                    placeholder="Enter tags"
                    formControlName="tagField"
                    (keydown.enter)="$event.preventDefault(); addTag()"
                  />
                  <div class="tag-list">
                    @for (tag of tagList(); track tag) {
                      <span class="tag-default tag-pill">
                        <i
                          class="ion-close-round"
                          role="button"
                          [attr.aria-label]="'Remove tag ' + tag"
                          (click)="removeTag(tag)"
                        ></i>
                        {{ tag }}
                      </span>
                    }
                  </div>
                </fieldset>
                <button
                  class="btn btn-lg pull-xs-right btn-primary"
                  type="button"
                  (click)="submit()"
                >
                  Publish Article
                </button>
              </fieldset>
            </form>
          </div>
        </div>
      </div>
    </div>
  `,
})
export class EditorComponent implements OnChanges {
  private readonly articles = inject(ArticlesService);
  private readonly router = inject(Router);

  /** Resolved by `editableArticleResolver`; null when creating a new article. */
  readonly article = input<Article | null>(null);

  protected readonly form = inject(NonNullableFormBuilder).group({
    title: '',
    description: '',
    body: '',
    tagField: '',
  });
  protected readonly tagList = signal<string[]>([]);
  protected readonly errors = signal<Errors | null>(null);
  protected readonly isSubmitting = signal(false);

  /** Runs before the first render (and on route input changes), so it never overwrites what the user typed. */
  ngOnChanges(): void {
    const article = this.article();
    this.form.reset({
      title: article?.title ?? '',
      description: article?.description ?? '',
      body: article?.body ?? '',
      tagField: '',
    });
    this.tagList.set([...(article?.tagList ?? [])]);
    this.errors.set(null);
  }

  protected addTag(): void {
    const tag = this.form.controls.tagField.value.trim();
    if (tag && !this.tagList().includes(tag)) {
      this.tagList.update((tags) => [...tags, tag]);
    }
    this.form.controls.tagField.setValue('');
  }

  protected removeTag(tagName: string): void {
    this.tagList.update((tags) => tags.filter((tag) => tag !== tagName));
  }

  protected submit(): void {
    const { title, description, body } = this.form.getRawValue();
    this.isSubmitting.set(true);
    this.articles
      .save({ slug: this.article()?.slug, title, description, body, tagList: this.tagList() })
      .subscribe({
        next: (article) => void this.router.navigate(['/article', article.slug]),
        error: (err) => {
          this.errors.set(toErrors(err));
          this.isSubmitting.set(false);
        },
      });
  }
}
