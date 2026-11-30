import { CommonModule } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import {
  AlertController,
  IonButton,
  IonCheckbox,
  IonContent,
  IonInput,
  IonSelect,
  IonSelectOption,
  ToastController,
} from '@ionic/angular';
import { OrderLineItem, PaymentMethodOption } from '../../core/models/order.model';
import { INDONESIAN_PROVINCES } from '../../core/models/provinces';
import { STORE_REPOSITORY } from '../../core/repositories/store.repository';
import { AuthService } from '../../core/services/auth.service';
import { CartService } from '../../core/services/cart.service';
import { formatIdr, formatWeight } from '../../core/services/currency.util';
import { AppHeaderComponent } from '../../shared/components/app-header/app-header.component';

@Component({
  selector: 'app-checkout',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    AppHeaderComponent,
    IonContent,
    IonInput,
    IonSelect,
    IonSelectOption,
    IonCheckbox,
    IonButton,
  ],
  template: `
    <app-header title="Checkout" [showBack]="true" defaultHref="/browse"></app-header>

    <ion-content class="ion-padding">
      <div class="checkout-wrap">
        <div class="summary-card alif-card">
          <h2>Ringkasan Pesanan</h2>
          @for (item of cart.items(); track item.key) {
            <div class="item-row">
              <div>
                <strong>{{ item.title }}</strong>
                @if (item.variationLabel) {
                  <span class="var-chip capitalize">{{ item.variationLabel }}</span>
                }
                <div class="muted-text">{{ item.quantity }} × {{ formatPrice(item.unitPrice) }}</div>
              </div>
              <strong>{{ formatPrice(item.unitPrice * item.quantity) }}</strong>
            </div>
          }
          <div class="totals">
            <div class="t-row"><span>Subtotal</span><span>{{ formatPrice(cart.subtotal()) }}</span></div>
            @if (cart.discountAmount() > 0) {
              <div class="t-row discount">
                <span>Diskon ({{ cart.appliedCoupon()?.code }})</span>
                <span>-{{ formatPrice(cart.discountAmount()) }}</span>
              </div>
            }
            <div class="t-row"><span>Total Berat</span><span>{{ formatGrams(cart.totalWeight()) }}</span></div>
            <div class="t-row grand"><span>Total Pembayaran</span><span>{{ formatPrice(cart.totalPrice()) }}</span></div>
          </div>
        </div>

        <form [formGroup]="form" (ngSubmit)="placeOrder()" class="form-card alif-card">
          <div class="section-label">Informasi Penagihan</div>
          <div formGroupName="billing" class="field-stack">
            <ion-input label="Nama Depan *" labelPlacement="floating" fill="outline" formControlName="firstName"></ion-input>
            <ion-input label="Nama Belakang" labelPlacement="floating" fill="outline" formControlName="lastName"></ion-input>
            <ion-input label="Alamat 1 *" labelPlacement="floating" fill="outline" formControlName="address1"></ion-input>
            <ion-input label="Alamat 2" labelPlacement="floating" fill="outline" formControlName="address2"></ion-input>
            <ion-select label="Provinsi *" labelPlacement="floating" fill="outline" formControlName="state">
              @for (prov of provinces; track prov.code) {
                <ion-select-option [value]="prov.code">{{ prov.name }}</ion-select-option>
              }
            </ion-select>
            <ion-input label="Kota *" labelPlacement="floating" fill="outline" formControlName="city"></ion-input>
            <ion-input label="Kode Pos *" labelPlacement="floating" fill="outline" formControlName="postcode"></ion-input>
            <ion-input label="No. Telepon *" labelPlacement="floating" fill="outline" formControlName="phone"></ion-input>
          </div>

          <ion-input
            label="Catatan Tambahan"
            labelPlacement="floating"
            fill="outline"
            formControlName="note"
            placeholder="Contoh: Warna cadangan atau catatan pengiriman"
          ></ion-input>

          <ion-checkbox
            formControlName="sameAsBilling"
            (ionChange)="syncShipping($event.detail.checked)"
            labelPlacement="end"
          >
            Informasi Pengiriman Sama
          </ion-checkbox>

          @if (!form.controls.sameAsBilling.value) {
            <div class="section-label">Informasi Pengiriman</div>
            <div formGroupName="shipping" class="field-stack">
              <ion-input label="Nama Depan *" labelPlacement="floating" fill="outline" formControlName="firstName"></ion-input>
              <ion-input label="Nama Belakang" labelPlacement="floating" fill="outline" formControlName="lastName"></ion-input>
              <ion-input label="Alamat 1 *" labelPlacement="floating" fill="outline" formControlName="address1"></ion-input>
              <ion-input label="Alamat 2" labelPlacement="floating" fill="outline" formControlName="address2"></ion-input>
              <ion-select label="Provinsi *" labelPlacement="floating" fill="outline" formControlName="state">
                @for (prov of provinces; track prov.code) {
                  <ion-select-option [value]="prov.code">{{ prov.name }}</ion-select-option>
                }
              </ion-select>
              <ion-input label="Kota *" labelPlacement="floating" fill="outline" formControlName="city"></ion-input>
              <ion-input label="Kode Pos *" labelPlacement="floating" fill="outline" formControlName="postcode"></ion-input>
              <ion-input label="No. Telepon *" labelPlacement="floating" fill="outline" formControlName="phone"></ion-input>
            </div>
          }

          <div class="section-label">Mode Pembayaran</div>
          <ion-select
            label="Pilih Metode Pembayaran *"
            labelPlacement="floating"
            fill="outline"
            formControlName="paymentMethodId"
          >
            @for (pm of paymentMethods; track pm.methodId) {
              <ion-select-option [value]="pm.methodId">
                {{ pm.methodTitle }} — {{ pm.description }}
              </ion-select-option>
            }
          </ion-select>

          <div class="button-row">
            <ion-button fill="outline" color="medium" type="button" (click)="cancel()">
              Batal
            </ion-button>
            <ion-button
              type="submit"
              color="primary"
              [disabled]="form.invalid || cart.items().length === 0 || submitting()"
            >
              Buat Pesanan
            </ion-button>
          </div>
        </form>
      </div>
    </ion-content>
  `,
  styles: [
    `
      .checkout-wrap {
        max-width: 680px;
        margin: 0 auto 24px;
        display: flex;
        flex-direction: column;
        gap: 14px;
      }

      .summary-card,
      .form-card {
        padding: 16px;
        display: flex;
        flex-direction: column;
        gap: 12px;

        h2 {
          margin: 0;
          font-size: 16px;
          font-weight: 700;
        }
      }

      .item-row {
        display: flex;
        justify-content: space-between;
        align-items: flex-start;
        gap: 10px;
        padding-bottom: 8px;
        border-bottom: 1px dashed var(--ion-border-color);
        font-size: 13px;
      }

      .var-chip {
        display: inline-block;
        margin-left: 6px;
        padding: 1px 6px;
        border-radius: 6px;
        background: var(--alif-surface-soft);
        font-size: 11px;
      }

      .totals {
        display: flex;
        flex-direction: column;
        gap: 4px;
      }

      .t-row {
        display: flex;
        justify-content: space-between;
        font-size: 13px;

        &.discount {
          color: var(--ion-color-success);
          font-weight: 600;
        }

        &.grand {
          margin-top: 6px;
          padding-top: 8px;
          border-top: 1px solid var(--ion-border-color);
          font-size: 17px;
          font-weight: 800;
          color: var(--ion-color-primary);
        }
      }

      .field-stack {
        display: flex;
        flex-direction: column;
        gap: 10px;
      }

      .section-label {
        font-size: 12px;
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: 0.04em;
        color: var(--ion-color-primary);
        margin-top: 4px;
      }

      .button-row {
        display: grid;
        grid-template-columns: 1fr 1.6fr;
        gap: 10px;
        margin-top: 6px;
      }
    `,
  ],
})
export class CheckoutPage implements OnInit {
  readonly cart = inject(CartService);
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly repo = inject(STORE_REPOSITORY);
  private readonly router = inject(Router);
  private readonly alertCtrl = inject(AlertController);
  private readonly toastCtrl = inject(ToastController);

  readonly provinces = INDONESIAN_PROVINCES;
  readonly formatPrice = formatIdr;
  readonly formatGrams = formatWeight;
  readonly submitting = signal(false);

  readonly paymentMethods: PaymentMethodOption[] = [
    {
      methodId: 'other_payment',
      methodTitle: 'Keep',
      description: 'Booking stok dahulu (status Keep)',
    },
    {
      methodId: 'bacs',
      methodTitle: 'Bank Transfer',
      description: 'Transfer bank (status Belum Lunas)',
    },
  ];

  readonly form = this.fb.nonNullable.group({
    billing: this.fb.nonNullable.group({
      firstName: ['', [Validators.required]],
      lastName: [''],
      address1: ['', [Validators.required]],
      address2: [''],
      country: ['ID'],
      state: ['JI', [Validators.required]],
      city: ['', [Validators.required]],
      postcode: ['', [Validators.required]],
      phone: ['', [Validators.required]],
    }),
    shipping: this.fb.nonNullable.group({
      firstName: [''],
      lastName: [''],
      address1: [''],
      address2: [''],
      country: ['ID'],
      state: ['JI'],
      city: [''],
      postcode: [''],
      phone: [''],
    }),
    sameAsBilling: [true],
    note: [''],
    paymentMethodId: ['other_payment' as 'other_payment' | 'bacs', [Validators.required]],
  });

  async ngOnInit(): Promise<void> {
    if (this.cart.items().length === 0) {
      await this.router.navigateByUrl('/browse', { replaceUrl: true });
      return;
    }

    const session = this.auth.session();
    if (session) {
      const profile = await this.repo.getCustomerById(session.userId);
      if (profile) {
        this.form.controls.billing.patchValue(profile.billingAddress);
        this.form.controls.shipping.patchValue(profile.shippingAddress);
      }
    }
  }

  syncShipping(same: boolean): void {
    if (same) {
      this.form.controls.shipping.patchValue(this.form.controls.billing.getRawValue());
    }
  }

  async placeOrder(): Promise<void> {
    const session = this.auth.session();
    if (!session || this.form.invalid || this.cart.items().length === 0) {
      return;
    }

    this.submitting.set(true);
    try {
      const check = await this.cart.validateCartAgainstLiveKeep();
      if (!check.valid) {
        const toast = await this.toastCtrl.create({
          message: 'Stok produk berubah karena pesanan Keep lain. Silakan periksa kembali keranjang.',
          duration: 2500,
          color: 'warning',
        });
        await toast.present();
        return;
      }

      const raw = this.form.getRawValue();
      const payment =
        this.paymentMethods.find((m) => m.methodId === raw.paymentMethodId) ??
        this.paymentMethods[0];

      const subtotal = this.cart.subtotal();
      const discount = this.cart.discountAmount();
      const ratio = subtotal > 0 ? Math.max(0, (subtotal - discount) / subtotal) : 1;

      const lineItems: OrderLineItem[] = this.cart.items().map((item) => {
        const lineSub = item.unitPrice * item.quantity;
        return {
          productId: item.productId,
          variationId: item.variationId,
          name: item.title,
          variationName: item.variationLabel,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          subtotal: lineSub,
          total: Math.round(lineSub * ratio),
          weight: item.weight * item.quantity,
        };
      });

      const order = await this.repo.createOrder({
        customerId: session.userId,
        customerEmail: session.email,
        paymentMethodId: payment.methodId,
        paymentMethodTitle: payment.methodTitle,
        billing: raw.billing,
        shipping: raw.sameAsBilling ? raw.billing : raw.shipping,
        note: raw.note,
        lineItems,
        couponCode: this.cart.appliedCoupon()?.code,
        subtotal,
        totalDiscount: discount,
        totalShipping: 0,
        total: this.cart.totalPrice(),
        totalWeight: this.cart.totalWeight(),
      });

      await this.cart.clear();

      const alert = await this.alertCtrl.create({
        header: 'Pesanan Berhasil!',
        message: `No. Pesanan Anda adalah #${order.orderNumber} (${payment.methodTitle}).`,
        buttons: [
          {
            text: 'Lihat Pesananku',
            handler: () => {
              const targetTab = order.status === 'pending' ? '/orders/keep' : '/orders/unpaid';
              void this.router.navigateByUrl(targetTab, { replaceUrl: true });
            },
          },
        ],
      });
      await alert.present();
    } finally {
      this.submitting.set(false);
    }
  }

  cancel(): void {
    void this.router.navigateByUrl('/browse');
  }
}
