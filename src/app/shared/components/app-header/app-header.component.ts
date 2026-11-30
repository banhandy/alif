import { CommonModule } from '@angular/common';
import { Component, Input, inject } from '@angular/core';
import {
  IonBackButton,
  IonBadge,
  IonButton,
  IonButtons,
  IonHeader,
  IonIcon,
  IonMenuButton,
  IonTitle,
  IonToolbar,
  ModalController,
} from '@ionic/angular';
import { CartService } from '../../../core/services/cart.service';
import { CartModalComponent } from '../cart-modal/cart-modal.component';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [
    CommonModule,
    IonHeader,
    IonToolbar,
    IonButtons,
    IonMenuButton,
    IonBackButton,
    IonTitle,
    IonButton,
    IonIcon,
    IonBadge,
  ],
  template: `
    <ion-header>
      <ion-toolbar>
        <ion-buttons slot="start">
          @if (showBack) {
            <ion-back-button [defaultHref]="defaultHref"></ion-back-button>
          } @else {
            <ion-menu-button></ion-menu-button>
          }
        </ion-buttons>

        <ion-title>{{ title }}</ion-title>

        @if (showCart) {
          <ion-buttons slot="end">
            <ion-button color="danger" (click)="openCart()" aria-label="Buka Keranjang" class="cart-trigger">
              <ion-icon name="cart-outline" slot="icon-only"></ion-icon>
              @if (cart.totalQty() > 0) {
                <ion-badge color="danger" class="cart-badge">{{ cart.totalQty() }}</ion-badge>
              }
            </ion-button>
          </ion-buttons>
        }
      </ion-toolbar>
      <ng-content></ng-content>
    </ion-header>
  `,
  styles: [
    `
      .cart-trigger {
        position: relative;
      }

      .cart-badge {
        position: absolute;
        top: 2px;
        right: 0;
        font-size: 10px;
        min-width: 17px;
        height: 17px;
        padding: 2px 5px;
        border-radius: 999px;
      }
    `,
  ],
})
export class AppHeaderComponent {
  @Input({ required: true }) title!: string;
  @Input() showBack = false;
  @Input() defaultHref = '/home';
  @Input() showCart = true;

  readonly cart = inject(CartService);
  private readonly modalCtrl = inject(ModalController);

  async openCart(): Promise<void> {
    const modal = await this.modalCtrl.create({
      component: CartModalComponent,
    });
    await modal.present();
  }
}
