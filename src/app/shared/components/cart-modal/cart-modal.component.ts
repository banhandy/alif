import { CommonModule } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import {
  IonBadge,
  IonButton,
  IonButtons,
  IonChip,
  IonContent,
  IonFooter,
  IonHeader,
  IonIcon,
  IonInput,
  IonItem,
  IonLabel,
  IonList,
  IonThumbnail,
  IonTitle,
  IonToolbar,
  ModalController,
  ToastController,
} from '@ionic/angular';
import { AuthService } from '../../../core/services/auth.service';
import { CartService } from '../../../core/services/cart.service';
import { formatIdr, formatWeight } from '../../../core/services/currency.util';

@Component({
  selector: 'app-cart-modal',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonButtons,
    IonButton,
    IonIcon,
    IonContent,
    IonList,
    IonItem,
    IonThumbnail,
    IonLabel,
    IonBadge,
    IonInput,
    IonChip,
    IonFooter,
  ],
  template: `
    <ion-header>
      <ion-toolbar>
        <ion-title>Keranjang Anda</ion-title>
        <ion-buttons slot="end">
          <ion-button color="primary" (click)="close()">
            <ion-icon name="close-outline" slot="icon-only"></ion-icon>
          </ion-button>
        </ion-buttons>
      </ion-toolbar>
    </ion-header>

    <ion-content class="ion-padding">
      @if (cart.items().length === 0) {
        <div class="empty-state">
          <ion-icon name="bag-handle-outline"></ion-icon>
          <h3>Keranjang Kosong</h3>
          <p>Yuk pilih hijab favoritmu di Toko Alif Galeri.</p>
          <ion-button fill="solid" color="primary" (click)="goToBrowse()">
            Belanja Sekarang
          </ion-button>
        </div>
      } @else {
        <ion-list lines="full" class="cart-list">
          @for (item of cart.items(); track item.key) {
            <ion-item class="cart-item">
              <ion-thumbnail slot="start">
                <img [src]="item.featuredSrc" [alt]="item.title" />
              </ion-thumbnail>
              <ion-label>
                <h3 class="ion-text-wrap">{{ item.title }}</h3>
                @if (item.variationLabel) {
                  <p class="capitalize">Varian: {{ item.variationLabel }}</p>
                }
                <p class="price-line">{{ formatPrice(item.unitPrice) }} × {{ item.quantity }}</p>
                <div class="qty-controls">
                  <ion-button
                    size="small"
                    fill="outline"
                    (click)="changeQty(item.key, item.quantity - 1)"
                  >
                    <ion-icon name="remove-outline" slot="icon-only"></ion-icon>
                  </ion-button>
                  <ion-badge color="primary">{{ item.quantity }}</ion-badge>
                  <ion-button
                    size="small"
                    fill="outline"
                    (click)="changeQty(item.key, item.quantity + 1)"
                  >
                    <ion-icon name="add-outline" slot="icon-only"></ion-icon>
                  </ion-button>
                </div>
              </ion-label>
              <ion-button
                slot="end"
                fill="clear"
                color="danger"
                (click)="removeItem(item.key)"
                aria-label="Hapus item"
              >
                <ion-icon name="trash-outline" slot="icon-only"></ion-icon>
              </ion-button>
            </ion-item>
          }
        </ion-list>

        <div class="coupon-box alif-card">
          <div class="coupon-title">Punya Kode Kupon?</div>
          <div class="coupon-row">
            <ion-input
              [(ngModel)]="couponCode"
              placeholder="Contoh: ALIF10"
              fill="outline"
              aria-label="Kode Kupon"
            ></ion-input>
            <ion-button (click)="applyCoupon()" [disabled]="!couponCode.trim()">
              Pakai
            </ion-button>
          </div>
          <div class="coupon-hints">
            <span class="muted-text">Kupon tersedia:</span>
            @for (code of suggestedCoupons; track code) {
              <ion-chip (click)="quickApply(code)" color="secondary" outline="true">
                {{ code }}
              </ion-chip>
            }
          </div>
          @if (cart.appliedCoupon(); as active) {
            <div class="active-coupon">
              <span>Aktif: <strong>{{ active.code }}</strong> ({{ active.description }})</span>
              <ion-button size="small" fill="clear" color="danger" (click)="removeCoupon()">
                Hapus
              </ion-button>
            </div>
          }
        </div>

        <div class="summary-box alif-card">
          <div class="summary-row">
            <span>Subtotal ({{ cart.totalQty() }} pcs)</span>
            <span>{{ formatPrice(cart.subtotal()) }}</span>
          </div>
          @if (cart.discountAmount() > 0) {
            <div class="summary-row discount">
              <span>Diskon Kupon</span>
              <span>-{{ formatPrice(cart.discountAmount()) }}</span>
            </div>
          }
          <div class="summary-row">
            <span>Total Berat</span>
            <span>{{ formatGrams(cart.totalWeight()) }}</span>
          </div>
          <div class="summary-row total">
            <span>Total Bayar</span>
            <span>{{ formatPrice(cart.totalPrice()) }}</span>
          </div>
        </div>
      }
    </ion-content>

    @if (cart.items().length > 0) {
      <ion-footer>
        <ion-toolbar class="footer-actions">
          <div class="action-grid">
            <ion-button fill="outline" color="secondary" (click)="close()">Kembali</ion-button>
            <ion-button fill="solid" color="danger" [disabled]="checkingOut()" (click)="checkout()">
              Pesan Sekarang
            </ion-button>
          </div>
        </ion-toolbar>
      </ion-footer>
    }
  `,
  styles: [
    `
      .cart-list {
        background: transparent;
        margin-bottom: 14px;
      }

      .price-line {
        font-weight: 600;
        color: var(--ion-color-primary);
        margin: 4px 0;
      }

      .qty-controls {
        display: flex;
        align-items: center;
        gap: 8px;
        margin-top: 6px;

        ion-badge {
          min-width: 28px;
          padding: 5px 8px;
          font-size: 13px;
        }
      }

      .coupon-box,
      .summary-box {
        padding: 14px;
        margin-bottom: 14px;
      }

      .coupon-title {
        font-weight: 700;
        font-size: 14px;
        margin-bottom: 8px;
      }

      .coupon-row {
        display: flex;
        gap: 8px;
        align-items: center;

        ion-input {
          flex: 1;
        }
      }

      .coupon-hints {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 6px;
        margin-top: 8px;
        font-size: 12px;

        ion-chip {
          height: 26px;
          font-size: 12px;
        }
      }

      .active-coupon {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-top: 10px;
        padding: 8px 10px;
        border-radius: 10px;
        background: rgba(47, 133, 90, 0.12);
        color: var(--ion-color-success);
        font-size: 13px;
      }

      .summary-row {
        display: flex;
        justify-content: space-between;
        padding: 4px 0;
        font-size: 14px;

        &.discount {
          color: var(--ion-color-success);
          font-weight: 600;
        }

        &.total {
          border-top: 1px dashed var(--ion-border-color);
          margin-top: 8px;
          padding-top: 10px;
          font-size: 17px;
          font-weight: 700;
          color: var(--ion-color-primary);
        }
      }

      .action-grid {
        display: grid;
        grid-template-columns: 1fr 1.4fr;
        gap: 10px;
        padding: 8px 12px;
      }
    `,
  ],
})
export class CartModalComponent {
  readonly cart = inject(CartService);
  private readonly auth = inject(AuthService);
  private readonly modalCtrl = inject(ModalController);
  private readonly toastCtrl = inject(ToastController);
  private readonly router = inject(Router);

  readonly formatPrice = formatIdr;
  readonly formatGrams = formatWeight;
  readonly suggestedCoupons = ['ALIF10', 'DISKON15K', 'PASHMINA20'];
  readonly checkingOut = signal(false);

  couponCode = '';

  async changeQty(key: string, nextQty: number): Promise<void> {
    const res = await this.cart.updateQuantity(key, nextQty);
    if (!res.ok) {
      await this.showToast(res.message, 'warning');
    }
  }

  async removeItem(key: string): Promise<void> {
    await this.cart.removeItem(key);
  }

  async quickApply(code: string): Promise<void> {
    this.couponCode = code;
    await this.applyCoupon();
  }

  async applyCoupon(): Promise<void> {
    const res = await this.cart.applyCoupon(this.couponCode);
    await this.showToast(res.message, res.ok ? 'success' : 'warning');
  }

  removeCoupon(): void {
    this.cart.removeCoupon();
    this.couponCode = '';
  }

  async checkout(): Promise<void> {
    this.checkingOut.set(true);
    try {
      const check = await this.cart.validateCartAgainstLiveKeep();
      if (!check.valid) {
        const msg = check.adjustments
          .map((a) =>
            a.reason === 'out_of_stock'
              ? `${a.title} habis karena sedang di-keep`
              : `${a.title} disesuaikan menjadi ${a.newQty} pcs`,
          )
          .join('; ');
        await this.showToast(`Stok berubah: ${msg}`, 'warning');
        return;
      }

      await this.modalCtrl.dismiss(null, 'checkout');
      if (this.auth.isLoggedIn()) {
        await this.router.navigateByUrl('/checkout');
      } else {
        await this.router.navigate(['/login'], { queryParams: { returnUrl: '/checkout' } });
      }
    } finally {
      this.checkingOut.set(false);
    }
  }

  async goToBrowse(): Promise<void> {
    await this.modalCtrl.dismiss();
    await this.router.navigateByUrl('/browse');
  }

  close(): void {
    void this.modalCtrl.dismiss();
  }

  private async showToast(message: string, color: 'success' | 'warning'): Promise<void> {
    const toast = await this.toastCtrl.create({
      message,
      duration: 2200,
      color,
      position: 'bottom',
    });
    await toast.present();
  }
}
