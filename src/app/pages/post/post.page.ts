import { CommonModule } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { IonChip, IonContent } from '@ionic/angular';
import { InboxPost } from '../../core/models/inbox.model';
import { STORE_REPOSITORY } from '../../core/repositories/store.repository';
import { InboxService } from '../../core/services/inbox.service';
import { AppHeaderComponent } from '../../shared/components/app-header/app-header.component';

@Component({
  selector: 'app-post',
  standalone: true,
  imports: [CommonModule, AppHeaderComponent, IonContent, IonChip],
  template: `
    <app-header [title]="post()?.title || 'Pengumuman'" [showBack]="true" defaultHref="/inbox"></app-header>

    <ion-content class="ion-padding">
      @if (post(); as item) {
        <article class="post-card alif-card">
          <div class="post-head">
            <ion-chip color="primary" outline="true">{{ item.tag }}</ion-chip>
            <span class="muted-text">{{ item.publishedAt }}</span>
          </div>
          <h1>{{ item.title }}</h1>
          <div class="post-body" [innerHTML]="item.contentHtml"></div>
        </article>
      }
    </ion-content>
  `,
  styles: [
    `
      .post-card {
        max-width: 760px;
        margin: 0 auto;
        padding: 18px;

        h1 {
          margin: 10px 0 14px;
          font-size: 20px;
          font-weight: 700;
          line-height: 1.3;
        }
      }

      .post-head {
        display: flex;
        align-items: center;
        gap: 10px;
        font-size: 12px;

        ion-chip {
          height: 24px;
          margin: 0;
        }
      }

      .post-body {
        font-size: 14px;
        line-height: 1.65;
      }
    `,
  ],
})
export class PostPage implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly repo = inject(STORE_REPOSITORY);
  private readonly inbox = inject(InboxService);

  readonly post = signal<InboxPost | null>(null);

  async ngOnInit(): Promise<void> {
    this.route.paramMap.subscribe(async (params) => {
      const id = Number(params.get('postId'));
      if (!Number.isFinite(id)) {
        return;
      }
      const found = await this.repo.getInboxPostById(id);
      this.post.set(found);
      if (found) {
        await this.inbox.markAsRead(found.id);
      }
    });
  }
}
