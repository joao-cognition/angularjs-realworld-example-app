import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { Article } from '../../core/models';
import { EditorComponent } from './editor.component';

const article = {
  slug: 'hello',
  title: 'Hello',
  description: 'Desc',
  body: 'Body',
  tagList: ['a', 'b'],
} as Article;

describe('EditorComponent (routed)', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter(
          [
            { path: 'editor', component: EditorComponent },
            {
              path: 'editor/:slug',
              component: EditorComponent,
              resolve: { article: () => article },
            },
          ],
          withComponentInputBinding(),
        ),
      ],
    });
  });

  const value = (el: HTMLElement, selector: string) =>
    (el.querySelector(selector) as HTMLInputElement).value;

  it('renders a blank form for a new article', async () => {
    const harness = await RouterTestingHarness.create('/editor');
    const el = harness.routeNativeElement!;
    expect(value(el, 'input[formControlName=title]')).toBe('');
    expect(el.querySelectorAll('.tag-list .tag-pill').length).toBe(0);
  });

  it('prefills the form for an existing article on first render', async () => {
    const harness = await RouterTestingHarness.create('/editor/hello');
    const el = harness.routeNativeElement!;
    expect(value(el, 'input[formControlName=title]')).toBe('Hello');
    expect(value(el, 'textarea[formControlName=body]')).toBe('Body');
    expect(el.querySelectorAll('.tag-list .tag-default').length).toBe(2);
  });
});
