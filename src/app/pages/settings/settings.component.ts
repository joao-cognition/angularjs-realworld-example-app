import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { toErrors } from '../../core/errors';
import { Errors } from '../../core/models';
import { UserService, UserUpdate } from '../../core/user.service';
import { ListErrorsComponent } from '../../shared/list-errors.component';

@Component({
  selector: 'app-settings-page',
  imports: [ReactiveFormsModule, ListErrorsComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="settings-page">
      <div class="container page">
        <div class="row">
          <div class="col-md-6 offset-md-3 col-xs-12">
            <h1 class="text-xs-center">Your Settings</h1>

            <app-list-errors [errors]="errors()" />

            <form [formGroup]="form" (ngSubmit)="submitForm()">
              <fieldset [disabled]="isSubmitting()">
                <fieldset class="form-group">
                  <input
                    class="form-control"
                    type="text"
                    placeholder="URL of profile picture"
                    formControlName="image"
                  />
                </fieldset>
                <fieldset class="form-group">
                  <input
                    class="form-control form-control-lg"
                    type="text"
                    placeholder="Username"
                    formControlName="username"
                  />
                </fieldset>
                <fieldset class="form-group">
                  <textarea
                    class="form-control form-control-lg"
                    rows="8"
                    placeholder="Short bio about you"
                    formControlName="bio"
                  ></textarea>
                </fieldset>
                <fieldset class="form-group">
                  <input
                    class="form-control form-control-lg"
                    type="email"
                    placeholder="Email"
                    formControlName="email"
                  />
                </fieldset>
                <fieldset class="form-group">
                  <input
                    class="form-control form-control-lg"
                    type="password"
                    placeholder="New Password"
                    formControlName="password"
                  />
                </fieldset>
                <button class="btn btn-lg btn-primary pull-xs-right" type="submit">
                  Update Settings
                </button>
              </fieldset>
            </form>

            <hr />

            <button type="button" class="btn btn-outline-danger" (click)="logout()">
              Or click here to logout.
            </button>
          </div>
        </div>
      </div>
    </div>
  `,
})
export class SettingsComponent {
  private readonly user = inject(UserService);
  private readonly router = inject(Router);
  private readonly current = this.user.current();

  protected readonly form = inject(NonNullableFormBuilder).group({
    image: this.current?.image ?? '',
    username: this.current?.username ?? '',
    bio: this.current?.bio ?? '',
    email: this.current?.email ?? '',
    password: '',
  });
  protected readonly errors = signal<Errors | null>(null);
  protected readonly isSubmitting = signal(false);

  protected submitForm(): void {
    const { password, ...fields } = this.form.getRawValue();
    // The API rejects an empty password, so only send it when the user typed a new one.
    const update: UserUpdate = password ? { ...fields, password } : fields;
    this.isSubmitting.set(true);
    this.user.update(update).subscribe({
      next: (user) => void this.router.navigateByUrl(`/@${user.username}`),
      error: (err) => {
        this.errors.set(toErrors(err));
        this.isSubmitting.set(false);
      },
    });
  }

  protected logout(): void {
    this.user.logout();
    void this.router.navigateByUrl('/');
  }
}
