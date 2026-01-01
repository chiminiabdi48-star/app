import sqlite3
import os
from datetime import datetime
import json

DB_PATH = os.path.join(os.path.dirname(__file__), 'nexusstore.db')

def get_connection():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    conn = get_connection()
    cursor = conn.cursor()
    
    # Users table
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            email TEXT UNIQUE NOT NULL,
            password TEXT NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    ''')
    
    # Products table
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS products (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            category TEXT NOT NULL,
            price REAL NOT NULL,
            original_price REAL,
            rating REAL DEFAULT 0,
            reviews INTEGER DEFAULT 0,
            description TEXT,
            features TEXT,
            images TEXT,
            badge TEXT,
            in_stock INTEGER DEFAULT 1,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    ''')
    
    # Cart table
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS cart (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            session_id TEXT NOT NULL,
            product_id INTEGER NOT NULL,
            quantity INTEGER DEFAULT 1,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (product_id) REFERENCES products (id),
            UNIQUE(session_id, product_id)
        )
    ''')
    
    # Wishlist table
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS wishlist (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            session_id TEXT NOT NULL,
            product_id INTEGER NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (product_id) REFERENCES products (id),
            UNIQUE(session_id, product_id)
        )
    ''')
    
    conn.commit()
    
    # Seed products if empty
    cursor.execute('SELECT COUNT(*) FROM products')
    if cursor.fetchone()[0] == 0:
        seed_products(cursor)
        conn.commit()
    
    conn.close()

def seed_products(cursor):
    products = [
        {
            "name": "Valorant Radiant Account",
            "category": "Gaming Accounts",
            "price": 299.99,
            "original_price": 399.99,
            "rating": 4.9,
            "reviews": 234,
            "description": "Premium Valorant account with Radiant rank. Includes exclusive skins, battle pass rewards, and rare collectibles. Full email access provided.",
            "features": json.dumps(["Radiant Rank", "50+ Premium Skins", "Full Email Access", "Lifetime Warranty"]),
            "images": json.dumps(["https://images.unsplash.com/photo-1542751371-adc38448a05e?w=800&q=80", "https://images.unsplash.com/photo-1538481199705-c710c4e965fc?w=800&q=80", "https://images.unsplash.com/photo-1552820728-8b83bb6b2b0d?w=800&q=80"]),
            "badge": "Best Seller",
            "in_stock": 1
        },
        {
            "name": "CS2 Global Elite Account",
            "category": "Gaming Accounts",
            "price": 189.99,
            "original_price": 249.99,
            "rating": 4.8,
            "reviews": 189,
            "description": "Counter-Strike 2 account at Global Elite rank. Prime status enabled with multiple service medals and rare weapon skins.",
            "features": json.dumps(["Global Elite Rank", "Prime Status", "100+ Hours", "Service Medals"]),
            "images": json.dumps(["https://images.unsplash.com/photo-1612287230202-1ff1d85d1bdf?w=800&q=80", "https://images.unsplash.com/photo-1593305841991-05c297ba4575?w=800&q=80", "https://images.unsplash.com/photo-1542751110-97427bbecf20?w=800&q=80"]),
            "badge": "Hot",
            "in_stock": 1
        },
        {
            "name": "League of Legends Diamond+",
            "category": "Gaming Accounts",
            "price": 149.99,
            "original_price": 199.99,
            "rating": 4.7,
            "reviews": 312,
            "description": "Diamond ranked League of Legends account with extensive champion pool. Over 100 skins and multiple legacy items included.",
            "features": json.dumps(["Diamond+ Rank", "120+ Champions", "100+ Skins", "Blue Essence Ready"]),
            "images": json.dumps(["https://images.unsplash.com/photo-1511512578047-dfb367046420?w=800&q=80", "https://images.unsplash.com/photo-1560253023-3ec5d502959f?w=800&q=80", "https://images.unsplash.com/photo-1538481199705-c710c4e965fc?w=800&q=80"]),
            "badge": "Popular",
            "in_stock": 1
        },
        {
            "name": "RTX 4090 Gaming Bundle",
            "category": "Hardware",
            "price": 1899.99,
            "original_price": 2199.99,
            "rating": 5.0,
            "reviews": 87,
            "description": "Ultimate gaming bundle featuring RTX 4090 graphics card with premium cooling solution and RGB lighting.",
            "features": json.dumps(["24GB GDDR6X", "Factory OC", "RGB Lighting", "3-Year Warranty"]),
            "images": json.dumps(["https://images.unsplash.com/photo-1591488320449-011701bb6704?w=800&q=80", "https://images.unsplash.com/photo-1587202372634-32705e3bf49c?w=800&q=80", "https://images.unsplash.com/photo-1555680202-c86f0e12f086?w=800&q=80"]),
            "badge": "Premium",
            "in_stock": 1
        },
        {
            "name": "Pro Gaming Mouse - Wireless",
            "category": "Peripherals",
            "price": 129.99,
            "original_price": 159.99,
            "rating": 4.6,
            "reviews": 456,
            "description": "Professional esports-grade wireless gaming mouse. Ultra-lightweight design with 25K DPI sensor and 70-hour battery life.",
            "features": json.dumps(["25K DPI", "70hr Battery", "58g Weight", "RGB"]),
            "images": json.dumps(["https://images.unsplash.com/photo-1527814050087-3793815479db?w=800&q=80", "https://images.unsplash.com/photo-1615663245857-ac93bb7c39e7?w=800&q=80", "https://images.unsplash.com/photo-1563297007-0686b7003af7?w=800&q=80"]),
            "badge": None,
            "in_stock": 1
        },
        {
            "name": "Mechanical Keyboard RGB",
            "category": "Peripherals",
            "price": 179.99,
            "original_price": 219.99,
            "rating": 4.8,
            "reviews": 278,
            "description": "Premium mechanical keyboard with hot-swappable switches. Per-key RGB lighting with custom macros and aluminum frame.",
            "features": json.dumps(["Hot-Swap", "Per-Key RGB", "Aluminum Frame", "Custom Macros"]),
            "images": json.dumps(["https://images.unsplash.com/photo-1511467687858-23d96c32e4ae?w=800&q=80", "https://images.unsplash.com/photo-1595225476474-87563907a212?w=800&q=80", "https://images.unsplash.com/photo-1618384887929-16ec33fab9ef?w=800&q=80"]),
            "badge": "New",
            "in_stock": 1
        },
        {
            "name": "Discord Nitro - 1 Year",
            "category": "Subscriptions",
            "price": 89.99,
            "original_price": 99.99,
            "rating": 4.9,
            "reviews": 892,
            "description": "Full year of Discord Nitro subscription. Includes server boosts, animated avatars, custom emojis, and HD streaming.",
            "features": json.dumps(["2 Server Boosts", "Animated Avatar", "HD Streaming", "Custom Emojis"]),
            "images": json.dumps(["https://images.unsplash.com/photo-1614680376593-902f74cf0d41?w=800&q=80", "https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=800&q=80", "https://images.unsplash.com/photo-1611162617474-5b21e879e113?w=800&q=80"]),
            "badge": "Deal",
            "in_stock": 1
        },
        {
            "name": "Xbox Game Pass Ultimate",
            "category": "Subscriptions",
            "price": 44.99,
            "original_price": 59.99,
            "rating": 4.7,
            "reviews": 1203,
            "description": "3-month Xbox Game Pass Ultimate subscription. Access hundreds of games on console, PC, and cloud.",
            "features": json.dumps(["100+ Games", "Cloud Gaming", "EA Play", "Day-One Releases"]),
            "images": json.dumps(["https://images.unsplash.com/photo-1621259182978-fbf93132d53d?w=800&q=80", "https://images.unsplash.com/photo-1606144042614-b2417e99c4e3?w=800&q=80", "https://images.unsplash.com/photo-1612287230202-1ff1d85d1bdf?w=800&q=80"]),
            "badge": "Value",
            "in_stock": 1
        }
    ]
    
    for p in products:
        cursor.execute('''
            INSERT INTO products (name, category, price, original_price, rating, reviews, description, features, images, badge, in_stock)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ''', (p['name'], p['category'], p['price'], p['original_price'], p['rating'], p['reviews'], p['description'], p['features'], p['images'], p['badge'], p['in_stock']))

# Initialize database on import
init_db()
