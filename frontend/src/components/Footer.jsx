import React from 'react';
import { Gamepad2, Mail, MapPin, Phone, Twitter, Instagram, Youtube, MessageCircle } from 'lucide-react';
import { Input } from './ui/input';
import { Button } from './ui/button';

const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-zinc-950 border-t border-zinc-800/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Main Footer */}
        <div className="py-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand */}
          <div className="lg:col-span-1">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center">
                <Gamepad2 className="w-6 h-6 text-white" />
              </div>
              <span className="text-xl font-bold text-white tracking-tight">
                NEXUS<span className="text-cyan-400">STORE</span>
              </span>
            </div>
            <p className="text-zinc-500 text-sm mb-6 leading-relaxed">
              Your premium destination for gaming accounts, digital products, and
              top-tier gaming peripherals.
            </p>
            <div className="flex gap-3">
              <a
                href="#"
                className="w-10 h-10 bg-zinc-900 rounded-lg flex items-center justify-center text-zinc-500 hover:text-cyan-400 hover:bg-zinc-800 transition-colors"
              >
                <Twitter className="w-5 h-5" />
              </a>
              <a
                href="#"
                className="w-10 h-10 bg-zinc-900 rounded-lg flex items-center justify-center text-zinc-500 hover:text-cyan-400 hover:bg-zinc-800 transition-colors"
              >
                <Instagram className="w-5 h-5" />
              </a>
              <a
                href="#"
                className="w-10 h-10 bg-zinc-900 rounded-lg flex items-center justify-center text-zinc-500 hover:text-cyan-400 hover:bg-zinc-800 transition-colors"
              >
                <Youtube className="w-5 h-5" />
              </a>
              <a
                href="#"
                className="w-10 h-10 bg-zinc-900 rounded-lg flex items-center justify-center text-zinc-500 hover:text-cyan-400 hover:bg-zinc-800 transition-colors"
              >
                <MessageCircle className="w-5 h-5" />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-white font-semibold mb-4">Quick Links</h3>
            <ul className="space-y-3">
              <li>
                <a href="#" className="text-zinc-500 hover:text-cyan-400 text-sm transition-colors">
                  Gaming Accounts
                </a>
              </li>
              <li>
                <a href="#" className="text-zinc-500 hover:text-cyan-400 text-sm transition-colors">
                  Hardware
                </a>
              </li>
              <li>
                <a href="#" className="text-zinc-500 hover:text-cyan-400 text-sm transition-colors">
                  Peripherals
                </a>
              </li>
              <li>
                <a href="#" className="text-zinc-500 hover:text-cyan-400 text-sm transition-colors">
                  Subscriptions
                </a>
              </li>
              <li>
                <a href="#" className="text-zinc-500 hover:text-cyan-400 text-sm transition-colors">
                  Gift Cards
                </a>
              </li>
            </ul>
          </div>

          {/* Support */}
          <div>
            <h3 className="text-white font-semibold mb-4">Support</h3>
            <ul className="space-y-3">
              <li>
                <a href="#" className="text-zinc-500 hover:text-cyan-400 text-sm transition-colors">
                  Help Center
                </a>
              </li>
              <li>
                <a href="#" className="text-zinc-500 hover:text-cyan-400 text-sm transition-colors">
                  Contact Us
                </a>
              </li>
              <li>
                <a href="#" className="text-zinc-500 hover:text-cyan-400 text-sm transition-colors">
                  Refund Policy
                </a>
              </li>
              <li>
                <a href="#" className="text-zinc-500 hover:text-cyan-400 text-sm transition-colors">
                  Terms of Service
                </a>
              </li>
              <li>
                <a href="#" className="text-zinc-500 hover:text-cyan-400 text-sm transition-colors">
                  Privacy Policy
                </a>
              </li>
            </ul>
          </div>

          {/* Newsletter */}
          <div>
            <h3 className="text-white font-semibold mb-4">Newsletter</h3>
            <p className="text-zinc-500 text-sm mb-4">
              Subscribe to get special offers and updates.
            </p>
            <div className="flex gap-2">
              <Input
                type="email"
                placeholder="Enter your email"
                className="bg-zinc-900/50 border-zinc-800 text-white placeholder:text-zinc-600 focus:border-cyan-500/50 focus:ring-cyan-500/20"
              />
              <Button className="bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white border-0 px-4">
                <Mail className="w-4 h-4" />
              </Button>
            </div>

            {/* Contact Info */}
            <div className="mt-6 space-y-2">
              <div className="flex items-center gap-2 text-zinc-500 text-sm">
                <Mail className="w-4 h-4" />
                <span>support@nexusstore.com</span>
              </div>
              <div className="flex items-center gap-2 text-zinc-500 text-sm">
                <Phone className="w-4 h-4" />
                <span>+1 (555) 123-4567</span>
              </div>
              <div className="flex items-center gap-2 text-zinc-500 text-sm">
                <MapPin className="w-4 h-4" />
                <span>San Francisco, CA</span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="py-6 border-t border-zinc-800/50 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-zinc-600 text-sm">
            {currentYear} NexusStore. All rights reserved.
          </p>
          <div className="flex items-center gap-6">
            <img
              src="https://img.icons8.com/color/48/visa.png"
              alt="Visa"
              className="h-6 opacity-50 hover:opacity-100 transition-opacity"
            />
            <img
              src="https://img.icons8.com/color/48/mastercard.png"
              alt="Mastercard"
              className="h-6 opacity-50 hover:opacity-100 transition-opacity"
            />
            <img
              src="https://img.icons8.com/color/48/paypal.png"
              alt="PayPal"
              className="h-6 opacity-50 hover:opacity-100 transition-opacity"
            />
            <img
              src="https://img.icons8.com/color/48/bitcoin.png"
              alt="Bitcoin"
              className="h-6 opacity-50 hover:opacity-100 transition-opacity"
            />
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;