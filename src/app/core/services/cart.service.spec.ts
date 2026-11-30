import { Injector, runInInjectionContext } from '@angular/core';
import { beforeEach, describe, expect, it } from 'vitest';
import { LocalMockStoreRepository } from '../repositories/local-mock-store.repository';
import { StorageService } from '../repositories/storage.service';
import { STORE_REPOSITORY } from '../repositories/store.repository';
import { SEED_CUSTOMERS } from '../data/seed-data';
import { CartService } from './cart.service';

describe('CartService', () => {
  let repo: LocalMockStoreRepository;
  let cart: CartService;

  beforeEach(async () => {
    localStorage.clear();
    const injector = Injector.create({
      providers: [
        { provide: StorageService, useClass: StorageService },
        { provide: LocalMockStoreRepository, useClass: LocalMockStoreRepository },
        { provide: STORE_REPOSITORY, useExisting: LocalMockStoreRepository },
        { provide: CartService, useClass: CartService },
      ],
    });
    repo = injector.get(LocalMockStoreRepository);
    cart = runInInjectionContext(injector, () => injector.get(CartService));
    await repo.resetAllData();
    await cart.init();
  });

  it('adds products, enforces available Sisa stock, and calculates weight & subtotal', async () => {
    const pashmina = (await repo.getProductById(101))!;
    const dustyPink = pashmina.variations.find((v) => v.id === 1011)!; // availableQty = 13

    const okRes = await cart.addProduct(pashmina, dustyPink, 3);
    expect(okRes.ok).toBe(true);
    expect(cart.totalQty()).toBe(3);
    expect(cart.subtotal()).toBe(144000);
    expect(cart.totalWeight()).toBe(450);

    const overRes = await cart.addProduct(pashmina, dustyPink, 11);
    expect(overRes.ok).toBe(false);
    expect(cart.totalQty()).toBe(3);
  });

  it('applies ALIF10, DISKON15K, PASHMINA20, and rejects EXPIRED50', async () => {
    const pashmina = (await repo.getProductById(101))!;
    const milo = pashmina.variations.find((v) => v.id === 1012)!;
    const ciput = (await repo.getProductById(115))!;

    await cart.addProduct(pashmina, milo, 2); // 96.000 (pashmina)
    await cart.addProduct(ciput, undefined, 2); // 50.000 (aksesoris)
    // subtotal = 146.000

    const alif10 = await cart.applyCoupon('ALIF10');
    expect(alif10.ok).toBe(true);
    expect(cart.discountAmount()).toBe(14600);
    expect(cart.totalPrice()).toBe(131400);

    const diskon15k = await cart.applyCoupon('DISKON15K');
    expect(diskon15k.ok).toBe(true);
    expect(cart.discountAmount()).toBe(15000);
    expect(cart.totalPrice()).toBe(131000);

    const pashmina20 = await cart.applyCoupon('PASHMINA20');
    expect(pashmina20.ok).toBe(true);
    // 20% of 96.000 only = 19.200
    expect(cart.discountAmount()).toBe(19200);

    const expired = await cart.applyCoupon('EXPIRED50');
    expect(expired.ok).toBe(false);
  });

  it('adjusts cart quantities when live keep reduces available stock', async () => {
    const gamis = (await repo.getProductById(113))!;
    const burgundy = gamis.variations.find((v) => v.id === 1131)!; // stock 6
    await cart.addProduct(gamis, burgundy, 4);

    // Another customer keeps 4 pcs of burgundy -> only 2 left
    await repo.createOrder({
      customerId: 99,
      customerEmail: 'other@example.com',
      paymentMethodId: 'other_payment',
      paymentMethodTitle: 'Keep',
      billing: SEED_CUSTOMERS[0].billingAddress,
      shipping: SEED_CUSTOMERS[0].shippingAddress,
      note: 'Keep',
      lineItems: [
        {
          productId: 113,
          variationId: 1131,
          name: gamis.title,
          variationName: 'Burgundy',
          quantity: 4,
          unitPrice: burgundy.price,
          subtotal: burgundy.price * 4,
          total: burgundy.price * 4,
          weight: burgundy.weight * 4,
        },
      ],
      subtotal: burgundy.price * 4,
      totalDiscount: 0,
      totalShipping: 0,
      total: burgundy.price * 4,
      totalWeight: burgundy.weight * 4,
    });

    const validation = await cart.validateCartAgainstLiveKeep();
    expect(validation.valid).toBe(false);
    expect(validation.adjustments[0].reason).toBe('reduced_stock');
    expect(validation.adjustments[0].newQty).toBe(2);
    expect(cart.totalQty()).toBe(2);
  });
});
