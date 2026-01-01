import React, { useState } from 'react';
import { StoreProvider, useStore } from './context/StoreContext';
import Header from './components/Header';
import HeroSection from './components/HeroSection';
import ProductList from './components/ProductList';
import ProductView from './components/ProductView';
import Cart from './components/Cart';
import Wishlist from './components/Wishlist';
import AuthModal from './components/AuthModal';
import Testimonials from './components/Testimonials';
import Footer from './components/Footer';
import './App.css';

const AppContent = () => {
  const { currentView } = useStore();
  const [authModalOpen, setAuthModalOpen] = useState(false);

  const renderView = () => {
    switch (currentView) {
      case 'home':
        return (
          <>
            <HeroSection />
            <ProductList />
            <Testimonials />
          </>
        );
      case 'products':
        return <ProductList />;
      case 'product':
        return <ProductView />;
      case 'cart':
        return <Cart />;
      case 'wishlist':
        return <Wishlist />;
      default:
        return (
          <>
            <HeroSection />
            <ProductList />
            <Testimonials />
          </>
        );
    }
  };

  return (
    <div className="min-h-screen bg-zinc-950 flex flex-col">
      <Header onAuthClick={() => setAuthModalOpen(true)} />
      <main className="flex-1 pt-16 lg:pt-20">
        {renderView()}
      </main>
      <Footer />
      <AuthModal isOpen={authModalOpen} onClose={() => setAuthModalOpen(false)} />
    </div>
  );
};

function App() {
  return (
    <StoreProvider>
      <AppContent />
    </StoreProvider>
  );
}

export default App;