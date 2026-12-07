import { UrlSegment } from '@angular/router';
import { profileMatcher } from './app.routes';

describe('profileMatcher', () => {
  it('matches /@username and extracts the username', () => {
    const result = profileMatcher([new UrlSegment('@jake', {}), new UrlSegment('favorites', {})]);
    expect(result?.consumed.length).toBe(1);
    expect(result?.posParams?.['username'].path).toBe('jake');
  });

  it('ignores other paths and a bare @', () => {
    expect(profileMatcher([new UrlSegment('article', {})])).toBeNull();
    expect(profileMatcher([new UrlSegment('@', {})])).toBeNull();
    expect(profileMatcher([])).toBeNull();
  });
});
