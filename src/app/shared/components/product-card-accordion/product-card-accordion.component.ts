import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  IonButton,
  IonIcon,
  IonItem,
  IonLabel,
  IonThumbnail,
  ToastController,
} from '@ionic/angular';
import { ProductWithStock, VariationWithStock } from '../../../core/models/product.model';
import { CartService } from '../../../core/services/cart.service';
import { formatIdr } from '../../../core/services/currency.util';

@Component({
  selector: 'app-product-card-accordion',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    IonItem,
    IonThumbnail,
    IonLabel,
    IonButton,
    IonIcon,
  ],
  template: `
    <div class="product-card alif-card">
      <ion-item lines="none" class="main-row">
        <ion-thumbnail slot="start" [routerLink]="['/product', product.id]" class="thumb-link">
          <img [src]="product.featuredSrc" [alt]="product.title" />
        </ion-thumbnail>

        <ion-label (click)="onHeaderTap()" class="product-info">
          <div class="cat-label">{{ product.categoryNames.join(' · ') }}</div>
          <h2 class="ion-text-wrap">{{ product.title }}</h2>
          <div class="price-text">{{ formatPrice(product.price) }}</div>

          @if (product.variations.length === 0) {
            <div class="stock-pills">
              <span class="stock-pill">Stok: {{ product.stockQuantity }}</span>
              <span class="stock-pill">Keep: {{ product.keepQty }}</span>
              <span
                class="stock-pill"
                [class.is-available]="product.availableQty > 0"
                [class.is-empty]="product.availableQty === 0"
              >
                Sisa: {{ product.availableQty }}
              </span>
            </div>
          } @else {
            <div class="variation-toggle">
              <span>{{ product.variations.length }} pilihan warna · Sisa {{ product.availableQty }}</span>
              <ion-icon [name]="expanded() ? 'chevron-up-outline' : 'chevron-down-outline'"></ion-icon>
            </div>
          }
        </ion-label>

        @if (product.variations.length === 0) {
          <ion-button
            slot="end"
            color="primary"
            [disabled]="product.availableQty <= 0"
            (click)="addSimple()"
            aria-label="Tambah ke keranjang"
          >
            <ion-icon name="cart-outline" slot="icon-only"></ion-icon>
          </ion-button>
        } @else {
          <ion-button
            slot="end"
            fill="clear"
            color="primary"
            (click)="toggleExpand()"
            aria-label="Lihat variasi"
          >
            <ion-icon [name]="expanded() ? 'chevron-up-outline' : 'chevron-down-outline'" slot="icon-only"></ion-icon>
          </ion-button>
        }
      </ion-item>

      @if (product.variations.length > 0 && expanded()) {
        <div class="variations-panel">
          @for (variation of product.variations; track variation.id) {
            <div class="variation-row">
              <div class="variation-meta">
                <div class="var-name capitalize">
                  {{ formatVariationName(variation) }}
                </div>
                <div class="stock-pills">
                  <span class="stock-pill">Stok: {{ variation.stockQuantity }}</span>
                  <span class="stock-pill">Keep: {{ variation.keepQty }}</span>
                  <span
                    class="stock-pill"
                    [class.is-available]="variation.availableQty > 0"
                    [class.is-empty]="variation.availableQty === 0"
                  >
                    Sisa: {{ variation.availableQty }}
                  </span>
                </div>
              </div>
              <ion-button
                size="small"
                color="primary"
                [disabled]="variation.availableQty <= 0"
                (click)="addVariation(variation)"
              >
                <ion-icon name="cart-outline" slot="start"></ion-icon>
                Tambah
              </ion-button>
            </div>
          }
        </div>
      }
    </div>
  `,
  styles: [
    `
      .product-card {
        margin-bottom: 12px;
        overflow: hidden;
      }

      .main-row {
        --padding-top: 8px;
        --padding-bottom: 8px;
      }

      .thumb-link {
        --size: 76px;
        --border-radius: 12px;
        cursor: pointer;
      }

      .product-info {
        cursor: pointer;

        h2 {
          font-size: 15px;
          font-weight: 700;
          margin: 2px 0 4px;
        }
      }

      .cat-label {
        font-size: 11px;
        font-weight: 600;
        text-transform: uppercase;
        letter-spacing: 0.04em;
        color: var(--ion-color-secondary);
      }

      .price-text {
        font-size: 15px;
        font-weight: 700;
        color: var(--ion-color-primary);
      }

      .variation-toggle {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        margin-top: 6px;
        font-size: 12px;
        font-weight: 600;
        color: var(--alif-muted-text);
      }

      .variations-panel {
        border-top: 1px solid var(--ion-border-color);
        background: var(--alif-surface-soft);
        padding: 8px 14px;
      }

      .variation-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        padding: 8px 0;
        border-bottom: 1px dashed var(--ion-border-color);

        &:last-child {
          border-bottom: none;
        }
      }

      .var-name {
        font-size: 13px;
        font-weight: 600;
      }
    `,
  ],
})
export class ProductCardAccordionComponent {
  @Input({ required: true }) product!: ProductWithStock;
  @Input() defaultExpanded = false;
  @Output() addedToCart = new EventEmitter<void>();

  private readonly cart = inject(CartService);
  private readonly toastCtrl = inject(ToastController);

  readonly expanded = signal(false);
  readonly formatPrice = formatIdr;

  ngOnInit(): void {
    if (this.defaultExpanded) {
      this.expanded.set(true);
    }
  }

  toggleExpand(): void {
    this.expanded.update((v) => !v);
  }

  onHeaderTap(): void {
    if (this.product.variations.length > 0) {
      this.toggleExpand();
    }
  }

  formatVariationName(variation: VariationWithStock): string {
    return variation.attributes.map((a) => `${a.name}: ${a.option}`).join(' · ');
  }

  async addSimple(): Promise<void> {
    const res = await this.cart.addProduct(this.product);
    await this.notify(res.message, res.ok);
    if (res.ok) {
      this.addedToCart.emit();
    }
  }

  async addVariation(variation: VariationWithStock): Promise<void> {
    const res = await this.cart.addProduct(this.product, variation);
    await this.notify(res.message, res.ok);
    if (res.ok) {
      this.addedToCart.emit();
    }
  }

  private async notify(message: string, ok: boolean): Promise<void> {
    const toast = await this.toastCtrl.create({
      message,
      duration: 1800,
      color: ok ? 'success' : 'warning',
      position: 'bottom',
    });
    await toast.present();
  }
}
