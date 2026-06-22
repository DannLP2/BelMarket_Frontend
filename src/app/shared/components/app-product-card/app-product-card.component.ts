import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Product } from '../../../models/product.model';
import { ImgFallbackDirective } from '../../directives/img-fallback.directive';
import { AppRatingComponent } from '../app-rating/app-rating.component';
import { AppCurrencyPipe } from '../../pipes/app-currency.pipe';
import { UtilsService } from '../../../core/services/utils.service';
import { FavoriteService } from '../../../core/services/favorite.service';
import { ComparisonService } from '../../../core/services/comparison.service';
import { ToastService } from '../../../core/services/toast.service';
import { AppPriceComponent } from '../app-price/app-price.component';
import { signal, inject } from '@angular/core';

@Component({
  selector: 'app-product-card',
  standalone: true,
  imports: [CommonModule, RouterLink, ImgFallbackDirective, AppRatingComponent, AppCurrencyPipe, AppPriceComponent],
  templateUrl: './app-product-card.component.html'
})
export class AppProductCardComponent {
  @Input({ required: true }) product!: Product;
  @Input() variant: 'full' | 'mini' = 'full';
  
  // Input for current quantity in cart (optional)
  @Input() cartQuantity: number = 0;
  
  // High priority for LCP images
  @Input() priority: boolean = false;
  
  @Output() onUpdateQuantity = new EventEmitter<{ productId: number, delta: number }>();
  @Output() onAddToCart = new EventEmitter<Product>();
  @Output() onViewImage = new EventEmitter<string>();

  private utilsService = inject(UtilsService);
  public favoriteService = inject(FavoriteService);
  comparisonService = inject(ComparisonService);
  toastService = inject(ToastService);

  imageLoaded = signal(false);

  isNew(createdAt: string | Date | undefined): boolean {
    if (!createdAt) return false;
    const createdDate = new Date(createdAt);
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - createdDate.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays <= 7;
  }

  resolveUrl(url: string | undefined | null): string {
    return this.utilsService.resolveImageUrl(url);
  }

  resolveThumbnail(url: string | undefined | null): string {
    // Para el catálogo, 500px es una buena resolución equilibrada
    return this.utilsService.resolveThumbnailUrl(url, 500, 500);
  }

  handleUpdateQuantity(delta: number) {
    if (this.product.id) {
      this.onUpdateQuantity.emit({ productId: this.product.id, delta });
    }
  }

  handleAddToCart() {
    this.onAddToCart.emit(this.product);
  }

  handleViewImage(event: Event) {
    event.stopPropagation();
    if (this.product.imageUrl) {
      this.onViewImage.emit(this.product.imageUrl);
    }
  }

  toggleFavorite(event: Event) {
    event.stopPropagation();
    this.favoriteService.toggleFavorite(this.product);
  }
}
