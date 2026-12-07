import { ChangeDetectionStrategy, Component, computed, effect, inject, input } from '@angular/core';
import { ArticleListConfig, Profile } from '../../core/models';
import { PageTitleStrategy } from '../../core/page-title.strategy';
import { ArticleListComponent } from '../../shared/article-list.component';

@Component({
  selector: 'app-profile-articles',
  imports: [ArticleListComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<app-article-list [limit]="5" [config]="listConfig()" />`,
})
export class ProfileArticlesComponent {
  /** Inherited from the parent route's `profileResolver`. */
  readonly profile = input.required<Profile>();
  /** Set from route data. */
  readonly tab = input.required<'main' | 'favorites'>();

  protected readonly listConfig = computed<ArticleListConfig>(() => {
    const username = this.profile().username;
    return {
      type: 'all',
      filters: this.tab() === 'main' ? { author: username } : { favorited: username },
    };
  });

  constructor() {
    const titles = inject(PageTitleStrategy);
    effect(() => {
      const username = this.profile().username;
      titles.setPageTitle(
        this.tab() === 'main' ? `@${username}` : `Articles favorited by ${username}`,
      );
    });
  }
}
