import { CommonModule } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { Capacitor } from '@capacitor/core';
import { StatusBar, Style } from '@capacitor/status-bar';
import {
  AlertController,
  IonApp,
  IonBadge,
  IonContent,
  IonIcon,
  IonItem,
  IonItemDivider,
  IonLabel,
  IonList,
  IonMenu,
  IonMenuToggle,
  IonRouterOutlet,
  MenuController,
  ModalController,
  ToastController,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import {
  addOutline,
  bagHandleOutline,
  cardOutline,
  cartOutline,
  checkmarkCircleOutline,
  chevronDownOutline,
  chevronForwardOutline,
  chevronUpOutline,
  closeOutline,
  downloadOutline,
  flagOutline,
  gridOutline,
  homeOutline,
  locationOutline,
  logInOutline,
  logOutOutline,
  mailOutline,
  personAddOutline,
  pricetagOutline,
  receiptOutline,
  refreshOutline,
  removeOutline,
  searchOutline,
  shareSocialOutline,
  shieldCheckmarkOutline,
  star,
  storefrontOutline,
  timeOutline,
  trashOutline,
} from 'ionicons/icons';
import { Category, ProductWithStock } from './core/models/product.model';
import { STORE_REPOSITORY } from './core/repositories/store.repository';
import { AuthService } from './core/services/auth.service';
import { CartService } from './core/services/cart.service';
import { InboxService } from './core/services/inbox.service';
import { ProductSearchModalComponent } from './shared/components/product-search-modal/product-search-modal.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    IonApp,
    IonMenu,
    IonContent,
    IonList,
    IonItem,
    IonItemDivider,
    IonLabel,
    IonIcon,
    IonBadge,
    IonMenuToggle,
    IonRouterOutlet,
  ],
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss'],
})
export class AppComponent implements OnInit {
  readonly auth = inject(AuthService);
  readonly cart = inject(CartService);
  readonly inbox = inject(InboxService);
  private readonly repo = inject(STORE_REPOSITORY);
  private readonly modalCtrl = inject(ModalController);
  private readonly menuCtrl = inject(MenuController);
  private readonly alertCtrl = inject(AlertController);
  private readonly toastCtrl = inject(ToastController);
  private readonly router = inject(Router);

  readonly categories = signal<Category[]>([]);

  constructor() {
    addIcons({
      homeOutline,
      storefrontOutline,
      gridOutline,
      searchOutline,
      cartOutline,
      bagHandleOutline,
      logInOutline,
      personAddOutline,
      receiptOutline,
      mailOutline,
      logOutOutline,
      refreshOutline,
      closeOutline,
      addOutline,
      removeOutline,
      trashOutline,
      chevronDownOutline,
      chevronUpOutline,
      chevronForwardOutline,
      downloadOutline,
      shareSocialOutline,
      star,
      checkmarkCircleOutline,
      timeOutline,
      flagOutline,
      pricetagOutline,
      cardOutline,
      locationOutline,
      shieldCheckmarkOutline,
    });
  }

  async ngOnInit(): Promise<void> {
    if (Capacitor.isNativePlatform()) {
      try {
        await StatusBar.setStyle({ style: Style.Default });
      } catch {
        // Ignore on unsupported webviews
      }
    }

    await Promise.all([this.auth.init(), this.cart.init(), this.inbox.loadPosts()]);
    const cats = await this.repo.getCategories();
    this.categories.set(cats.filter((c) => c.parent === 0));
  }

  async openQuickSearch(): Promise<void> {
    await this.menuCtrl.close();
    const modal = await this.modalCtrl.create({
      component: ProductSearchModalComponent,
    });
    await modal.present();
    const { data, role } = await modal.onWillDismiss<ProductWithStock | null>();
    if (role === 'selected' && data) {
      await this.router.navigate(['/search', data.id]);
    }
  }

  async logout(): Promise<void> {
    await this.auth.logout();
    await this.menuCtrl.close();
    await this.router.navigateByUrl('/home');
    const toast = await this.toastCtrl.create({
      message: 'Anda telah keluar dari akun.',
      duration: 1800,
      color: 'medium',
    });
    await toast.present();
  }

  async confirmResetDemo(): Promise<void> {
    const alert = await this.alertCtrl.create({
      header: 'Reset Data Demo?',
      message:
        'Semua pesanan baru, keranjang, status baca inbox, dan akun yang didaftarkan akan dikembalikan ke data awal.',
      buttons: [
        { text: 'Batal', role: 'cancel' },
        {
          text: 'Reset',
          role: 'destructive',
          handler: () => {
            void this.performReset();
          },
        },
      ],
    });
    await alert.present();
  }

  private async performReset(): Promise<void> {
    await this.repo.resetAllData();
    await this.cart.clear();
    await this.auth.logout();
    await this.inbox.loadPosts();
    await this.menuCtrl.close();
    await this.router.navigateByUrl('/home');
    const toast = await this.toastCtrl.create({
      message: 'Data demo berhasil direset.',
      duration: 2000,
      color: 'success',
    });
    await toast.present();
  }
}
