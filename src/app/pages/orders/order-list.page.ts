import { CommonModule } from '@angular/common';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import {
  AlertController,
  IonBadge,
  IonButton,
  IonContent,
  IonFooter,
  IonIcon,
  IonRefresher,
  IonRefresherContent,
  IonSearchbar,
  IonToolbar,
  ToastController,
} from '@ionic/angular';
import { Order, OrderStatus } from '../../core/models/order.model';
import { STORE_REPOSITORY } from '../../core/repositories/store.repository';
import { AuthService } from '../../core/services/auth.service';
import { formatIdr, formatWeight } from '../../core/services/currency.util';
import { AppHeaderComponent } from '../../shared/components/app-header/app-header.component';

type OrderTabMode = 'keep' | 'unpaid' | 'completed';

@Component({
  selector: 'app-order-list',
  standalone: true,
  imports: [
    CommonModule,
    AppHeaderComponent,
    IonContent,
    IonRefresher,
    IonRefresherContent,
    IonSearchbar,
    IonIcon,
    IonBadge,
    IonButton,
    IonFooter,
    IonToolbar,
  ],
  template: `
    <app-header [title]="pageTitle()"></app-header>

    <ion-content>
      <ion-refresher slot="fixed" (ionRefresh)="doRefresh($event)">
        <ion-refresher-content pullingText="Perbaharui pesanan..."></ion-refresher-content>
      </ion-refresher>

      @if (mode() === 'keep') {
        <div class="keep-banner">
          <div class="keep-total">
            <span>Total Keep:</span>
            <strong>{{ formatPrice(totalKeepPrice()) }}</strong>
          </div>
          <ion-searchbar
            placeholder="Cari No. Order atau nama hijab..."
            [debounce]="150"
            (ionInput)="onSearch($event)"
          ></ion-searchbar>
        </div>
      }

      <div class="orders-container">
        @for (order of filteredOrders(); track order.id) {
          <div class="order-card alif-card">
            <div class="order-head" (click)="toggleOrder(order.id)">
              <img [src]="statusIcon(order.status)" [alt]="order.status" class="status-img" />
              <div class="order-meta">
                <div class="order-top">
                  <strong>Order #{{ order.orderNumber }} ({{ order.totalPcs }} pcs)</strong>
                  <ion-badge [color]="badgeColor(order.status)">{{ statusLabel(order.status) }}</ion-badge>
                </div>
                <div class="order-price">{{ formatPrice(order.total) }}</div>
                <div class="muted-text order-sub">
                  Tanggal: {{ order.createdAt.slice(0, 10) }} · Berat: {{ formatGrams(order.totalWeight) }}
                </div>
                <div class="muted-text order-sub">
                  Subtotal: {{ formatPrice(order.subtotal) }} | Diskon: {{ formatPrice(order.totalDiscount) }}
                </div>
                @if (order.note) {
                  <div class="order-note">Catatan: {{ order.note }}</div>
                }
              </div>
              <ion-icon
                [name]="expandedId() === order.id ? 'chevron-up-outline' : 'chevron-down-outline'"
                color="medium"
              ></ion-icon>
            </div>

            @if (expandedId() === order.id) {
              <div class="line-items">
                @for (item of order.lineItems; track $index) {
                  <div class="line-row">
                    <div>
                      <strong>{{ item.name }}</strong>
                      @if (item.variationName) {
                        <span class="capitalize"> — {{ item.variationName }}</span>
                      }
                      <div class="muted-text">
                        {{ formatPrice(item.total) }} · {{ formatGrams(item.weight) }}
                      </div>
                    </div>
                    <ion-badge color="primary">{{ item.quantity }} pcs</ion-badge>
                  </div>
                }

                @if (mode() === 'keep') {
                  <div class="keep-actions">
                    <ion-button
                      size="small"
                      fill="outline"
                      color="danger"
                      (click)="confirmCancelKeep(order)"
                    >
                      Batalkan Keep
                    </ion-button>
                    <ion-button
                      size="small"
                      color="primary"
                      (click)="moveToBankTransfer(order)"
                    >
                      <ion-icon name="card-outline" slot="start"></ion-icon>
                      Bayar (Transfer)
                    </ion-button>
                  </div>
                }
              </div>
            }
          </div>
        } @empty {
          <div class="empty-state">
            <ion-icon name="receipt-outline"></ion-icon>
            <h3>Belum ada pesanan</h3>
            <p>Pesanan dengan status ini akan tampil di sini.</p>
          </div>
        }
      </div>
    </ion-content>

    @if (mode() === 'keep') {
      <ion-footer>
        <ion-toolbar class="weight-footer">
          <div class="footer-inner">
            <span>Total Berat Keep:</span>
            <strong>{{ formatGrams(totalKeepWeight()) }}</strong>
          </div>
        </ion-toolbar>
      </ion-footer>
    }
  `,
  styles: [
    `
      .keep-banner {
        background: var(--alif-surface-soft);
        border-bottom: 1px solid var(--ion-border-color);
        padding: 10px 12px 4px;
      }

      .keep-total {
        display: flex;
        justify-content: space-between;
        align-items: center;
        font-size: 15px;
        margin-bottom: 4px;

        strong {
          color: var(--ion-color-primary);
          font-size: 17px;
        }
      }

      .orders-container {
        padding: 12px;
        max-width: 820px;
        margin: 0 auto;
        display: flex;
        flex-direction: column;
        gap: 12px;
      }

      .order-card {
        overflow: hidden;
      }

      .order-head {
        display: flex;
        align-items: flex-start;
        gap: 12px;
        padding: 14px;
        cursor: pointer;
      }

      .status-img {
        width: 44px;
        height: 44px;
        object-fit: contain;
        border-radius: 10px;
        flex-shrink: 0;
        background: var(--alif-surface-soft);
        padding: 4px;
      }

      .order-meta {
        flex: 1;
        min-width: 0;
      }

      .order-top {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 8px;
        font-size: 14px;
      }

      .order-price {
        font-size: 16px;
        font-weight: 800;
        color: var(--ion-color-primary);
        margin: 3px 0;
      }

      .order-sub,
      .order-note {
        font-size: 12px;
        line-height: 1.4;
      }

      .order-note {
        margin-top: 3px;
        color: var(--ion-color-secondary);
        font-weight: 600;
      }

      .line-items {
        border-top: 1px solid var(--ion-border-color);
        background: var(--alif-surface-soft);
        padding: 10px 14px;
      }

      .line-row {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 10px;
        padding: 6px 0;
        font-size: 13px;
        border-bottom: 1px dashed var(--ion-border-color);

        &:last-of-type {
          border-bottom: none;
        }
      }

      .keep-actions {
        display: flex;
        justify-content: flex-end;
        gap: 8px;
        margin-top: 10px;
      }

      .footer-inner {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 0 16px;
        font-size: 14px;

        strong {
          color: var(--ion-color-primary);
        }
      }
    `,
  ],
})
export class OrderListPage implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly repo = inject(STORE_REPOSITORY);
  private readonly auth = inject(AuthService);
  private readonly alertCtrl = inject(AlertController);
  private readonly toastCtrl = inject(ToastController);

  readonly mode = signal<OrderTabMode>('keep');
  readonly orders = signal<Order[]>([]);
  readonly search = signal('');
  readonly expandedId = signal<number | null>(null);
  readonly formatPrice = formatIdr;
  readonly formatGrams = formatWeight;

  readonly pageTitle = computed(() => {
    switch (this.mode()) {
      case 'keep':
        return 'Pesananku · Keep';
      case 'unpaid':
        return 'Pesananku · Belum Lunas';
      case 'completed':
        return 'Pesananku · Lunas';
    }
  });

  readonly filteredOrders = computed(() => {
    const q = this.search().trim().toLowerCase();
    if (!q) {
      return this.orders();
    }
    return this.orders().filter(
      (o) =>
        o.orderNumber.toLowerCase().includes(q) ||
        o.note.toLowerCase().includes(q) ||
        o.lineItems.some((li) => li.name.toLowerCase().includes(q)),
    );
  });

  readonly totalKeepPrice = computed(() =>
    this.filteredOrders().reduce((sum, o) => sum + o.total, 0),
  );

  readonly totalKeepWeight = computed(() =>
    this.filteredOrders().reduce((sum, o) => sum + o.totalWeight, 0),
  );

  async ngOnInit(): Promise<void> {
    const dataMode = this.route.snapshot.data['mode'] as OrderTabMode | undefined;
    if (dataMode) {
      this.mode.set(dataMode);
    }
    await this.loadOrders();
  }

  async ionViewWillEnter(): Promise<void> {
    await this.loadOrders();
  }

  onSearch(event: CustomEvent): void {
    this.search.set((event.detail?.value as string) ?? '');
  }

  toggleOrder(id: number): void {
    this.expandedId.update((curr) => (curr === id ? null : id));
  }

  async doRefresh(event: CustomEvent): Promise<void> {
    await this.loadOrders();
    (event.target as HTMLIonRefresherElement).complete();
  }

  statusIcon(status: OrderStatus): string {
    switch (status) {
      case 'pending':
        return 'assets/img/keep.png';
      case 'on-hold':
        return 'assets/img/on-hold.png';
      case 'processing':
        return 'assets/img/processing.png';
      case 'completed':
        return 'assets/img/completed.png';
      default:
        return 'assets/img/cancelled.png';
    }
  }

  statusLabel(status: OrderStatus): string {
    switch (status) {
      case 'pending':
        return 'Keep';
      case 'on-hold':
        return 'Belum Lunas';
      case 'processing':
        return 'Diproses';
      case 'completed':
        return 'Lunas';
      default:
        return 'Dibatalkan';
    }
  }

  badgeColor(status: OrderStatus): string {
    switch (status) {
      case 'pending':
        return 'warning';
      case 'on-hold':
      case 'processing':
        return 'secondary';
      case 'completed':
        return 'success';
      default:
        return 'medium';
    }
  }

  async moveToBankTransfer(order: Order): Promise<void> {
    await this.repo.updateOrderStatus(order.id, 'on-hold');
    await this.loadOrders();
    const toast = await this.toastCtrl.create({
      message: `Order #${order.orderNumber} dipindahkan ke tab Belum Lunas (Bank Transfer).`,
      duration: 2200,
      color: 'success',
    });
    await toast.present();
  }

  async confirmCancelKeep(order: Order): Promise<void> {
    const alert = await this.alertCtrl.create({
      header: `Batalkan Keep #${order.orderNumber}?`,
      message: 'Stok produk pada pesanan Keep ini akan dilepas kembali.',
      buttons: [
        { text: 'Tidak', role: 'cancel' },
        {
          text: 'Ya, Batalkan',
          role: 'destructive',
          handler: () => {
            void this.cancelKeep(order);
          },
        },
      ],
    });
    await alert.present();
  }

  private async cancelKeep(order: Order): Promise<void> {
    await this.repo.updateOrderStatus(order.id, 'cancelled');
    await this.loadOrders();
    const toast = await this.toastCtrl.create({
      message: `Keep #${order.orderNumber} dibatalkan dan stok dilepas.`,
      duration: 2000,
      color: 'medium',
    });
    await toast.present();
  }

  private async loadOrders(): Promise<void> {
    const session = this.auth.session();
    if (!session) {
      this.orders.set([]);
      return;
    }

    const statusFilter: OrderStatus | OrderStatus[] =
      this.mode() === 'keep'
        ? 'pending'
        : this.mode() === 'unpaid'
          ? ['on-hold', 'processing']
          : 'completed';

    const list = await this.repo.getOrdersByCustomer(session.userId, statusFilter);
    this.orders.set(list);
    if (list.length > 0 && this.expandedId() === null) {
      this.expandedId.set(list[0].id);
    }
  }
}
