import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  IonBadge,
  IonChip,
  IonContent,
  IonIcon,
  IonItem,
  IonLabel,
  IonList,
  IonRefresher,
  IonRefresherContent,
} from '@ionic/angular';
import { InboxService } from '../../core/services/inbox.service';
import { AppHeaderComponent } from '../../shared/components/app-header/app-header.component';

@Component({
  selector: 'app-inbox',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    AppHeaderComponent,
    IonContent,
    IonRefresher,
    IonRefresherContent,
    IonList,
    IonItem,
    IonLabel,
    IonBadge,
    IonChip,
    IonIcon,
  ],
  template: `
    <app-header title="Inbox & Pengumuman" [showBack]="true"></app-header>

    <ion-content>
      <ion-refresher slot="fixed" (ionRefresh)="doRefresh($event)">
        <ion-refresher-content pullingText="Perbaharui inbox..."></ion-refresher-content>
      </ion-refresher>

      <div class="inbox-wrap">
        <ion-list lines="full" class="alif-card">
          @for (post of inbox.posts(); track post.id) {
            <ion-item button="true" detail="true" [routerLink]="['/inbox', post.id]">
              <ion-label>
                <div class="post-meta">
                  <ion-chip color="secondary" outline="true">{{ post.tag }}</ion-chip>
                  <span class="muted-text">{{ post.publishedAt }}</span>
                  @if (inbox.isUnread(post.id)) {
                    <ion-badge color="danger">Baru</ion-badge>
                  }
                </div>
                <h2 class="ion-text-wrap">{{ post.title }}</h2>
                <p class="ion-text-wrap">{{ post.excerpt }}</p>
              </ion-label>
            </ion-item>
          } @empty {
            <div class="empty-state">
              <ion-icon name="mail-outline"></ion-icon>
              <h3>Inbox Kosong</h3>
              <p>Belum ada pengumuman terbaru.</p>
            </div>
          }
        </ion-list>
      </div>
    </ion-content>
  `,
  styles: [
    `
      .inbox-wrap {
        padding: 12px;
        max-width: 820px;
        margin: 0 auto;
      }

      .post-meta {
        display: flex;
        align-items: center;
        gap: 8px;
        margin-bottom: 4px;
        font-size: 11px;

        ion-chip {
          height: 22px;
          font-size: 11px;
          margin: 0;
        }
      }

      h2 {
        font-weight: 700;
        font-size: 15px;
      }
    `,
  ],
})
export class InboxPage implements OnInit {
  readonly inbox = inject(InboxService);

  async ngOnInit(): Promise<void> {
    await this.inbox.loadPosts();
  }

  async doRefresh(event: CustomEvent): Promise<void> {
    await this.inbox.loadPosts();
    (event.target as HTMLIonRefresherElement).complete();
  }
}
