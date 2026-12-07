import { HttpErrorResponse } from '@angular/common/http';
import { toErrors } from './errors';

describe('toErrors', () => {
  it('keeps RealWorld field errors', () => {
    const err = new HttpErrorResponse({
      status: 422,
      error: { errors: { email: ['is invalid'], body: "can't be empty" } },
    });
    expect(toErrors(err)).toEqual({ email: ['is invalid'], body: ["can't be empty"] });
  });

  it('maps { message } bodies', () => {
    expect(
      toErrors(new HttpErrorResponse({ status: 401, error: { message: 'invalid credentials' } })),
    ).toEqual({
      error: ['invalid credentials'],
    });
  });

  it('falls back to a generic message', () => {
    expect(toErrors(new Error('boom'))).toEqual({
      error: ['something went wrong, please try again'],
    });
  });
});
