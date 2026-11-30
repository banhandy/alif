import { CommonModule } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import {
  IonButton,
  IonContent,
  IonIcon,
  IonInput,
  IonInputPasswordToggle,
  ToastController,
} from '@ionic/angular';
import { AuthService } from '../../core/services/auth.service';
import { AppHeaderComponent } from '../../shared/components/app-header/app-header.component';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterLink,
    AppHeaderComponent,
    IonContent,
    IonInput,
    IonInputPasswordToggle,
    IonButton,
    IonIcon,
  ],
  template: `
    <app-header title="Login" [showBack]="true"></app-header>

    <ion-content class="ion-padding">
      <div class="auth-card alif-card">
        <div class="auth-header">
          <img src="assets/img/logo_banner.png" alt="Alif Galeri Hijab" />
          <h1>Masuk ke Akun Anda</h1>
          <p class="muted-text">Silakan login untuk melanjutkan belanja &amp; pantau Keep.</p>
        </div>

        <form [formGroup]="form" (ngSubmit)="submit()" class="auth-form">
          <ion-input
            label="Username atau Email"
            labelPlacement="floating"
            fill="outline"
            formControlName="usernameOrEmail"
            placeholder="demo@alifgalerihijab.com"
          ></ion-input>

          <ion-input
            type="password"
            label="Password"
            labelPlacement="floating"
            fill="outline"
            formControlName="password"
          >
            <ion-input-password-toggle slot="end"></ion-input-password-toggle>
          </ion-input>

          @if (errorMessage()) {
            <div class="error-banner">{{ errorMessage() }}</div>
          }

          <ion-button
            type="submit"
            expand="block"
            [disabled]="form.invalid || loading()"
          >
            <ion-icon name="log-in-outline" slot="start"></ion-icon>
            Login
          </ion-button>
        </form>

        <div class="demo-box">
          <div class="demo-info">
            <ion-icon name="shield-checkmark-outline" color="primary"></ion-icon>
            <div>
              <strong>Akun Demo Offline</strong>
              <p>Email: <code>demo&#64;alifgalerihijab.com</code> · Pass: <code>demo123</code></p>
            </div>
          </div>
          <ion-button
            expand="block"
            fill="outline"
            color="secondary"
            [disabled]="loading()"
            (click)="loginDemo()"
          >
            Masuk dengan Akun Demo
          </ion-button>
        </div>

        <ion-button expand="block" fill="clear" routerLink="/signup">
          Belum punya akun? Daftar di sini
        </ion-button>
      </div>
    </ion-content>
  `,
  styles: [
    `
      .auth-card {
        max-width: 440px;
        margin: 12px auto;
        padding: 20px;
      }

      .auth-header {
        text-align: center;
        margin-bottom: 18px;

        img {
          max-width: 190px;
          height: auto;
          margin-bottom: 10px;
        }

        h1 {
          margin: 0 0 4px;
          font-size: 20px;
          font-weight: 700;
        }

        p {
          margin: 0;
          font-size: 13px;
        }
      }

      .auth-form {
        display: flex;
        flex-direction: column;
        gap: 14px;
      }

      .error-banner {
        padding: 10px 12px;
        border-radius: 10px;
        background: rgba(197, 48, 48, 0.12);
        color: var(--ion-color-danger);
        font-size: 13px;
        font-weight: 600;
      }

      .demo-box {
        margin: 18px 0 10px;
        padding: 12px;
        border-radius: 12px;
        background: var(--alif-surface-soft);
      }

      .demo-info {
        display: flex;
        align-items: center;
        gap: 10px;
        margin-bottom: 10px;

        ion-icon {
          font-size: 24px;
          flex-shrink: 0;
        }

        strong {
          font-size: 13px;
          display: block;
        }

        p {
          margin: 2px 0 0;
          font-size: 12px;
          color: var(--alif-muted-text);
        }
      }
    `,
  ],
})
export class LoginPage {
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly toastCtrl = inject(ToastController);

  readonly loading = signal(false);
  readonly errorMessage = signal('');

  readonly form = this.fb.nonNullable.group({
    usernameOrEmail: ['', [Validators.required]],
    password: ['', [Validators.required]],
  });

  async submit(): Promise<void> {
    if (this.form.invalid) {
      return;
    }
    this.loading.set(true);
    this.errorMessage.set('');
    try {
      const session = await this.auth.login(this.form.getRawValue());
      await this.onLoginSuccess(session.firstName);
    } catch (err) {
      this.errorMessage.set(err instanceof Error ? err.message : 'Login gagal.');
    } finally {
      this.loading.set(false);
    }
  }

  async loginDemo(): Promise<void> {
    this.loading.set(true);
    this.errorMessage.set('');
    try {
      const session = await this.auth.loginAsDemo();
      await this.onLoginSuccess(session.firstName);
    } finally {
      this.loading.set(false);
    }
  }

  private async onLoginSuccess(firstName: string): Promise<void> {
    const toast = await this.toastCtrl.create({
      message: `Selamat datang kembali, ${firstName}!`,
      duration: 1800,
      color: 'success',
    });
    await toast.present();
    const returnUrl = this.route.snapshot.queryParamMap.get('returnUrl') || '/home';
    await this.router.navigateByUrl(returnUrl, { replaceUrl: true });
  }
}
