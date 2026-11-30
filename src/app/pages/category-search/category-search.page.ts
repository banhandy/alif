import { CommonModule } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { IonButton, IonContent, IonIcon } from '@ionic/angular';
import { ProductWithStock } from '../../core/models/product.model';
import { STORE_REPOSITORY } from '../../core/repositories/store.repository';
import { AppHeaderComponent } from '../../shared/components/app-header/app-header.component';
import { ProductCardAccordionComponent } from '../../shared/components/product-card-accordion/product-card-accordion.component';

@Component({
  selector: 'app-category-search',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    AppHeaderComponent,
    ProductCardAccordionComponent,
    IonContent,
    IonButton,
    IonIcon,
  ],
  template: `
    <app-header title="Hasil Pencarian" [showBack]="true"></app-header>

    <ion-content class="ion-padding">
      <div class="search-wrapper">
        @if (product(); as item) {
          <app-product-card-accordion
            [product]="item"
            [defaultExpanded]="true"
          ></app-product-card-accordion>
          <ion-button expand="block" fill="outline" [routerLink]="['/product', item.id]">
            Lihat Detail &amp; Review Lengkap
          </ion-button>
        } @else if (loaded()) {
          <div class="empty-state">
            <ion-icon name="search-outline"></ion-icon>
            <h3>Produk tidak ditemukan</h3>
            <p>Produk yang dicari tidak tersedia saat ini.</p>
            <ion-button routerLink="/browse">Ke Halaman Toko</ion-button>
          </div>
        }
      </div>
    </ion-content>
  `,
  styles: [
    `
      .search-wrapper {
        max-width: 720px;
        margin: 0 auto;
      }
    `,
  ],
})
export class CategorySearchPage implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly repo = inject(STORE_REPOSITORY);

  readonly product = signal<ProductWithStock | null>(null);
  readonly loaded = signal(false);

  async ngOnInit(): Promise<void> {
    this.route.paramMap.subscribe(async (params) => {
      const id = Number(params.get('productId'));
      const found = Number.isFinite(id) ? await this.repo.getProductById(id) : null;
      this.product.set(found);
      this.loaded.set(true);
    });
  }
}
