import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { AppConstants } from './app.constants';
import { JwtService } from './jwt.service';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const jwt = inject(JwtService);
  const token = jwt.get();
  const sendsToken = !!token && req.url.startsWith(AppConstants.api);
  const request = sendsToken ? req.clone({ setHeaders: { Authorization: `Token ${token}` } }) : req;

  return next(request).pipe(
    catchError((err: unknown) => {
      // Only a rejected token means the session is stale; a 401 from a failed login must reach the form.
      if (sendsToken && err instanceof HttpErrorResponse && err.status === 401) {
        jwt.destroy();
        location.reload();
      }
      return throwError(() => err);
    }),
  );
};
