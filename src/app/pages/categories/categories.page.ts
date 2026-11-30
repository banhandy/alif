import { CommonModule } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IonContent, IonRippleEffect } from '@ionic/angular';
import { Category } from '../../core/models/product.model';
import { STORE_REPOSITORY } from '../../core/repositories/store.repository';
import { AppHeaderComponent } from '../../shared/components/app-header/app-header.component';

interface CategoryCardView extends Category {
  productCount: number;
}

@Component({
  selector: 'app-categories',
  standalone: true,
  imports: [CommonModule, RouterLink, AppHeaderComponent, IonContent, IonRippleEffect],
  template: `
    <app-header title="Kategori Produk" [showBack]="true"></app-header>

    <ion-content class="ion-padding">
      <div class="cat-grid">
        @for (cat of categories(); track cat.id) {
          <a
            class="cat-card alif-card ion-activatable"
            [routerLink]="['/categories', cat.slug]"
            [queryParams]="{ name: cat.name }"
          >
            <img [src]="cat.image" [alt]="cat.name" />
            <div class="cat-info">
              <h2>{{ cat.name }}</h2>
              <p>{{ cat.description }}</p>
              <span class="count-pill">{{ cat.productCount }} produk</span>
            </div>
            <ion-ripple-effect></ion-ripple-effect>
          </a>
        }
      </div>
    </ion-content>
  `,
  styles: [
    `
      .cat-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
        gap: 14px;
        max-width: 960px;
        margin: 0 auto;
      }

      .cat-card {
        position: relative;
        overflow: hidden;
        display: flex;
        align-items: center;
        gap: 14px;
        padding: 12px;
        text-decoration: none;
        color: inherit;

        img {
          width: 78px;
          height: 78px;
          border-radius: 12px;
          object-fit: cover;
          flex-shrink: 0;
        }
      }

      .cat-info {
        h2 {
          margin: 0 0 4px;
          font-size: 16px;
          font-weight: 700;
        }

        p {
          margin: 0 0 8px;
          font-size: 12px;
          color: var(--alif-muted-text);
          line-height: 1.4;
        }
      }

      .count-pill {
        display: inline-block;
        padding: 3px 9px;
        border-radius: 999px;
        font-size: 11px;
        font-weight: 700;
        background: var(--alif-surface-soft);
        color: var(--ion-color-primary);
      }
    `,
  ],
})
export class CategoriesPage implements OnInit {
  private readonly repo = inject(STORE_REPOSITORY);
  readonly categories = signal<CategoryCardView[]>([]);

  async ngOnInit(): Promise<void> {
    const [cats, allProducts] = await Promise.all([
      this.repo.getCategories(),
      this.repo.getProducts(),
    ]);

    this.categories.set(
      cats.map((c) => ({
        ...c,
        productCount: allProducts.items.filter((p) => p.categorySlugs.includes(c.slug)).length,
      })),
    );
  }
}
