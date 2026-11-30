import { CommonModule } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import {
  IonButton,
  IonCheckbox,
  IonContent,
  IonInput,
  IonInputPasswordToggle,
  IonSelect,
  IonSelectOption,
  ToastController,
} from '@ionic/angular';
import { INDONESIAN_PROVINCES } from '../../core/models/provinces';
import { STORE_REPOSITORY } from '../../core/repositories/store.repository';
import { AuthService } from '../../core/services/auth.service';
import { AppHeaderComponent } from '../../shared/components/app-header/app-header.component';

@Component({
  selector: 'app-signup',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    AppHeaderComponent,
    IonContent,
    IonInput,
    IonInputPasswordToggle,
    IonSelect,
    IonSelectOption,
    IonCheckbox,
    IonButton,
  ],
  template: `
    <app-header title="Registrasi Pelanggan" [showBack]="true" defaultHref="/login"></app-header>

    <ion-content class="ion-padding">
      <div class="signup-card alif-card">
        <p class="muted-text">Isi formulir di bawah ini untuk membuat akun Alif Galeri Hijab.</p>

        <form [formGroup]="form" (ngSubmit)="submit()" class="signup-form">
          <div class="section-label">Informasi Pribadi</div>
          <ion-input
            label="Nama Depan *"
            labelPlacement="floating"
            fill="outline"
            formControlName="firstName"
          ></ion-input>
          <ion-input
            label="Nama Belakang"
            labelPlacement="floating"
            fill="outline"
            formControlName="lastName"
          ></ion-input>
          <ion-input
            type="email"
            label="Email *"
            labelPlacement="floating"
            fill="outline"
            formControlName="email"
            (ionBlur)="checkEmailAvailability()"
          ></ion-input>
          @if (emailTaken()) {
            <div class="error-text">Email ini sudah terdaftar. Gunakan email lain.</div>
          }
          <ion-input
            type="password"
            label="Password (min. 6 karakter) *"
            labelPlacement="floating"
            fill="outline"
            formControlName="password"
          >
            <ion-input-password-toggle slot="end"></ion-input-password-toggle>
          </ion-input>

          <div class="section-label">Informasi Penagihan</div>
          <div formGroupName="billing" class="address-group">
            <ion-input label="Alamat 1 *" labelPlacement="floating" fill="outline" formControlName="address1"></ion-input>
            <ion-input label="Alamat 2 (Kecamatan)" labelPlacement="floating" fill="outline" formControlName="address2"></ion-input>
            <ion-select label="Negara *" labelPlacement="floating" fill="outline" formControlName="country">
              <ion-select-option value="ID">Indonesia</ion-select-option>
            </ion-select>
            <ion-select label="Provinsi *" labelPlacement="floating" fill="outline" formControlName="state">
              @for (prov of provinces; track prov.code) {
                <ion-select-option [value]="prov.code">{{ prov.name }}</ion-select-option>
              }
            </ion-select>
            <ion-input label="Kota / Kabupaten *" labelPlacement="floating" fill="outline" formControlName="city"></ion-input>
            <ion-input label="Kode Pos *" labelPlacement="floating" fill="outline" formControlName="postcode"></ion-input>
            <ion-input label="No. Telepon *" labelPlacement="floating" fill="outline" formControlName="phone"></ion-input>
          </div>

          <ion-checkbox
            formControlName="sameAsBilling"
            (ionChange)="onSameAsBillingChange($event.detail.checked)"
            labelPlacement="end"
          >
            Informasi Pengiriman Sama
          </ion-checkbox>

          @if (!form.controls.sameAsBilling.value) {
            <div class="section-label">Informasi Pengiriman</div>
            <div formGroupName="shipping" class="address-group">
              <ion-input label="Alamat 1 *" labelPlacement="floating" fill="outline" formControlName="address1"></ion-input>
              <ion-input label="Alamat 2" labelPlacement="floating" fill="outline" formControlName="address2"></ion-input>
              <ion-select label="Negara *" labelPlacement="floating" fill="outline" formControlName="country">
                <ion-select-option value="ID">Indonesia</ion-select-option>
              </ion-select>
              <ion-select label="Provinsi *" labelPlacement="floating" fill="outline" formControlName="state">
                @for (prov of provinces; track prov.code) {
                  <ion-select-option [value]="prov.code">{{ prov.name }}</ion-select-option>
                }
              </ion-select>
              <ion-input label="Kota / Kabupaten *" labelPlacement="floating" fill="outline" formControlName="city"></ion-input>
              <ion-input label="Kode Pos *" labelPlacement="floating" fill="outline" formControlName="postcode"></ion-input>
              <ion-input label="No. Telepon *" labelPlacement="floating" fill="outline" formControlName="phone"></ion-input>
            </div>
          }

          @if (errorMessage()) {
            <div class="error-text">{{ errorMessage() }}</div>
          }

          <div class="button-row">
            <ion-button fill="outline" color="medium" type="button" (click)="cancel()">
              Batal
            </ion-button>
            <ion-button
              type="submit"
              color="primary"
              [disabled]="form.invalid || emailTaken() || loading()"
            >
              Registrasi
            </ion-button>
          </div>
        </form>
      </div>
    </ion-content>
  `,
  styles: [
    `
      .signup-card {
        max-width: 560px;
        margin: 8px auto 24px;
        padding: 18px;
      }

      .signup-form,
      .address-group {
        display: flex;
        flex-direction: column;
        gap: 12px;
      }

      .section-label {
        font-size: 13px;
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: 0.04em;
        color: var(--ion-color-primary);
        margin-top: 8px;
      }

      .error-text {
        color: var(--ion-color-danger);
        font-size: 12px;
        font-weight: 600;
      }

      .button-row {
        display: grid;
        grid-template-columns: 1fr 1.6fr;
        gap: 10px;
        margin-top: 8px;
      }
    `,
  ],
})
export class SignupPage {
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly repo = inject(STORE_REPOSITORY);
  private readonly router = inject(Router);
  private readonly toastCtrl = inject(ToastController);

  readonly provinces = INDONESIAN_PROVINCES;
  readonly emailTaken = signal(false);
  readonly loading = signal(false);
  readonly errorMessage = signal('');

  readonly form = this.fb.nonNullable.group({
    firstName: ['', [Validators.required]],
    lastName: [''],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
    sameAsBilling: [true],
    billing: this.fb.nonNullable.group({
      address1: ['', [Validators.required]],
      address2: [''],
      country: ['ID', [Validators.required]],
      state: ['JI', [Validators.required]],
      city: ['', [Validators.required]],
      postcode: ['', [Validators.required]],
      phone: ['', [Validators.required]],
    }),
    shipping: this.fb.nonNullable.group({
      address1: [''],
      address2: [''],
      country: ['ID'],
      state: ['JI'],
      city: [''],
      postcode: [''],
      phone: [''],
    }),
  });

  onSameAsBillingChange(same: boolean): void {
    const ship = this.form.controls.shipping;
    if (same) {
      ship.patchValue(this.form.controls.billing.getRawValue());
      Object.values(ship.controls).forEach((c) => {
        c.clearValidators();
        c.updateValueAndValidity();
      });
    } else {
      ship.controls.address1.setValidators([Validators.required]);
      ship.controls.city.setValidators([Validators.required]);
      ship.controls.postcode.setValidators([Validators.required]);
      ship.controls.phone.setValidators([Validators.required]);
      Object.values(ship.controls).forEach((c) => c.updateValueAndValidity());
    }
  }

  async checkEmailAvailability(): Promise<void> {
    const email = this.form.controls.email.value;
    if (!email || this.form.controls.email.invalid) {
      this.emailTaken.set(false);
      return;
    }
    this.emailTaken.set(await this.repo.isEmailRegistered(email));
  }

  async submit(): Promise<void> {
    if (this.form.invalid || this.emailTaken()) {
      return;
    }
    this.loading.set(true);
    this.errorMessage.set('');
    try {
      const raw = this.form.getRawValue();
      const billingAddress = {
        firstName: raw.firstName,
        lastName: raw.lastName,
        ...raw.billing,
      };
      const shippingAddress = raw.sameAsBilling
        ? { ...billingAddress }
        : {
            firstName: raw.firstName,
            lastName: raw.lastName,
            ...raw.shipping,
          };

      await this.auth.register({
        firstName: raw.firstName,
        lastName: raw.lastName,
        email: raw.email,
        password: raw.password,
        billingAddress,
        shippingAddress,
      });

      const toast = await this.toastCtrl.create({
        message: 'Registrasi berhasil! Anda telah masuk otomatis.',
        duration: 2200,
        color: 'success',
      });
      await toast.present();
      await this.router.navigateByUrl('/home', { replaceUrl: true });
    } catch (err) {
      this.errorMessage.set(err instanceof Error ? err.message : 'Registrasi gagal.');
    } finally {
      this.loading.set(false);
    }
  }

  cancel(): void {
    void this.router.navigateByUrl('/login');
  }
}
