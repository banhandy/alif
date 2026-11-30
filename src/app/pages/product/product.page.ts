import { CommonModule } from '@angular/common';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import {
  IonButton,
  IonChip,
  IonContent,
  IonFooter,
  IonIcon,
  IonItem,
  IonLabel,
  IonList,
  IonToolbar,
  ToastController,
} from '@ionic/angular';
import { ProductWithStock, VariationWithStock } from '../../core/models/product.model';
import { STORE_REPOSITORY } from '../../core/repositories/store.repository';
import { CartService } from '../../core/services/cart.service';
import { formatIdr, formatWeight } from '../../core/services/currency.util';
import { MediaService } from '../../core/services/media.service';
import { AppHeaderComponent } from '../../shared/components/app-header/app-header.component';
import {
  CarouselSlide,
  ImageCarouselComponent,
} from '../../shared/components/image-carousel/image-carousel.component';

@Component({
  selector: 'app-product',
  standalone: true,
  imports: [
    CommonModule,
    AppHeaderComponent,
    ImageCarouselComponent,
    IonContent,
    IonButton,
    IonIcon,
    IonChip,
    IonLabel,
    IonList,
    IonItem,
    IonFooter,
    IonToolbar,
  ],
  template: `
    <app-header [title]="product()?.title || 'Detail Produk'" [showBack]="true" defaultHref="/browse"></app-header>

    <ion-content>
      @if (product(); as item) {
        <div class="product-container">
          <app-image-carousel
            [slides]="slides()"
            height="320px"
            [autoPlay]="false"
          ></app-image-carousel>

          <div class="detail-card alif-card">
            <div class="title-row">
              <div>
                <div class="cat-chips">
                  @for (cat of item.categoryNames; track cat) {
                    <ion-chip color="secondary" outline="true">{{ cat }}</ion-chip>
                  }
                </div>
                <h1>{{ item.title }}</h1>
              </div>

              <ion-button fill="outline" size="small" (click)="downloadPhoto(item)">
                <ion-icon name="download-outline" slot="start"></ion-icon>
                Foto
              </ion-button>
            </div>

            <div class="price-rating-row">
              <div>
                <span class="price-main">{{ formatPrice(activePrice()) }}</span>
                @if (item.regularPrice > activePrice()) {
                  <span class="price-strike">{{ formatPrice(item.regularPrice) }}</span>
                }
              </div>
              <div class="rating-pill">
                <ion-icon name="star" color="warning"></ion-icon>
                <span>{{ item.averageRating }}</span>
              </div>
            </div>

            <p class="short-desc">{{ item.shortDescription }}</p>
            <p class="full-desc muted-text">{{ item.description }}</p>
          </div>

          @if (item.variations.length > 0) {
            <div class="detail-card alif-card">
              <h2>Pilih Variasi Warna</h2>
              <div class="variation-chips">
                @for (v of item.variations; track v.id) {
                  <ion-chip
                    [color]="selectedVariation()?.id === v.id ? 'primary' : 'medium'"
                    [outline]="selectedVariation()?.id !== v.id"
                    [disabled]="v.availableQty <= 0"
                    (click)="selectVariation(v)"
                    class="capitalize"
                  >
                    {{ v.attributes[0]?.option }} ({{ v.availableQty }})
                  </ion-chip>
                }
              </div>

              @if (selectedVariation(); as activeVar) {
                <div class="stock-pills">
                  <span class="stock-pill">Stok: {{ activeVar.stockQuantity }}</span>
                  <span class="stock-pill">Keep: {{ activeVar.keepQty }}</span>
                  <span
                    class="stock-pill"
                    [class.is-available]="activeVar.availableQty > 0"
                    [class.is-empty]="activeVar.availableQty === 0"
                  >
                    Sisa Siap Pesan: {{ activeVar.availableQty }}
                  </span>
                </div>
              }
            </div>
          } @else {
            <div class="detail-card alif-card">
              <h2>Ketersediaan Stok</h2>
              <div class="stock-pills">
                <span class="stock-pill">Stok: {{ item.stockQuantity }}</span>
                <span class="stock-pill">Keep: {{ item.keepQty }}</span>
                <span
                  class="stock-pill"
                  [class.is-available]="item.availableQty > 0"
                  [class.is-empty]="item.availableQty === 0"
                >
                  Sisa Siap Pesan: {{ item.availableQty }}
                </span>
              </div>
            </div>
          }

          <div class="detail-card alif-card">
            <h2>Spesifikasi Produk</h2>
            <table class="spec-table">
              @for (attr of item.attributes; track attr.name) {
                <tr>
                  <td>{{ attr.name }}</td>
                  <td>{{ attr.options.join(', ') }}</td>
                </tr>
              }
              <tr>
                <td>Berat</td>
                <td>{{ formatGrams(item.weight) }}</td>
              </tr>
            </table>
          </div>

          <div class="detail-card alif-card">
            <h2>Review Pelanggan ({{ item.reviews.length }})</h2>
            @if (item.reviews.length === 0) {
              <p class="muted-text">Belum ada ulasan untuk produk ini.</p>
            } @else {
              <ion-list lines="inset">
                @for (rev of item.reviews; track rev.id) {
                  <ion-item>
                    <ion-label>
                      <h3>{{ rev.reviewerName }} · ⭐ {{ rev.rating }}/5</h3>
                      <p class="ion-text-wrap">{{ rev.review }}</p>
                    </ion-label>
                  </ion-item>
                }
              </ion-list>
            }
          </div>
        </div>
      }
    </ion-content>

    @if (product(); as item) {
      <ion-footer>
        <ion-toolbar class="buy-bar">
          <div class="buy-inner">
            <div class="buy-price">
              <small>Harga</small>
              <strong>{{ formatPrice(activePrice()) }}</strong>
            </div>
            <ion-button
              color="primary"
              [disabled]="!canAddToCart()"
              (click)="addToCart()"
            >
              <ion-icon name="cart-outline" slot="start"></ion-icon>
              Tambah ke Keranjang
            </ion-button>
          </div>
        </ion-toolbar>
      </ion-footer>
    }
  `,
  styles: [
    `
      .product-container {
        padding: 14px;
        max-width: 820px;
        margin: 0 auto;
        display: flex;
        flex-direction: column;
        gap: 14px;
      }

      .detail-card {
        padding: 16px;

        h1 {
          margin: 6px 0 0;
          font-size: 20px;
          font-weight: 700;
        }

        h2 {
          margin: 0 0 10px;
          font-size: 15px;
          font-weight: 700;
        }
      }

      .title-row {
        display: flex;
        justify-content: space-between;
        align-items: flex-start;
        gap: 10px;
      }

      .cat-chips ion-chip {
        height: 24px;
        font-size: 11px;
        margin: 0 4px 0 0;
      }

      .price-rating-row {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin: 12px 0;
      }

      .price-main {
        font-size: 22px;
        font-weight: 800;
        color: var(--ion-color-primary);
      }

      .price-strike {
        margin-left: 8px;
        font-size: 14px;
        color: var(--alif-muted-text);
        text-decoration: line-through;
      }

      .rating-pill {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        padding: 4px 10px;
        border-radius: 999px;
        background: var(--alif-surface-soft);
        font-weight: 700;
        font-size: 13px;
      }

      .short-desc {
        margin: 0 0 8px;
        font-size: 14px;
        line-height: 1.5;
      }

      .full-desc {
        margin: 0;
        font-size: 13px;
        line-height: 1.5;
      }

      .variation-chips {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
        margin-bottom: 10px;
      }

      .spec-table {
        width: 100%;
        border-collapse: collapse;
        font-size: 13px;

        td {
          padding: 7px 0;
          border-bottom: 1px solid var(--ion-border-color);
        }

        td:first-child {
          width: 35%;
          font-weight: 700;
          color: var(--alif-muted-text);
        }

        tr:last-child td {
          border-bottom: none;
        }
      }

      .buy-inner {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 6px 14px;
      }

      .buy-price {
        display: flex;
        flex-direction: column;

        small {
          font-size: 11px;
          color: var(--alif-muted-text);
        }

        strong {
          font-size: 17px;
          color: var(--ion-color-primary);
        }
      }
    `,
  ],
})
export class ProductPage implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly repo = inject(STORE_REPOSITORY);
  private readonly cart = inject(CartService);
  private readonly media = inject(MediaService);
  private readonly toastCtrl = inject(ToastController);

  readonly product = signal<ProductWithStock | null>(null);
  readonly selectedVariation = signal<VariationWithStock | null>(null);
  readonly formatPrice = formatIdr;
  readonly formatGrams = formatWeight;

  readonly slides = computed<CarouselSlide[]>(() => {
    const p = this.product();
    if (!p) {
      return [];
    }
    return p.images.map((src) => ({ src, alt: p.title }));
  });

  readonly activePrice = computed(() => {
    const v = this.selectedVariation();
    const p = this.product();
    return v ? v.price : (p?.price ?? 0);
  });

  readonly canAddToCart = computed(() => {
    const p = this.product();
    if (!p) {
      return false;
    }
    if (p.variations.length > 0) {
      const v = this.selectedVariation();
      return !!v && v.availableQty > 0;
    }
    return p.availableQty > 0;
  });

  async ngOnInit(): Promise<void> {
    this.route.paramMap.subscribe(async (params) => {
      const id = Number(params.get('id'));
      const found = Number.isFinite(id) ? await this.repo.getProductById(id) : null;
      this.product.set(found);
      if (found && found.variations.length > 0) {
        const firstAvailable = found.variations.find((v) => v.availableQty > 0) ?? found.variations[0];
        this.selectedVariation.set(firstAvailable);
      } else {
        this.selectedVariation.set(null);
      }
    });
  }

  selectVariation(variation: VariationWithStock): void {
    this.selectedVariation.set(variation);
  }

  async addToCart(): Promise<void> {
    const p = this.product();
    if (!p) {
      return;
    }
    const v = p.variations.length > 0 ? (this.selectedVariation() ?? undefined) : undefined;
    const res = await this.cart.addProduct(p, v, 1);
    const toast = await this.toastCtrl.create({
      message: res.message,
      duration: 1800,
      color: res.ok ? 'success' : 'warning',
    });
    await toast.present();
  }

  async downloadPhoto(item: ProductWithStock): Promise<void> {
    const msg = await this.media.downloadOrShareImage(item.featuredSrc, item.title);
    const toast = await this.toastCtrl.create({
      message: msg,
      duration: 2000,
      color: 'primary',
    });
    await toast.present();
  }
}
