import { Injectable, computed, inject, signal } from '@angular/core';
import { InboxPost } from '../models/inbox.model';
import { STORE_REPOSITORY } from '../repositories/store.repository';

@Injectable({ providedIn: 'root' })
export class InboxService {
  private readonly repo = inject(STORE_REPOSITORY);

  readonly posts = signal<InboxPost[]>([]);
  readonly readIds = signal<number[]>([]);

  readonly unreadCount = computed(() => {
    const read = new Set(this.readIds());
    return this.posts().filter((p) => !read.has(p.id)).length;
  });

  async loadPosts(): Promise<void> {
    const [posts, readIds] = await Promise.all([
      this.repo.getInboxPosts(),
      this.repo.getReadInboxIds(),
    ]);
    this.posts.set(posts);
    this.readIds.set(readIds);
  }

  isUnread(postId: number): boolean {
    return !this.readIds().includes(postId);
  }

  async markAsRead(postId: number): Promise<void> {
    const updated = await this.repo.markInboxPostRead(postId);
    this.readIds.set(updated);
  }
}
