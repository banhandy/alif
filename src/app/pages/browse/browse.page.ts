import { CommonModule } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import {
  IonChip,
  IonContent,
  IonHeader,
  IonIcon,
  IonInfiniteScroll,
  IonInfiniteScrollContent,
  IonRefresher,
  IonRefresherContent,
  IonSearchbar,
  IonToolbar,
} from '@ionic/angular';
import { Category, ProductWithStock } from '../../core/models/product.model';
import { STORE_REPOSITORY } from '../../core/repositories/store.repository';
import { AppHeaderComponent } from '../../shared/components/app-header/app-header.component';
import { ProductCardAccordionComponent } from '../../shared/components/product-card-accordion/product-card-accordion.component';

@Component({
  selector: 'app-browse',
  standalone: true,
  imports: [
    CommonModule,
    AppHeaderComponent,
    ProductCardAccordionComponent,
    IonHeader,
    IonToolbar,
    IonSearchbar,
    IonChip,
    IonContent,
    IonRefresher,
    IonRefresherContent,
    IonInfiniteScroll,
    IonInfiniteScrollContent,
    IonIcon,
  ],
  template: `
    <app-header title="Toko"></app-header>

    <ion-header>
      <ion-toolbar>
        <ion-searchbar
          placeholder="Cari hijab, pashmina, khimar..."
          [debounce]="200"
          (ionInput)="onSearch($event)"
        ></ion-searchbar>
      </ion-toolbar>
      <div class="filter-strip">
        <ion-chip
          [color]="selectedCategory() === '' ? 'primary' : 'medium'"
          [outline]="selectedCategory() !== ''"
          (click)="selectCategory('')"
        >
          Semua
        </ion-chip>
        @for (cat of categories(); track cat.id) {
          <ion-chip
            [color]="selectedCategory() === cat.slug ? 'primary' : 'medium'"
            [outline]="selectedCategory() !== cat.slug"
            (click)="selectCategory(cat.slug)"
          >
            {{ cat.name }}
          </ion-chip>
        }
      </div>
    </ion-header>

    <ion-content>
      <ion-refresher slot="fixed" (ionRefresh)="doRefresh($event)">
        <ion-refresher-content pullingText="Perbaharui stok..."></ion-refresher-content>
      </ion-refresher>

      <div class="list-wrapper">
        @for (product of products(); track product.id) {
          <app-product-card-accordion [product]="product"></app-product-card-accordion>
        } @empty {
          <div class="empty-state">
            <ion-icon name="storefront-outline"></ion-icon>
            <h3>Produk tidak ditemukan</h3>
            <p>Ubah kata kunci pencarian atau pilih kategori lain.</p>
          </div>
        }
      </div>

      <ion-infinite-scroll [disabled]="!hasMore()" (ionInfinite)="loadMore($event)">
        <ion-infinite-scroll-content loadingText="Memuat produk lainnya..."></ion-infinite-scroll-content>
      </ion-infinite-scroll>
    </ion-content>
  `,
  styles: [
    `
      .filter-strip {
        display: flex;
        gap: 6px;
        overflow-x: auto;
        padding: 4px 12px 10px;
        background: var(--ion-toolbar-background);
        border-bottom: 1px solid var(--ion-border-color);
        scrollbar-width: none;

        &::-webkit-scrollbar {
          display: none;
        }

        ion-chip {
          flex-shrink: 0;
          margin: 0;
        }
      }

      .list-wrapper {
        padding: 12px;
        max-width: 960px;
        margin: 0 auto;
      }
    `,
  ],
})
export class BrowsePage implements OnInit {
  private readonly repo = inject(STORE_REPOSITORY);

  readonly categories = signal<Category[]>([]);
  readonly products = signal<ProductWithStock[]>([]);
  readonly selectedCategory = signal('');
  readonly searchQuery = signal('');
  readonly hasMore = signal(false);

  private page = 1;
  private readonly pageSize = 8;

  async ngOnInit(): Promise<void> {
    this.categories.set(await this.repo.getCategories());
    await this.resetAndLoad();
  }

  async ionViewWillEnter(): Promise<void> {
    await this.resetAndLoad();
  }

  async onSearch(event: CustomEvent): Promise<void> {
    this.searchQuery.set((event.detail?.value as string) ?? '');
    await this.resetAndLoad();
  }

  async selectCategory(slug: string): Promise<void> {
    this.selectedCategory.set(slug);
    await this.resetAndLoad();
  }

  async doRefresh(event: CustomEvent): Promise<void> {
    await this.resetAndLoad();
    (event.target as HTMLIonRefresherElement).complete();
  }

  async loadMore(event: CustomEvent): Promise<void> {
    this.page += 1;
    const res = await this.repo.getProducts({
      categorySlug: this.selectedCategory() || undefined,
      search: this.searchQuery(),
      page: this.page,
      pageSize: this.pageSize,
    });
    this.products.update((prev) => [...prev, ...res.items]);
    this.hasMore.set(res.hasMore);
    (event.target as HTMLIonInfiniteScrollElement).complete();
  }

  private async resetAndLoad(): Promise<void> {
    this.page = 1;
    const res = await this.repo.getProducts({
      categorySlug: this.selectedCategory() || undefined,
      search: this.searchQuery(),
      page: 1,
      pageSize: this.pageSize,
    });
    this.products.set(res.items);
    this.hasMore.set(res.hasMore);
  }
}
