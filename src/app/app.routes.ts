import { Routes, UrlMatchResult, UrlSegment } from '@angular/router';
import { authGuard, guestGuard } from './core/auth.guards';
import { articleResolver, editableArticleResolver, profileResolver } from './core/resolvers';

/** Matches `/@:username` (Angular route paths can't mix a literal `@` with a param in one segment). */
export function profileMatcher(segments: UrlSegment[]): UrlMatchResult | null {
  const [first] = segments;
  if (first && first.path.length > 1 && first.path.startsWith('@')) {
    return { consumed: [first], posParams: { username: new UrlSegment(first.path.slice(1), {}) } };
  }
  return null;
}

export const routes: Routes = [
  {
    path: '',
    title: 'Home',
    loadComponent: () => import('./pages/home/home.component').then((m) => m.HomeComponent),
  },
  {
    path: 'login',
    title: 'Sign in',
    canActivate: [guestGuard],
    data: { authType: 'login' },
    loadComponent: () => import('./pages/auth/auth.component').then((m) => m.AuthComponent),
  },
  {
    path: 'register',
    title: 'Sign up',
    canActivate: [guestGuard],
    data: { authType: 'register' },
    loadComponent: () => import('./pages/auth/auth.component').then((m) => m.AuthComponent),
  },
  {
    path: 'settings',
    title: 'Settings',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./pages/settings/settings.component').then((m) => m.SettingsComponent),
  },
  {
    path: 'editor',
    title: 'Editor',
    canActivate: [authGuard],
    children: [
      {
        path: '',
        loadComponent: () =>
          import('./pages/editor/editor.component').then((m) => m.EditorComponent),
      },
      {
        path: ':slug',
        resolve: { article: editableArticleResolver },
        loadComponent: () =>
          import('./pages/editor/editor.component').then((m) => m.EditorComponent),
      },
    ],
  },
  {
    path: 'article/:slug',
    title: 'Article',
    resolve: { article: articleResolver },
    loadComponent: () =>
      import('./pages/article/article.component').then((m) => m.ArticleComponent),
  },
  {
    matcher: profileMatcher,
    resolve: { profile: profileResolver },
    loadComponent: () =>
      import('./pages/profile/profile.component').then((m) => m.ProfileComponent),
    children: [
      {
        path: '',
        title: 'Profile',
        data: { tab: 'main' },
        loadComponent: () =>
          import('./pages/profile/profile-articles.component').then(
            (m) => m.ProfileArticlesComponent,
          ),
      },
      {
        path: 'favorites',
        title: 'Favorites',
        data: { tab: 'favorites' },
        loadComponent: () =>
          import('./pages/profile/profile-articles.component').then(
            (m) => m.ProfileArticlesComponent,
          ),
      },
    ],
  },
  { path: '**', redirectTo: '' },
];
