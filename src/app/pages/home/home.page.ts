import { CommonModule } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  IonButton,
  IonChip,
  IonContent,
  IonIcon,
  IonItem,
  IonLabel,
  IonList,
  IonThumbnail,
} from '@ionic/angular';
import { Category, ProductWithStock } from '../../core/models/product.model';
import { STORE_REPOSITORY } from '../../core/repositories/store.repository';
import { formatIdr } from '../../core/services/currency.util';
import { AppHeaderComponent } from '../../shared/components/app-header/app-header.component';
import {
  CarouselSlide,
  ImageCarouselComponent,
} from '../../shared/components/image-carousel/image-carousel.component';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    AppHeaderComponent,
    ImageCarouselComponent,
    IonContent,
    IonButton,
    IonChip,
    IonIcon,
    IonList,
    IonItem,
    IonThumbnail,
    IonLabel,
  ],
  template: `
    <app-header title="Toko Alif Galeri"></app-header>

    <ion-content>
      <div class="home-container">
        <app-image-carousel
          [slides]="heroSlides"
          height="205px"
          [autoPlay]="true"
        ></app-image-carousel>

        <div class="promo-strip alif-card">
          <div class="promo-left">
            <ion-icon name="pricetag-outline" color="primary"></ion-icon>
            <div>
              <strong>Promo Kupon Aktif</strong>
              <p>Pakai kode <code>ALIF10</code>, <code>DISKON15K</code>, atau <code>PASHMINA20</code> di keranjang!</p>
            </div>
          </div>
          <ion-button size="small" routerLink="/browse">Belanja</ion-button>
        </div>

        <div class="section-header">
          <h2>Produk Unggulan</h2>
          <ion-button size="small" fill="clear" routerLink="/browse">Lihat Toko</ion-button>
        </div>

        <div class="featured-scroll">
          @for (product of featuredProducts(); track product.id) {
            <a [routerLink]="['/product', product.id]" class="featured-card alif-card">
              <img [src]="product.featuredSrc" [alt]="product.title" />
              <div class="featured-body">
                <div class="featured-cat">{{ product.categoryNames[0] }}</div>
                <h3>{{ product.title }}</h3>
                <div class="featured-price">{{ formatPrice(product.price) }}</div>
                <div class="featured-stock">Sisa {{ product.availableQty }} pcs</div>
              </div>
            </a>
          }
        </div>

        <div class="section-header">
          <h2>Belanja Sesuai Kategori</h2>
          <ion-button size="small" fill="clear" color="primary" routerLink="/categories">
            Lihat Semua
          </ion-button>
        </div>

        <ion-list lines="full" class="category-list alif-card">
          @for (cat of categories(); track cat.id) {
            <ion-item
              button="true"
              detail="true"
              [routerLink]="['/categories', cat.slug]"
              [queryParams]="{ name: cat.name }"
            >
              <ion-thumbnail slot="start" class="cat-thumb">
                <img [src]="cat.image" [alt]="cat.name" />
              </ion-thumbnail>
              <ion-label>
                <h3>{{ cat.name }}</h3>
                <p class="ion-text-wrap">{{ cat.description }}</p>
              </ion-label>
            </ion-item>
          }
        </ion-list>

        <div class="quick-actions">
          <ion-chip color="primary" outline="true" routerLink="/browse">
            <ion-icon name="storefront-outline"></ion-icon>
            <ion-label>Semua Koleksi</ion-label>
          </ion-chip>
          <ion-chip color="secondary" outline="true" routerLink="/orders">
            <ion-icon name="receipt-outline"></ion-icon>
            <ion-label>Cek Status Keep</ion-label>
          </ion-chip>
        </div>

        <footer class="home-footer">
          <p><strong>Alif Galeri Hijab Sidoarjo</strong> · Pusat Grosir Jilbab &amp; Busana Wanita</p>
          <p>Develop by <a href="mailto:ban_handy@yahoo.com">Handy Ban</a> · Refactored to Ionic 9</p>
        </footer>
      </div>
    </ion-content>
  `,
  styles: [
    `
      .home-container {
        padding: 14px;
        max-width: 960px;
        margin: 0 auto;
      }

      .promo-strip {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        padding: 12px 14px;
        margin: 14px 0;
        background: var(--alif-surface-soft);
      }

      .promo-left {
        display: flex;
        align-items: center;
        gap: 10px;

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

        code {
          background: var(--ion-card-background);
          padding: 1px 5px;
          border-radius: 5px;
          font-weight: 700;
          color: var(--ion-color-primary);
        }
      }

      .section-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        margin: 16px 0 8px;

        h2 {
          margin: 0;
          font-size: 17px;
          font-weight: 700;
        }
      }

      .featured-scroll {
        display: flex;
        gap: 12px;
        overflow-x: auto;
        padding-bottom: 6px;
        scrollbar-width: thin;
      }

      .featured-card {
        flex: 0 0 165px;
        text-decoration: none;
        color: inherit;
        overflow: hidden;
        display: flex;
        flex-direction: column;

        img {
          width: 100%;
          height: 145px;
          object-fit: cover;
          display: block;
        }
      }

      .featured-body {
        padding: 10px;

        h3 {
          margin: 3px 0 6px;
          font-size: 13px;
          font-weight: 700;
          line-height: 1.3;
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
      }

      .featured-cat {
        font-size: 10px;
        font-weight: 700;
        text-transform: uppercase;
        color: var(--ion-color-secondary);
      }

      .featured-price {
        font-size: 14px;
        font-weight: 700;
        color: var(--ion-color-primary);
      }

      .featured-stock {
        font-size: 11px;
        color: var(--alif-muted-text);
        margin-top: 2px;
      }

      .category-list {
        overflow: hidden;
      }

      .cat-thumb {
        --size: 52px;
        --border-radius: 10px;
      }

      .quick-actions {
        display: flex;
        justify-content: center;
        flex-wrap: wrap;
        gap: 8px;
        margin: 18px 0 8px;
      }

      .home-footer {
        text-align: center;
        padding: 14px 8px 24px;
        font-size: 11px;
        color: var(--alif-muted-text);

        p {
          margin: 3px 0;
        }

        a {
          color: var(--ion-color-primary);
          text-decoration: none;
          font-weight: 600;
        }
      }
    `,
  ],
})
export class HomePage implements OnInit {
  private readonly repo = inject(STORE_REPOSITORY);

  readonly categories = signal<Category[]>([]);
  readonly featuredProducts = signal<ProductWithStock[]>([]);
  readonly formatPrice = formatIdr;

  readonly heroSlides: CarouselSlide[] = [
    { src: 'assets/img/home_slider/1.jpg', caption: 'Koleksi Terbaru Alif Galeri Hijab' },
    { src: 'assets/img/home_slider/2.jpg', caption: 'Pashmina & Voal Premium Bahan Adem' },
    { src: 'assets/img/home_slider/3.jpg', caption: 'Grosir & Eceran — Sistem Keep Praktis' },
    { src: 'assets/img/home_slider/4.jpg', caption: 'Tampil Anggun & Syar\'i Setiap Hari' },
  ];

  async ngOnInit(): Promise<void> {
    await this.loadData();
  }

  async ionViewWillEnter(): Promise<void> {
    await this.loadData();
  }

  private async loadData(): Promise<void> {
    const [cats, featured] = await Promise.all([
      this.repo.getCategories(),
      this.repo.getFeaturedProducts(5),
    ]);
    this.categories.set(cats.filter((c) => c.parent === 0));
    this.featuredProducts.set(featured);
  }
}
