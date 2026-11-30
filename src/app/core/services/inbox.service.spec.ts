import { Injector, runInInjectionContext } from '@angular/core';
import { beforeEach, describe, expect, it } from 'vitest';
import { LocalMockStoreRepository } from '../repositories/local-mock-store.repository';
import { StorageService } from '../repositories/storage.service';
import { STORE_REPOSITORY } from '../repositories/store.repository';
import { InboxService } from './inbox.service';

describe('InboxService', () => {
  let repo: LocalMockStoreRepository;
  let inbox: InboxService;

  beforeEach(async () => {
    localStorage.clear();
    const injector = Injector.create({
      providers: [
        { provide: StorageService, useClass: StorageService },
        { provide: LocalMockStoreRepository, useClass: LocalMockStoreRepository },
        { provide: STORE_REPOSITORY, useExisting: LocalMockStoreRepository },
        { provide: InboxService, useClass: InboxService },
      ],
    });
    repo = injector.get(LocalMockStoreRepository);
    inbox = runInInjectionContext(injector, () => injector.get(InboxService));
    await repo.resetAllData();
  });

  it('tracks unread posts and decrements unreadCount when marked as read', async () => {
    await inbox.loadPosts();
    const initialCount = inbox.unreadCount();
    expect(initialCount).toBe(inbox.posts().length);

    const firstId = inbox.posts()[0].id;
    expect(inbox.isUnread(firstId)).toBe(true);

    await inbox.markAsRead(firstId);
    expect(inbox.isUnread(firstId)).toBe(false);
    expect(inbox.unreadCount()).toBe(initialCount - 1);
  });
});
