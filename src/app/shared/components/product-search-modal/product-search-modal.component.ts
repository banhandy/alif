import { CommonModule } from '@angular/common';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import {
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonIcon,
  IonItem,
  IonLabel,
  IonList,
  IonSearchbar,
  IonThumbnail,
  IonTitle,
  IonToolbar,
  ModalController,
} from '@ionic/angular';
import { ProductWithStock } from '../../../core/models/product.model';
import { STORE_REPOSITORY } from '../../../core/repositories/store.repository';
import { formatIdr } from '../../../core/services/currency.util';

@Component({
  selector: 'app-product-search-modal',
  standalone: true,
  imports: [
    CommonModule,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonButtons,
    IonButton,
    IonIcon,
    IonSearchbar,
    IonContent,
    IonList,
    IonItem,
    IonThumbnail,
    IonLabel,
  ],
  template: `
    <ion-header>
      <ion-toolbar>
        <ion-title>Cari Produk</ion-title>
        <ion-buttons slot="end">
          <ion-button color="primary" (click)="dismiss()">
            <ion-icon name="close-outline" slot="icon-only"></ion-icon>
          </ion-button>
        </ion-buttons>
      </ion-toolbar>
      <ion-toolbar>
        <ion-searchbar
          placeholder="Ketik nama hijab atau kategori..."
          [debounce]="150"
          (ionInput)="onSearch($event)"
          animated="true"
        ></ion-searchbar>
      </ion-toolbar>
    </ion-header>

    <ion-content>
      <ion-list>
        @for (product of filteredProducts(); track product.id) {
          <ion-item button="true" detail="true" (click)="selectProduct(product)">
            <ion-thumbnail slot="start">
              <img [src]="product.featuredSrc" [alt]="product.title" />
            </ion-thumbnail>
            <ion-label>
              <h3>{{ product.title }}</h3>
              <p>{{ product.categoryNames.join(', ') }} · {{ formatPrice(product.price) }}</p>
              <p>Stok Sisa: {{ product.availableQty }} pcs</p>
            </ion-label>
          </ion-item>
        } @empty {
          <div class="empty-state">
            <ion-icon name="search-outline"></ion-icon>
            <h3>Produk tidak ditemukan</h3>
            <p>Coba kata kunci lain seperti Pashmina, Voal, Khimar, atau Bergo.</p>
          </div>
        }
      </ion-list>
    </ion-content>
  `,
})
export class ProductSearchModalComponent implements OnInit {
  private readonly modalCtrl = inject(ModalController);
  private readonly repo = inject(STORE_REPOSITORY);

  readonly query = signal('');
  readonly products = signal<ProductWithStock[]>([]);
  readonly formatPrice = formatIdr;

  readonly filteredProducts = computed(() => {
    const q = this.query().trim().toLowerCase();
    if (!q) {
      return this.products();
    }
    return this.products().filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.categoryNames.some((c) => c.toLowerCase().includes(q)),
    );
  });

  async ngOnInit(): Promise<void> {
    const result = await this.repo.getProducts();
    this.products.set(result.items);
  }

  onSearch(event: CustomEvent): void {
    this.query.set((event.detail?.value as string) ?? '');
  }

  selectProduct(product: ProductWithStock): void {
    void this.modalCtrl.dismiss(product, 'selected');
  }

  dismiss(): void {
    void this.modalCtrl.dismiss(null, 'cancel');
  }
}
