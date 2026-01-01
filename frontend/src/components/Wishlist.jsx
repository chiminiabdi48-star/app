import React from 'react';
import { useStore } from '../context/StoreContext';
import { Button } from './ui/button';
import { ArrowLeft, Heart, ShoppingCart, Trash2, Check } from 'lucide-react';

const Wishlist = () => {
  const {
    wishlist,
    removeFromWishlist,
    addToCart,
    isInCart,
    goBack,
    navigate,
  } = useStore();

  if (wishlist.length === 0) {
    return (
      <section className="py-8 sm:py-12">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <button
            onClick={goBack}
            className="inline-flex items-center gap-2 text-zinc-400 hover:text-cyan-400 transition-colors mb-8 group"
          >
            <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
            <span>Back</span>
          </button>

          <div className="text-center py-20">
            <div className="w-24 h-24 bg-zinc-900 rounded-full flex items-center justify-center mx-auto mb-6">
              <Heart className="w-12 h-12 text-zinc-700" />
            </div>
            <h2 className="text-2xl font-bold text-white mb-2">
              Your wishlist is empty
            </h2>
            <p className="text-zinc-500 mb-8">
              Save items you love to your wishlist.
            </p>
            <Button
              onClick={() => navigate('products')}
              className="bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white border-0 rounded-xl px-8 py-6"
            >
              Browse Products
            </Button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="py-8 sm:py-12">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <button
          onClick={goBack}
          className="inline-flex items-center gap-2 text-zinc-400 hover:text-cyan-400 transition-colors mb-8 group"
        >
          <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
          <span>Back</span>
        </button>

        <h1 className="text-3xl font-bold text-white mb-8">
          My Wishlist ({wishlist.length} items)
        </h1>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {wishlist.map((item) => {
            const inCart = isInCart(item.id);

            return (
              <div
                key={item.id}
                className="bg-zinc-900/50 border border-zinc-800/50 rounded-xl overflow-hidden group"
              >
                {/* Image */}
                <div
                  onClick={() => navigate('product', item)}
                  className="relative aspect-[4/3] cursor-pointer overflow-hidden"
                >
                  <img
                    src={item.images[0]}
                    alt={item.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-transparent to-transparent opacity-60" />

                  {/* Remove Button */}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      removeFromWishlist(item.id);
                    }}
                    className="absolute top-3 right-3 w-10 h-10 bg-zinc-900/80 backdrop-blur-sm rounded-full flex items-center justify-center text-zinc-400 hover:text-rose-400 hover:bg-zinc-800 transition-colors"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>

                {/* Content */}
                <div className="p-4">
                  <p className="text-xs text-cyan-400 font-medium mb-1">
                    {item.category}
                  </p>
                  <h3
                    onClick={() => navigate('product', item)}
                    className="text-lg font-semibold text-white mb-2 cursor-pointer hover:text-cyan-300 transition-colors truncate"
                  >
                    {item.name}
                  </h3>

                  <div className="flex items-center justify-between mt-4">
                    <span className="text-xl font-bold text-white">
                      ${item.price}
                    </span>
                    <Button
                      onClick={() => !inCart && addToCart(item)}
                      disabled={inCart}
                      className={`rounded-lg ${
                        inCart
                          ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 hover:bg-emerald-500/20'
                          : 'bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white border-0'
                      }`}
                    >
                      {inCart ? (
                        <>
                          <Check className="w-4 h-4 mr-1" />
                          Added
                        </>
                      ) : (
                        <>
                          <ShoppingCart className="w-4 h-4 mr-1" />
                          Add
                        </>
                      )}
                    </Button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default Wishlist;