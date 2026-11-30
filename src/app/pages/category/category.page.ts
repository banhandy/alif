import { CommonModule } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import {
  IonContent,
  IonIcon,
  IonRefresher,
  IonRefresherContent,
} from '@ionic/angular';
import { ProductWithStock } from '../../core/models/product.model';
import { STORE_REPOSITORY } from '../../core/repositories/store.repository';
import { AppHeaderComponent } from '../../shared/components/app-header/app-header.component';
import { ProductCardAccordionComponent } from '../../shared/components/product-card-accordion/product-card-accordion.component';

@Component({
  selector: 'app-category',
  standalone: true,
  imports: [
    CommonModule,
    AppHeaderComponent,
    ProductCardAccordionComponent,
    IonContent,
    IonRefresher,
    IonRefresherContent,
    IonIcon,
  ],
  template: `
    <app-header [title]="'Produk · ' + categoryName()" [showBack]="true"></app-header>

    <ion-content>
      <ion-refresher slot="fixed" (ionRefresh)="doRefresh($event)">
        <ion-refresher-content pullingText="Perbaharui..."></ion-refresher-content>
      </ion-refresher>

      <div class="list-wrapper">
        @for (product of products(); track product.id) {
          <app-product-card-accordion [product]="product"></app-product-card-accordion>
        } @empty {
          <div class="empty-state">
            <ion-icon name="grid-outline"></ion-icon>
            <h3>Belum ada produk di kategori ini</h3>
            <p>Silakan cek kategori lain di menu.</p>
          </div>
        }
      </div>
    </ion-content>
  `,
  styles: [
    `
      .list-wrapper {
        padding: 12px;
        max-width: 960px;
        margin: 0 auto;
      }
    `,
  ],
})
export class CategoryPage implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly repo = inject(STORE_REPOSITORY);

  readonly categoryName = signal('Kategori');
  readonly products = signal<ProductWithStock[]>([]);
  private slug = '';

  async ngOnInit(): Promise<void> {
    this.route.paramMap.subscribe(async (params) => {
      this.slug = params.get('slug') ?? '';
      const queryName = this.route.snapshot.queryParamMap.get('name');
      if (queryName) {
        this.categoryName.set(queryName);
      } else {
        const cats = await this.repo.getCategories();
        const found = cats.find((c) => c.slug === this.slug);
        this.categoryName.set(found?.name ?? this.slug);
      }
      await this.loadProducts();
    });
  }

  async doRefresh(event: CustomEvent): Promise<void> {
    await this.loadProducts();
    (event.target as HTMLIonRefresherElement).complete();
  }

  private async loadProducts(): Promise<void> {
    const res = await this.repo.getProducts({ categorySlug: this.slug });
    this.products.set(res.items);
  }
}
