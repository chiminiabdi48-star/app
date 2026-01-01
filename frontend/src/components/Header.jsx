import React, { useState } from 'react';
import { useStore } from '../context/StoreContext';
import { ShoppingCart, Heart, Search, User, Menu, X, Gamepad2 } from 'lucide-react';
import { Button } from './ui/button';
import { Input } from './ui/input';

const Header = ({ onAuthClick }) => {
  const {
    cartCount,
    wishlistCount,
    user,
    logout,
    navigate,
    searchQuery,
    setSearchQuery,
  } = useStore();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate('products');
    }
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-zinc-950/80 backdrop-blur-xl border-b border-zinc-800/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 lg:h-20">
          {/* Logo */}
          <div
            className="flex items-center gap-2 cursor-pointer group"
            onClick={() => navigate('home')}
          >
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center transform group-hover:scale-105 transition-transform duration-300">
              <Gamepad2 className="w-6 h-6 text-white" />
            </div>
            <span className="text-xl font-bold text-white tracking-tight">
              NEXUS<span className="text-cyan-400">STORE</span>
            </span>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-8">
            <button
              onClick={() => navigate('home')}
              className="text-zinc-400 hover:text-cyan-400 transition-colors duration-200 text-sm font-medium"
            >
              Home
            </button>
            <button
              onClick={() => navigate('products')}
              className="text-zinc-400 hover:text-cyan-400 transition-colors duration-200 text-sm font-medium"
            >
              Products
            </button>
          </nav>

          {/* Search Bar */}
          <form onSubmit={handleSearch} className="hidden md:flex flex-1 max-w-md mx-8">
            <div className="relative w-full">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
              <Input
                type="text"
                placeholder="Search products..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-zinc-900/50 border-zinc-800 text-white placeholder:text-zinc-500 focus:border-cyan-500/50 focus:ring-cyan-500/20 rounded-lg"
              />
            </div>
          </form>

          {/* Right Actions */}
          <div className="flex items-center gap-2 sm:gap-4">
            {/* Wishlist */}
            <button
              onClick={() => navigate('wishlist')}
              className="relative p-2 text-zinc-400 hover:text-cyan-400 transition-colors duration-200"
            >
              <Heart className="w-5 h-5" />
              {wishlistCount > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 bg-gradient-to-r from-pink-500 to-rose-500 rounded-full text-[10px] font-bold text-white flex items-center justify-center">
                  {wishlistCount}
                </span>
              )}
            </button>

            {/* Cart */}
            <button
              onClick={() => navigate('cart')}
              className="relative p-2 text-zinc-400 hover:text-cyan-400 transition-colors duration-200"
            >
              <ShoppingCart className="w-5 h-5" />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 bg-gradient-to-r from-cyan-500 to-blue-500 rounded-full text-[10px] font-bold text-white flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </button>

            {/* User */}
            {user ? (
              <div className="hidden sm:flex items-center gap-3">
                <div className="text-right">
                  <p className="text-sm font-medium text-white">{user.name}</p>
                  <button
                    onClick={logout}
                    className="text-xs text-zinc-500 hover:text-cyan-400 transition-colors"
                  >
                    Sign out
                  </button>
                </div>
                <div className="w-9 h-9 rounded-full bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center">
                  <User className="w-4 h-4 text-white" />
                </div>
              </div>
            ) : (
              <Button
                onClick={onAuthClick}
                className="hidden sm:flex bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white border-0 rounded-lg px-4"
              >
                Sign In
              </Button>
            )}

            {/* Mobile Menu Toggle */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 text-zinc-400 hover:text-white transition-colors"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="lg:hidden py-4 border-t border-zinc-800/50">
            <form onSubmit={handleSearch} className="mb-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                <Input
                  type="text"
                  placeholder="Search products..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 bg-zinc-900/50 border-zinc-800 text-white placeholder:text-zinc-500 rounded-lg"
                />
              </div>
            </form>
            <nav className="flex flex-col gap-2">
              <button
                onClick={() => { navigate('home'); setMobileMenuOpen(false); }}
                className="text-left px-4 py-2 text-zinc-300 hover:text-cyan-400 hover:bg-zinc-900/50 rounded-lg transition-colors"
              >
                Home
              </button>
              <button
                onClick={() => { navigate('products'); setMobileMenuOpen(false); }}
                className="text-left px-4 py-2 text-zinc-300 hover:text-cyan-400 hover:bg-zinc-900/50 rounded-lg transition-colors"
              >
                Products
              </button>
              {!user && (
                <Button
                  onClick={() => { onAuthClick(); setMobileMenuOpen(false); }}
                  className="mt-2 bg-gradient-to-r from-cyan-500 to-blue-600 text-white border-0"
                >
                  Sign In
                </Button>
              )}
            </nav>
          </div>
        )}
      </div>
    </header>
  );
};

export default Header;