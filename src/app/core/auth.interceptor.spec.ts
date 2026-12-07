import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { AppConstants } from './app.constants';
import { authInterceptor } from './auth.interceptor';
import { JwtService } from './jwt.service';

describe('authInterceptor', () => {
  let client: HttpClient;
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
    client = TestBed.inject(HttpClient);
    http = TestBed.inject(HttpTestingController);
    jwt = TestBed.inject(JwtService);
  });

  afterEach(() => http.verify());

  it('adds the Token header to API calls when logged in', () => {
    jwt.save('tok');
    client.get(`${AppConstants.api}/tags`).subscribe();
    expect(http.expectOne(`${AppConstants.api}/tags`).request.headers.get('Authorization')).toBe(
      'Token tok',
    );
  });

  it('does not send the token to other hosts', () => {
    jwt.save('tok');
    client.get('https://example.com/x').subscribe();
    expect(http.expectOne('https://example.com/x').request.headers.has('Authorization')).toBe(
      false,
    );
  });

  it('leaves the JWT alone on a 401 from a request that sent no token (failed login)', () => {
    let status = 0;
    client
      .post(`${AppConstants.api}/users/login`, {})
      .subscribe({ error: (e) => (status = e.status) });
    http
      .expectOne(`${AppConstants.api}/users/login`)
      .flush({}, { status: 401, statusText: 'Unauthorized' });
    expect(status).toBe(401);
  });
});
