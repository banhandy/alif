import { Injector, runInInjectionContext } from '@angular/core';
import { beforeEach, describe, expect, it } from 'vitest';
import { SEED_CUSTOMERS } from '../data/seed-data';
import { LocalMockStoreRepository } from './local-mock-store.repository';
import { StorageService } from './storage.service';

describe('LocalMockStoreRepository', () => {
  let repo: LocalMockStoreRepository;

  beforeEach(async () => {
    localStorage.clear();
    const injector = Injector.create({
      providers: [
        { provide: StorageService, useClass: StorageService },
        { provide: LocalMockStoreRepository, useClass: LocalMockStoreRepository },
      ],
    });
    repo = runInInjectionContext(injector, () => injector.get(LocalMockStoreRepository));
    await repo.resetAllData();
  });

  it('computes keepQty and availableQty from seeded pending orders', async () => {
    const pashmina = await repo.getProductById(101);
    expect(pashmina).not.toBeNull();
    // Seed order 5001 keeps 2 pcs of variation 1011 (Dusty Pink, stock 15)
    const dustyPink = pashmina!.variations.find((v) => v.id === 1011)!;
    expect(dustyPink.keepQty).toBe(2);
    expect(dustyPink.availableQty).toBe(13);
    expect(pashmina!.keepQty).toBe(2);
    expect(pashmina!.availableQty).toBe(43);

    const ciput = await repo.getProductById(115);
    expect(ciput!.keepQty).toBe(1);
    expect(ciput!.availableQty).toBe(44);
  });

  it('creates Keep order as pending and Bank Transfer as on-hold, and releases stock on cancel', async () => {
    const keepOrder = await repo.createOrder({
      customerId: 10,
      customerEmail: 'demo@alifgalerihijab.com',
      paymentMethodId: 'other_payment',
      paymentMethodTitle: 'Keep',
      billing: SEED_CUSTOMERS[0].billingAddress,
      shipping: SEED_CUSTOMERS[0].shippingAddress,
      note: 'Test Keep',
      lineItems: [
        {
          productId: 115,
          name: 'Inner Ciput Ninja Rayon Premium',
          quantity: 3,
          unitPrice: 25000,
          subtotal: 75000,
          total: 75000,
          weight: 240,
        },
      ],
      subtotal: 75000,
      totalDiscount: 0,
      totalShipping: 0,
      total: 75000,
      totalWeight: 240,
    });

    expect(keepOrder.status).toBe('pending');
    expect(keepOrder.paid).toBe(false);

    const afterKeep = await repo.getProductById(115);
    expect(afterKeep!.keepQty).toBe(4); // 1 seeded + 3 new
    expect(afterKeep!.availableQty).toBe(41);

    await repo.updateOrderStatus(keepOrder.id, 'cancelled');
    const afterCancel = await repo.getProductById(115);
    expect(afterCancel!.keepQty).toBe(1);
    expect(afterCancel!.availableQty).toBe(44);

    const bankOrder = await repo.createOrder({
      customerId: 10,
      customerEmail: 'demo@alifgalerihijab.com',
      paymentMethodId: 'bacs',
      paymentMethodTitle: 'Bank Transfer',
      billing: SEED_CUSTOMERS[0].billingAddress,
      shipping: SEED_CUSTOMERS[0].shippingAddress,
      note: 'Transfer BCA',
      lineItems: [
        {
          productId: 116,
          name: 'Bros Mutiara & Pin Hijab Set (3 Pcs)',
          quantity: 2,
          unitPrice: 32000,
          subtotal: 64000,
          total: 64000,
          weight: 120,
        },
      ],
      subtotal: 64000,
      totalDiscount: 0,
      totalShipping: 0,
      total: 64000,
      totalWeight: 120,
    });

    expect(bankOrder.status).toBe('on-hold');
    expect(bankOrder.paid).toBe(true);
  });

  it('logs in demo user and blocks duplicate email on registration', async () => {
    const session = await repo.login({
      usernameOrEmail: 'demo@alifgalerihijab.com',
      password: 'demo123',
    });
    expect(session.userId).toBe(10);

    await expect(
      repo.register({
        firstName: 'Duplicate',
        lastName: 'User',
        email: 'demo@alifgalerihijab.com',
        password: 'password123',
        billingAddress: SEED_CUSTOMERS[0].billingAddress,
        shippingAddress: SEED_CUSTOMERS[0].shippingAddress,
      }),
    ).rejects.toThrow();
  });
});
