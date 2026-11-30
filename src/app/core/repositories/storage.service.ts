import { Injectable } from '@angular/core';
import { Preferences } from '@capacitor/preferences';

@Injectable({ providedIn: 'root' })
export class StorageService {
  async getJson<T>(key: string): Promise<T | null> {
    try {
      const { value } = await Preferences.get({ key });
      if (value !== null) {
        return JSON.parse(value) as T;
      }
    } catch {
      // Fallback for non-Capacitor test environments
    }

    if (typeof localStorage !== 'undefined') {
      const raw = localStorage.getItem(key);
      if (raw !== null) {
        return JSON.parse(raw) as T;
      }
    }
    return null;
  }

  async setJson<T>(key: string, value: T): Promise<void> {
    const serialized = JSON.stringify(value);
    try {
      await Preferences.set({ key, value: serialized });
    } catch {
      // Fallback handled below
    }
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(key, serialized);
    }
  }

  async remove(key: string): Promise<void> {
    try {
      await Preferences.remove({ key });
    } catch {
      // Fallback handled below
    }
    if (typeof localStorage !== 'undefined') {
      localStorage.removeItem(key);
    }
  }

  async clearKeys(keys: string[]): Promise<void> {
    for (const key of keys) {
      await this.remove(key);
    }
  }
}
