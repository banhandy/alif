import { Injectable } from '@angular/core';
import { Capacitor } from '@capacitor/core';
import { Share } from '@capacitor/share';

@Injectable({ providedIn: 'root' })
export class MediaService {
  async downloadOrShareImage(imageUrl: string, title: string): Promise<string> {
    if (Capacitor.isNativePlatform()) {
      await Share.share({
        title,
        text: `Foto produk ${title} dari Alif Galeri Hijab`,
        url: imageUrl,
        dialogTitle: 'Simpan atau Bagikan Foto Produk',
      });
      return 'Foto siap dibagikan/disimpan.';
    }

    const link = document.createElement('a');
    link.href = imageUrl;
    const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const ext = imageUrl.endsWith('.svg') ? 'svg' : 'jpg';
    link.download = `${slug}.${ext}`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    return 'Foto produk berhasil diunduh.';
  }
}
