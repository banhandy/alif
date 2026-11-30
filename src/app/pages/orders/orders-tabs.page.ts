import { Component } from '@angular/core';
import { IonIcon, IonLabel, IonTabBar, IonTabButton, IonTabs } from '@ionic/angular';

@Component({
  selector: 'app-orders-tabs',
  standalone: true,
  imports: [IonTabs, IonTabBar, IonTabButton, IonIcon, IonLabel],
  template: `
    <ion-tabs>
      <ion-tab-bar slot="bottom">
        <ion-tab-button tab="keep" href="/orders/keep">
          <ion-icon name="time-outline"></ion-icon>
          <ion-label>Keep</ion-label>
        </ion-tab-button>

        <ion-tab-button tab="unpaid" href="/orders/unpaid">
          <ion-icon name="flag-outline"></ion-icon>
          <ion-label>Belum Lunas</ion-label>
        </ion-tab-button>

        <ion-tab-button tab="completed" href="/orders/completed">
          <ion-icon name="checkmark-circle-outline"></ion-icon>
          <ion-label>Lunas</ion-label>
        </ion-tab-button>
      </ion-tab-bar>
    </ion-tabs>
  `,
})
export class OrdersTabsPage {}
