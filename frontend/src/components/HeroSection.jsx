import React from 'react';
import { useStore } from '../context/StoreContext';
import { Button } from './ui/button';
import { ArrowRight, Shield, Zap, Award } from 'lucide-react';

const HeroSection = () => {
  const { navigate } = useStore();

  return (
    <section className="relative min-h-[90vh] flex items-center justify-center overflow-hidden">
      {/* Background Effects */}
      <div className="absolute inset-0 bg-zinc-950">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-cyan-500/20 rounded-full blur-[120px] animate-pulse" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-blue-600/20 rounded-full blur-[120px] animate-pulse delay-1000" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-gradient-to-r from-cyan-500/5 to-blue-500/5 rounded-full blur-3xl" />
      </div>

      {/* Grid Pattern */}
      <div className="absolute inset-0 bg-[linear-gradient(rgba(6,182,212,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(6,182,212,0.03)_1px,transparent_1px)] bg-[size:64px_64px]" />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center">
          {/* Tag */}
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-cyan-500/10 border border-cyan-500/20 rounded-full mb-8">
            <Zap className="w-4 h-4 text-cyan-400" />
            <span className="text-sm font-medium text-cyan-300">
              Premium Gaming Marketplace
            </span>
          </div>

          {/* Heading */}
          <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold text-white mb-6 leading-tight">
            Level Up Your
            <span className="block bg-gradient-to-r from-cyan-400 via-blue-400 to-cyan-400 bg-clip-text text-transparent">
              Gaming Experience
            </span>
          </h1>

          {/* Subtitle */}
          <p className="text-lg sm:text-xl text-zinc-400 max-w-2xl mx-auto mb-10">
            Discover premium gaming accounts, exclusive digital products, and
            top-tier peripherals. Your trusted destination for all things gaming.
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16">
            <Button
              onClick={() => navigate('products')}
              className="w-full sm:w-auto px-8 py-6 text-lg bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white border-0 rounded-xl group"
            >
              Browse Products
              <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </Button>
            <Button
              variant="outline"
              className="w-full sm:w-auto px-8 py-6 text-lg border-zinc-700 text-zinc-300 hover:bg-zinc-900 hover:border-zinc-600 hover:text-white rounded-xl"
            >
              Learn More
            </Button>
          </div>

          {/* Trust Badges */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 max-w-3xl mx-auto">
            <div className="flex items-center justify-center gap-3 p-4 bg-zinc-900/50 border border-zinc-800/50 rounded-xl">
              <Shield className="w-6 h-6 text-cyan-400" />
              <span className="text-sm font-medium text-zinc-300">Secure Payments</span>
            </div>
            <div className="flex items-center justify-center gap-3 p-4 bg-zinc-900/50 border border-zinc-800/50 rounded-xl">
              <Zap className="w-6 h-6 text-cyan-400" />
              <span className="text-sm font-medium text-zinc-300">Instant Delivery</span>
            </div>
            <div className="flex items-center justify-center gap-3 p-4 bg-zinc-900/50 border border-zinc-800/50 rounded-xl">
              <Award className="w-6 h-6 text-cyan-400" />
              <span className="text-sm font-medium text-zinc-300">Premium Quality</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;