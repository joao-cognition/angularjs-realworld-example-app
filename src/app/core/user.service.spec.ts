import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { AppConstants } from './app.constants';
import { authInterceptor } from './auth.interceptor';
import { JwtService } from './jwt.service';
import { User } from './models';
import { UserService } from './user.service';

const user: User = { email: 'a@b.c', token: 'tok', username: 'alice', bio: null, image: null };

describe('UserService', () => {
  let service: UserService;
  let http: HttpTestingController;
  let jwt: JwtService;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([authInterceptor])),
        provideHttpClientTesting(),
      ],
    });
    service = TestBed.inject(UserService);
    http = TestBed.inject(HttpTestingController);
    jwt = TestBed.inject(JwtService);
  });

  afterEach(() => http.verify());

  it('logs in, stores the JWT and sets the current user', () => {
    service.attemptAuth('login', { email: user.email, password: 'pw' }).subscribe();
    const req = http.expectOne(`${AppConstants.api}/users/login`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ user: { email: user.email, password: 'pw' } });
    req.flush({ user });
    expect(jwt.get()).toBe('tok');
    expect(service.current()?.username).toBe('alice');
    expect(service.isAuthenticated()).toBe(true);
  });

  it('registers against /users', () => {
    service
      .attemptAuth('register', { username: 'alice', email: user.email, password: 'pw' })
      .subscribe();
    http.expectOne(`${AppConstants.api}/users`).flush({ user });
    expect(service.isAuthenticated()).toBe(true);
  });

  it('verifyAuth resolves false without a token and makes no request', () => {
    let result: boolean | undefined;
    service.verifyAuth().subscribe((v) => (result = v));
    expect(result).toBe(false);
  });

  it('verifyAuth restores the session from a stored token', () => {
    jwt.save('tok');
    let result: boolean | undefined;
    service.verifyAuth().subscribe((v) => (result = v));
    const req = http.expectOne(`${AppConstants.api}/user`);
    expect(req.request.headers.get('Authorization')).toBe('Token tok');
    req.flush({ user });
    expect(result).toBe(true);
    expect(service.current()?.email).toBe(user.email);
  });

  it('verifyAuth clears an invalid token', () => {
    jwt.save('stale');
    let result: boolean | undefined;
    service.verifyAuth().subscribe((v) => (result = v));
    http
      .expectOne(`${AppConstants.api}/user`)
      .flush({}, { status: 422, statusText: 'Unprocessable' });
    expect(result).toBe(false);
    expect(jwt.get()).toBeNull();
  });

  it('logout clears the user and the token', () => {
    jwt.save('tok');
    service.logout();
    expect(service.current()).toBeNull();
    expect(jwt.get()).toBeNull();
  });

  it('does not restore the session when a settings save finishes after logout', () => {
    service.attemptAuth('login', { email: user.email, password: 'pw' }).subscribe();
    http.expectOne(`${AppConstants.api}/users/login`).flush({ user });
    expect(service.isAuthenticated()).toBe(true);
    service.update({ bio: 'hi' }).subscribe();
    const req = http.expectOne(`${AppConstants.api}/user`);
    jwt.destroy();
    req.flush({ user: { ...user, bio: 'hi' } });
    expect(jwt.get()).toBeNull();
    expect(service.current()?.bio).toBeNull();
  });

  it('does not overwrite a different sign-in when a settings save finishes late', () => {
    service.attemptAuth('login', { email: user.email, password: 'pw' }).subscribe();
    http.expectOne(`${AppConstants.api}/users/login`).flush({ user });
    service.update({ bio: 'hi' }).subscribe();
    const req = http.expectOne(`${AppConstants.api}/user`);
    service.logout();
    jwt.save('mallory-tok');
    req.flush({ user: { ...user, bio: 'hi' } });
    expect(jwt.get()).toBe('mallory-tok');
    expect(service.current()).toBeNull();
  });

  it('ignores a late settings save after a sign-in in another tab', () => {
    service.attemptAuth('login', { email: user.email, password: 'pw' }).subscribe();
    http.expectOne(`${AppConstants.api}/users/login`).flush({ user });
    service.update({ bio: 'hi' }).subscribe();
    const req = http.expectOne(`${AppConstants.api}/user`);
    jwt.save('mallory-tok');
    req.flush({ user: { ...user, bio: 'hi' } });
    expect(jwt.get()).toBe('mallory-tok');
    expect(service.current()?.bio).toBeNull();
  });

  it('applies a settings save for the same session', () => {
    service.attemptAuth('login', { email: user.email, password: 'pw' }).subscribe();
    http.expectOne(`${AppConstants.api}/users/login`).flush({ user });
    service.update({ bio: 'hi' }).subscribe();
    http
      .expectOne(`${AppConstants.api}/user`)
      .flush({ user: { ...user, bio: 'hi', token: 'tok2' } });
    expect(jwt.get()).toBe('tok2');
    expect(service.current()?.bio).toBe('hi');
  });
});
