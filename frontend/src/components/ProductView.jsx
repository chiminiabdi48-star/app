import React, { useState } from 'react';
import { useStore } from '../context/StoreContext';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import {
  ArrowLeft,
  Heart,
  ShoppingCart,
  Star,
  Check,
  Shield,
  Truck,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';

const ProductView = () => {
  const {
    selectedProduct: product,
    addToCart,
    addToWishlist,
    removeFromWishlist,
    isInWishlist,
    isInCart,
    goBack,
  } = useStore();

  const [currentImage, setCurrentImage] = useState(0);
  const [quantity, setQuantity] = useState(1);

  if (!product) return null;

  const inWishlist = isInWishlist(product.id);
  const inCart = isInCart(product.id);
  const discount = Math.round(
    ((product.originalPrice - product.price) / product.originalPrice) * 100
  );

  const handleWishlistClick = () => {
    if (inWishlist) {
      removeFromWishlist(product.id);
    } else {
      addToWishlist(product);
    }
  };

  const nextImage = () => {
    setCurrentImage((prev) => (prev + 1) % product.images.length);
  };

  const prevImage = () => {
    setCurrentImage(
      (prev) => (prev - 1 + product.images.length) % product.images.length
    );
  };

  return (
    <section className="py-8 sm:py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Back Button */}
        <button
          onClick={goBack}
          className="inline-flex items-center gap-2 text-zinc-400 hover:text-cyan-400 transition-colors mb-8 group"
        >
          <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
          <span>Back to Products</span>
        </button>

        <div className="grid lg:grid-cols-2 gap-8 lg:gap-12">
          {/* Image Gallery */}
          <div className="space-y-4">
            {/* Main Image */}
            <div className="relative aspect-square bg-zinc-900 rounded-2xl overflow-hidden border border-zinc-800/50">
              <img
                src={product.images[currentImage]}
                alt={product.name}
                className="w-full h-full object-cover"
              />

              {/* Navigation Arrows */}
              {product.images.length > 1 && (
                <>
                  <button
                    onClick={prevImage}
                    className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 bg-zinc-900/80 backdrop-blur-sm rounded-full flex items-center justify-center text-white hover:bg-zinc-800 transition-colors"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    onClick={nextImage}
                    className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 bg-zinc-900/80 backdrop-blur-sm rounded-full flex items-center justify-center text-white hover:bg-zinc-800 transition-colors"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </>
              )}

              {/* Badge */}
              {product.badge && (
                <Badge className="absolute top-4 left-4 bg-gradient-to-r from-cyan-500 to-blue-600 text-white border-0">
                  {product.badge}
                </Badge>
              )}
            </div>

            {/* Thumbnails */}
            <div className="flex gap-3">
              {product.images.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setCurrentImage(idx)}
                  className={`relative w-20 h-20 rounded-lg overflow-hidden border-2 transition-all ${
                    currentImage === idx
                      ? 'border-cyan-500'
                      : 'border-zinc-800 hover:border-zinc-700'
                  }`}
                >
                  <img
                    src={img}
                    alt={`${product.name} ${idx + 1}`}
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          </div>

          {/* Product Info */}
          <div className="space-y-6">
            <div>
              <p className="text-cyan-400 font-medium mb-2 tracking-wide uppercase text-sm">
                {product.category}
              </p>
              <h1 className="text-3xl sm:text-4xl font-bold text-white mb-4">
                {product.name}
              </h1>

              {/* Rating */}
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-1">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className={`w-5 h-5 ${
                        i < Math.floor(product.rating)
                          ? 'text-amber-400 fill-amber-400'
                          : 'text-zinc-700'
                      }`}
                    />
                  ))}
                </div>
                <span className="text-white font-medium">{product.rating}</span>
                <span className="text-zinc-500">({product.reviews} reviews)</span>
              </div>
            </div>

            {/* Price */}
            <div className="flex items-baseline gap-4">
              <span className="text-4xl font-bold text-white">${product.price}</span>
              {product.originalPrice > product.price && (
                <>
                  <span className="text-xl text-zinc-500 line-through">
                    ${product.originalPrice}
                  </span>
                  <Badge className="bg-rose-500/20 text-rose-400 border-rose-500/30">
                    Save {discount}%
                  </Badge>
                </>
              )}
            </div>

            {/* Description */}
            <p className="text-zinc-400 leading-relaxed">{product.description}</p>

            {/* Features */}
            <div className="space-y-3">
              <h3 className="text-white font-semibold">Key Features</h3>
              <div className="grid grid-cols-2 gap-2">
                {product.features.map((feature, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-cyan-400" />
                    <span className="text-zinc-300 text-sm">{feature}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Quantity & Actions */}
            <div className="space-y-4 pt-4 border-t border-zinc-800">
              <div className="flex items-center gap-4">
                <span className="text-zinc-400">Quantity:</span>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="w-10 h-10 bg-zinc-900 border border-zinc-800 rounded-lg text-white hover:bg-zinc-800 transition-colors"
                  >
                    -
                  </button>
                  <span className="w-12 text-center text-white font-medium">
                    {quantity}
                  </span>
                  <button
                    onClick={() => setQuantity(quantity + 1)}
                    className="w-10 h-10 bg-zinc-900 border border-zinc-800 rounded-lg text-white hover:bg-zinc-800 transition-colors"
                  >
                    +
                  </button>
                </div>
              </div>

              <div className="flex gap-3">
                <Button
                  onClick={() => addToCart(product)}
                  disabled={inCart}
                  className={`flex-1 py-6 text-lg rounded-xl ${
                    inCart
                      ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 hover:bg-emerald-500/20'
                      : 'bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white border-0'
                  }`}
                >
                  {inCart ? (
                    <>
                      <Check className="w-5 h-5 mr-2" />
                      Added to Cart
                    </>
                  ) : (
                    <>
                      <ShoppingCart className="w-5 h-5 mr-2" />
                      Add to Cart
                    </>
                  )}
                </Button>
                <Button
                  onClick={handleWishlistClick}
                  variant="outline"
                  className={`px-6 py-6 rounded-xl ${
                    inWishlist
                      ? 'bg-rose-500/20 border-rose-500/30 text-rose-400 hover:bg-rose-500/30'
                      : 'border-zinc-800 text-zinc-400 hover:border-zinc-700 hover:text-rose-400 bg-transparent'
                  }`}
                >
                  <Heart className={`w-5 h-5 ${inWishlist ? 'fill-current' : ''}`} />
                </Button>
              </div>
            </div>

            {/* Trust Badges */}
            <div className="grid grid-cols-3 gap-4 pt-6 border-t border-zinc-800">
              <div className="text-center">
                <Shield className="w-6 h-6 text-cyan-400 mx-auto mb-2" />
                <p className="text-xs text-zinc-400">Secure Payment</p>
              </div>
              <div className="text-center">
                <Truck className="w-6 h-6 text-cyan-400 mx-auto mb-2" />
                <p className="text-xs text-zinc-400">Instant Delivery</p>
              </div>
              <div className="text-center">
                <RefreshCw className="w-6 h-6 text-cyan-400 mx-auto mb-2" />
                <p className="text-xs text-zinc-400">24/7 Support</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ProductView;