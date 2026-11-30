import { Injectable, computed, inject, signal } from '@angular/core';
import { AuthSession, LoginInput, RegisterInput } from '../models/user.model';
import { STORE_REPOSITORY } from '../repositories/store.repository';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly repo = inject(STORE_REPOSITORY);

  readonly session = signal<AuthSession | null>(null);
  readonly isLoggedIn = computed(() => this.session() !== null);
  readonly initialized = signal(false);

  async init(): Promise<void> {
    if (this.initialized()) {
      return;
    }
    const existing = await this.repo.getSession();
    this.session.set(existing);
    this.initialized.set(true);
  }

  async login(input: LoginInput): Promise<AuthSession> {
    const session = await this.repo.login(input);
    this.session.set(session);
    return session;
  }

  async loginAsDemo(): Promise<AuthSession> {
    return this.login({
      usernameOrEmail: 'demo@alifgalerihijab.com',
      password: 'demo123',
    });
  }

  async register(input: RegisterInput): Promise<AuthSession> {
    const session = await this.repo.register(input);
    this.session.set(session);
    return session;
  }

  async logout(): Promise<void> {
    await this.repo.logout();
    this.session.set(null);
  }
}
