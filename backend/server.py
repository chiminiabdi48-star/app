from fastapi import FastAPI, APIRouter, HTTPException, Request
from fastapi.staticfiles import StaticFiles
from fastapi.responses import HTMLResponse, FileResponse
from starlette.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional
import os
import json
import hashlib
import uuid
from pathlib import Path

from database import get_connection, init_db

ROOT_DIR = Path(__file__).parent

# Initialize database
init_db()

app = FastAPI()
api_router = APIRouter(prefix="/api")

# Models
class UserCreate(BaseModel):
    name: str
    email: str
    password: str

class UserLogin(BaseModel):
    email: str
    password: str

class CartItem(BaseModel):
    product_id: int
    quantity: int = 1

class WishlistItem(BaseModel):
    product_id: int

# Helper functions
def hash_password(password: str) -> str:
    return hashlib.sha256(password.encode()).hexdigest()

def row_to_dict(row):
    if row is None:
        return None
    return dict(row)

def format_product(row):
    if row is None:
        return None
    product = dict(row)
    product['features'] = json.loads(product['features']) if product['features'] else []
    product['images'] = json.loads(product['images']) if product['images'] else []
    return product

# API Routes
@api_router.get("/")
async def root():
    return {"message": "NexusStore API"}

# Products
@api_router.get("/products")
async def get_products(category: Optional[str] = None, search: Optional[str] = None):
    conn = get_connection()
    cursor = conn.cursor()
    
    query = "SELECT * FROM products WHERE 1=1"
    params = []
    
    if category and category != "All":
        query += " AND category = ?"
        params.append(category)
    
    if search:
        query += " AND (name LIKE ? OR description LIKE ? OR category LIKE ?)"
        search_term = f"%{search}%"
        params.extend([search_term, search_term, search_term])
    
    cursor.execute(query, params)
    products = [format_product(row) for row in cursor.fetchall()]
    conn.close()
    return products

@api_router.get("/products/{product_id}")
async def get_product(product_id: int):
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM products WHERE id = ?", (product_id,))
    product = format_product(cursor.fetchone())
    conn.close()
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    return product

@api_router.get("/categories")
async def get_categories():
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT DISTINCT category FROM products")
    categories = ["All"] + [row[0] for row in cursor.fetchall()]
    conn.close()
    return categories

# Cart
@api_router.get("/cart/{session_id}")
async def get_cart(session_id: str):
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute('''
        SELECT c.id as cart_id, c.quantity, c.product_id FROM cart c
        WHERE c.session_id = ?
    ''', (session_id,))
    
    cart_items = cursor.fetchall()
    items = []
    
    for cart_row in cart_items:
        cursor.execute('SELECT * FROM products WHERE id = ?', (cart_row['product_id'],))
        product_row = cursor.fetchone()
        if product_row:
            item = {
                'cart_id': cart_row['cart_id'],
                'quantity': cart_row['quantity'],
                'product': format_product(product_row)
            }
            items.append(item)
    
    conn.close()
    return items

@api_router.post("/cart/{session_id}")
async def add_to_cart(session_id: str, item: CartItem):
    conn = get_connection()
    cursor = conn.cursor()
    
    try:
        cursor.execute('''
            INSERT INTO cart (session_id, product_id, quantity)
            VALUES (?, ?, ?)
            ON CONFLICT(session_id, product_id) DO UPDATE SET quantity = quantity
        ''', (session_id, item.product_id, item.quantity))
        conn.commit()
    except Exception as e:
        conn.close()
        raise HTTPException(status_code=400, detail=str(e))
    
    conn.close()
    return {"message": "Added to cart"}

@api_router.put("/cart/{session_id}/{product_id}")
async def update_cart_quantity(session_id: str, product_id: int, item: CartItem):
    conn = get_connection()
    cursor = conn.cursor()
    
    if item.quantity <= 0:
        cursor.execute("DELETE FROM cart WHERE session_id = ? AND product_id = ?", (session_id, product_id))
    else:
        cursor.execute('''
            UPDATE cart SET quantity = ? WHERE session_id = ? AND product_id = ?
        ''', (item.quantity, session_id, product_id))
    
    conn.commit()
    conn.close()
    return {"message": "Cart updated"}

@api_router.delete("/cart/{session_id}/{product_id}")
async def remove_from_cart(session_id: str, product_id: int):
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("DELETE FROM cart WHERE session_id = ? AND product_id = ?", (session_id, product_id))
    conn.commit()
    conn.close()
    return {"message": "Removed from cart"}

@api_router.delete("/cart/{session_id}")
async def clear_cart(session_id: str):
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("DELETE FROM cart WHERE session_id = ?", (session_id,))
    conn.commit()
    conn.close()
    return {"message": "Cart cleared"}

# Wishlist
@api_router.get("/wishlist/{session_id}")
async def get_wishlist(session_id: str):
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute('''
        SELECT w.id as wishlist_id, w.product_id FROM wishlist w
        WHERE w.session_id = ?
    ''', (session_id,))
    
    wishlist_items = cursor.fetchall()
    items = []
    
    for wishlist_row in wishlist_items:
        cursor.execute('SELECT * FROM products WHERE id = ?', (wishlist_row['product_id'],))
        product_row = cursor.fetchone()
        if product_row:
            item = {
                'wishlist_id': wishlist_row['wishlist_id'],
                'product': format_product(product_row)
            }
            items.append(item)
    
    conn.close()
    return items

@api_router.post("/wishlist/{session_id}")
async def add_to_wishlist(session_id: str, item: WishlistItem):
    conn = get_connection()
    cursor = conn.cursor()
    
    try:
        cursor.execute('''
            INSERT OR IGNORE INTO wishlist (session_id, product_id)
            VALUES (?, ?)
        ''', (session_id, item.product_id))
        conn.commit()
    except Exception as e:
        conn.close()
        raise HTTPException(status_code=400, detail=str(e))
    
    conn.close()
    return {"message": "Added to wishlist"}

@api_router.delete("/wishlist/{session_id}/{product_id}")
async def remove_from_wishlist(session_id: str, product_id: int):
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("DELETE FROM wishlist WHERE session_id = ? AND product_id = ?", (session_id, product_id))
    conn.commit()
    conn.close()
    return {"message": "Removed from wishlist"}

# Auth
@api_router.post("/auth/register")
async def register(user: UserCreate):
    conn = get_connection()
    cursor = conn.cursor()
    
    cursor.execute("SELECT id FROM users WHERE email = ?", (user.email,))
    if cursor.fetchone():
        conn.close()
        raise HTTPException(status_code=400, detail="Email already registered")
    
    hashed = hash_password(user.password)
    cursor.execute('''
        INSERT INTO users (name, email, password) VALUES (?, ?, ?)
    ''', (user.name, user.email, hashed))
    conn.commit()
    
    user_id = cursor.lastrowid
    conn.close()
    
    return {"id": user_id, "name": user.name, "email": user.email}

@api_router.post("/auth/login")
async def login(user: UserLogin):
    conn = get_connection()
    cursor = conn.cursor()
    
    hashed = hash_password(user.password)
    cursor.execute("SELECT id, name, email FROM users WHERE email = ? AND password = ?", (user.email, hashed))
    result = cursor.fetchone()
    conn.close()
    
    if not result:
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    return {"id": result['id'], "name": result['name'], "email": result['email']}

# Include API router
app.include_router(api_router)

# Serve static files
static_dir = ROOT_DIR / "static"
if static_dir.exists():
    app.mount("/static", StaticFiles(directory=str(static_dir)), name="static")

# Serve index.html for root
@app.get("/", response_class=HTMLResponse)
async def serve_index():
    index_path = static_dir / "index.html"
    if index_path.exists():
        return FileResponse(index_path)
    return HTMLResponse("<h1>NexusStore API</h1><p>Static files not found</p>")

# Catch-all for SPA routing
@app.get("/{path:path}")
async def serve_spa(path: str):
    # Check if it's a static file
    file_path = static_dir / path
    if file_path.exists() and file_path.is_file():
        return FileResponse(file_path)
    # Otherwise serve index.html for SPA
    index_path = static_dir / "index.html"
    if index_path.exists():
        return FileResponse(index_path)
    raise HTTPException(status_code=404, detail="Not found")

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)
