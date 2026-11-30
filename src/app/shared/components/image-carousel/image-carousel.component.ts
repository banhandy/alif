import { CommonModule } from '@angular/common';
import {
  Component,
  ElementRef,
  Input,
  OnDestroy,
  OnInit,
  ViewChild,
  signal,
} from '@angular/core';

export interface CarouselSlide {
  src: string;
  alt?: string;
  caption?: string;
}

@Component({
  selector: 'app-image-carousel',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="carousel-wrapper" [style.height]="height">
      <div
        #track
        class="carousel-track"
        (scroll)="onScroll()"
        (pointerdown)="pauseAutoPlay()"
      >
        @for (slide of slides; track $index) {
          <div class="carousel-slide">
            <img [src]="slide.src" [alt]="slide.alt || 'Slide ' + ($index + 1)" />
            @if (slide.caption) {
              <div class="slide-caption">{{ slide.caption }}</div>
            }
          </div>
        }
      </div>

      @if (slides.length > 1) {
        <div class="carousel-dots">
          @for (slide of slides; track $index) {
            <button
              type="button"
              class="dot"
              [class.active]="activeIndex() === $index"
              [attr.aria-label]="'Slide ' + ($index + 1)"
              (click)="goTo($index)"
            ></button>
          }
        </div>
      }
    </div>
  `,
  styles: [
    `
      .carousel-wrapper {
        position: relative;
        width: 100%;
        overflow: hidden;
        border-radius: var(--alif-radius, 14px);
        background: var(--alif-surface-soft);
      }

      .carousel-track {
        display: flex;
        width: 100%;
        height: 100%;
        overflow-x: auto;
        scroll-snap-type: x mandatory;
        scroll-behavior: smooth;
        scrollbar-width: none;

        &::-webkit-scrollbar {
          display: none;
        }
      }

      .carousel-slide {
        position: relative;
        flex: 0 0 100%;
        width: 100%;
        height: 100%;
        scroll-snap-align: center;

        img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          display: block;
        }
      }

      .slide-caption {
        position: absolute;
        left: 12px;
        right: 12px;
        bottom: 28px;
        padding: 8px 12px;
        border-radius: 10px;
        background: rgba(24, 14, 19, 0.62);
        color: #ffffff;
        font-size: 13px;
        font-weight: 600;
        backdrop-filter: blur(4px);
      }

      .carousel-dots {
        position: absolute;
        left: 0;
        right: 0;
        bottom: 8px;
        display: flex;
        justify-content: center;
        gap: 6px;
        pointer-events: none;
      }

      .dot {
        pointer-events: auto;
        width: 8px;
        height: 8px;
        padding: 0;
        border: none;
        border-radius: 999px;
        background: rgba(255, 255, 255, 0.55);
        cursor: pointer;
        transition: width 0.2s ease, background-color 0.2s ease;

        &.active {
          width: 22px;
          background: var(--ion-color-primary);
        }
      }
    `,
  ],
})
export class ImageCarouselComponent implements OnInit, OnDestroy {
  @Input() slides: CarouselSlide[] = [];
  @Input() height = '220px';
  @Input() autoPlay = true;
  @Input() intervalMs = 3500;

  @ViewChild('track') trackRef?: ElementRef<HTMLDivElement>;

  readonly activeIndex = signal(0);
  private timerId: ReturnType<typeof setInterval> | null = null;

  ngOnInit(): void {
    if (this.autoPlay && this.slides.length > 1) {
      this.timerId = setInterval(() => {
        const next = (this.activeIndex() + 1) % this.slides.length;
        this.goTo(next);
      }, this.intervalMs);
    }
  }

  ngOnDestroy(): void {
    this.pauseAutoPlay();
  }

  pauseAutoPlay(): void {
    if (this.timerId) {
      clearInterval(this.timerId);
      this.timerId = null;
    }
  }

  onScroll(): void {
    const el = this.trackRef?.nativeElement;
    if (!el || el.clientWidth === 0) {
      return;
    }
    const idx = Math.round(el.scrollLeft / el.clientWidth);
    if (idx !== this.activeIndex()) {
      this.activeIndex.set(idx);
    }
  }

  goTo(index: number): void {
    const el = this.trackRef?.nativeElement;
    if (!el) {
      return;
    }
    this.activeIndex.set(index);
    el.scrollTo({ left: index * el.clientWidth, behavior: 'smooth' });
  }
}
