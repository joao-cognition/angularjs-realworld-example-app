import { TestBed } from '@angular/core/testing';
import { ListErrorsComponent } from './list-errors.component';

describe('ListErrorsComponent', () => {
  it('lists "field message" for every error and nothing when empty', async () => {
    const fixture = TestBed.createComponent(ListErrorsComponent);
    const el = fixture.nativeElement as HTMLElement;
    await fixture.whenStable();
    expect(el.querySelector('.error-messages')).toBeNull();

    fixture.componentRef.setInput('errors', {
      email: ['is invalid', 'is taken'],
      password: ["can't be blank"],
    });
    await fixture.whenStable();
    expect(Array.from(el.querySelectorAll('li')).map((li) => li.textContent?.trim())).toEqual([
      'email is invalid',
      'email is taken',
      "password can't be blank",
    ]);
  });
});
