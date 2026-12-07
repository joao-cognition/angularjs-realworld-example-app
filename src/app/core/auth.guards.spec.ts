import { TestBed } from '@angular/core/testing';
import {
  ActivatedRouteSnapshot,
  RouterStateSnapshot,
  UrlTree,
  provideRouter,
} from '@angular/router';
import { Observable, firstValueFrom, of } from 'rxjs';
import { authGuard, guestGuard } from './auth.guards';
import { UserService } from './user.service';

function run(guard: typeof authGuard, authed: boolean): Promise<boolean | UrlTree> {
  TestBed.configureTestingModule({
    providers: [
      provideRouter([]),
      { provide: UserService, useValue: { verifyAuth: () => of(authed) } },
    ],
  });
  const result = TestBed.runInInjectionContext(() =>
    guard({} as ActivatedRouteSnapshot, {} as RouterStateSnapshot),
  );
  return firstValueFrom(result as Observable<boolean | UrlTree>);
}

describe('auth guards', () => {
  it('authGuard lets signed-in users through', async () => {
    expect(await run(authGuard, true)).toBe(true);
  });

  it('authGuard sends guests home', async () => {
    expect(String(await run(authGuard, false))).toBe('/');
  });

  it('guestGuard sends signed-in users home', async () => {
    expect(String(await run(guestGuard, true))).toBe('/');
  });

  it('guestGuard lets guests through', async () => {
    expect(await run(guestGuard, false)).toBe(true);
  });
});
