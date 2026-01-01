import React from 'react';
import { useStore } from '../context/StoreContext';
import { Heart, ShoppingCart, Star, Check } from 'lucide-react';
import { Button } from './ui/button';
import { Badge } from './ui/badge';

const ProductCard = ({ product }) => {
  const {
    addToCart,
    addToWishlist,
    removeFromWishlist,
    isInWishlist,
    isInCart,
    navigate,
  } = useStore();

  const inWishlist = isInWishlist(product.id);
  const inCart = isInCart(product.id);
  const discount = Math.round(
    ((product.originalPrice - product.price) / product.originalPrice) * 100
  );

  const handleWishlistClick = (e) => {
    e.stopPropagation();
    if (inWishlist) {
      removeFromWishlist(product.id);
    } else {
      addToWishlist(product);
    }
  };

  const handleCartClick = (e) => {
    e.stopPropagation();
    if (!inCart) {
      addToCart(product);
    }
  };

  const getBadgeStyle = (badge) => {
    const styles = {
      'Best Seller': 'bg-gradient-to-r from-amber-500 to-orange-500',
      'Hot': 'bg-gradient-to-r from-rose-500 to-pink-500',
      'Popular': 'bg-gradient-to-r from-violet-500 to-purple-500',
      'Premium': 'bg-gradient-to-r from-cyan-500 to-blue-500',
      'New': 'bg-gradient-to-r from-emerald-500 to-teal-500',
      'Deal': 'bg-gradient-to-r from-cyan-400 to-cyan-600',
      'Value': 'bg-gradient-to-r from-blue-500 to-indigo-500',
    };
    return styles[badge] || 'bg-zinc-700';
  };

  return (
    <div
      onClick={() => navigate('product', product)}
      className="group relative bg-zinc-900/50 backdrop-blur-sm border border-zinc-800/50 rounded-2xl overflow-hidden cursor-pointer hover:border-cyan-500/30 transition-all duration-500 hover:shadow-lg hover:shadow-cyan-500/10"
    >
      {/* Image Container */}
      <div className="relative aspect-[4/3] overflow-hidden">
        <img
          src={product.images[0]}
          alt={product.name}
          className="w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-700"
        />
        {/* Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-transparent to-transparent opacity-60" />

        {/* Badge */}
        {product.badge && (
          <Badge
            className={`absolute top-3 left-3 ${getBadgeStyle(product.badge)} text-white text-xs font-semibold px-3 py-1 border-0`}
          >
            {product.badge}
          </Badge>
        )}

        {/* Discount */}
        {discount > 0 && (
          <Badge className="absolute top-3 right-3 bg-rose-500/90 text-white text-xs font-bold px-2 py-1 border-0">
            -{discount}%
          </Badge>
        )}

        {/* Wishlist Button */}
        <button
          onClick={handleWishlistClick}
          className={`absolute bottom-3 right-3 w-10 h-10 rounded-full flex items-center justify-center transition-all duration-300 ${
            inWishlist
              ? 'bg-rose-500 text-white'
              : 'bg-zinc-900/80 text-zinc-400 hover:bg-zinc-800 hover:text-rose-400'
          }`}
        >
          <Heart className={`w-5 h-5 ${inWishlist ? 'fill-current' : ''}`} />
        </button>
      </div>

      {/* Content */}
      <div className="p-4 sm:p-5">
        <p className="text-xs text-cyan-400 font-medium mb-1 tracking-wide uppercase">
          {product.category}
        </p>
        <h3 className="text-lg font-semibold text-white mb-2 line-clamp-1 group-hover:text-cyan-300 transition-colors duration-300">
          {product.name}
        </h3>

        {/* Rating */}
        <div className="flex items-center gap-2 mb-3">
          <div className="flex items-center gap-1">
            <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
            <span className="text-sm font-medium text-white">{product.rating}</span>
          </div>
          <span className="text-zinc-600">|</span>
          <span className="text-sm text-zinc-500">{product.reviews} reviews</span>
        </div>

        {/* Price and Action */}
        <div className="flex items-end justify-between gap-3">
          <div>
            <span className="text-2xl font-bold text-white">${product.price}</span>
            {product.originalPrice > product.price && (
              <span className="ml-2 text-sm text-zinc-500 line-through">
                ${product.originalPrice}
              </span>
            )}
          </div>
          <Button
            onClick={handleCartClick}
            disabled={inCart}
            className={`flex items-center gap-2 rounded-lg ${
              inCart
                ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 hover:bg-emerald-500/20'
                : 'bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white border-0'
            }`}
          >
            {inCart ? (
              <>
                <Check className="w-4 h-4" />
                <span className="hidden sm:inline">Added</span>
              </>
            ) : (
              <>
                <ShoppingCart className="w-4 h-4" />
                <span className="hidden sm:inline">Add</span>
              </>
            )}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;