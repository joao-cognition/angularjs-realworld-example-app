import { HttpErrorResponse } from '@angular/common/http';
import { Errors } from './models';

/** RealWorld APIs return `{ errors: { field: [msg] } }`; some backends return `{ message }`. */
export function toErrors(err: unknown): Errors {
  const body = err instanceof HttpErrorResponse ? err.error : null;
  if (body?.errors && typeof body.errors === 'object') {
    return Object.fromEntries(
      Object.entries(body.errors).map(([field, msgs]) => [
        field,
        ([] as string[]).concat(msgs as string[]),
      ]),
    );
  }
  if (typeof body?.message === 'string') {
    return { error: [body.message] };
  }
  return { error: ['something went wrong, please try again'] };
}
