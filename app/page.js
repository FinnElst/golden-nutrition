'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';

export default function Home() {
  const [products, setProducts] = useState([]);
  const [user, setUser] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');

  useEffect(() => {
    // Check if user is logged in
    const checkUser = () => {
      const userCookie = document.cookie
        .split('; ')
        .find(row => row.startsWith('user='));
      
      if (userCookie) {
        try {
          const userData = JSON.parse(decodeURIComponent(userCookie.split('=')[1]));
          setUser(userData);
        } catch (e) {
          console.error('Error parsing user cookie:', e);
          // Clear invalid cookie
          document.cookie = 'user=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;';
        }
      }
    };

    checkUser();
    // Fetch products
    fetchProducts();
  }, []);

  const fetchProducts = async (category = '', search = '') => {
    try {
      const params = new URLSearchParams();
      if (category) params.append('category', category);
      if (search) params.append('search', search);
      
      const response = await fetch(`/api/products?${params}`);
      const data = await response.json();
      setProducts(data);
    } catch (error) {
      console.error('Error fetching products:', error);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    fetchProducts(selectedCategory, searchTerm);
  };

  const handleCategoryFilter = (category) => {
    setSelectedCategory(category);
    fetchProducts(category, searchTerm);
  };

  const addToCart = async (productId) => {
    if (!user) {
      alert('Please login to add items to cart');
      return;
    }

    try {
      const response = await fetch('/api/cart', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          productId: productId,
          quantity: 1
        }),
      });

      if (response.ok) {
        alert('Product added to cart!');
      }
    } catch (error) {
      console.error('Error adding to cart:', error);
    }
  };

  const categories = [
    { id: '', name: 'All Products' },
    { id: 'whey', name: 'Whey Protein' },
    { id: 'casein', name: 'Casein Protein' },
    { id: 'plant', name: 'Plant Protein' },
    { id: 'mass', name: 'Mass Gainers' },
    { id: 'amino', name: 'Amino Acids' },
    { id: 'creatine', name: 'Creatine' },
    { id: 'pre-workout', name: 'Pre-Workout' }
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-amber-50 shadow-lg border-b-4 border-amber-600">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div className="flex items-center">
              <h1 className="text-4xl font-bold text-amber-900" style={{fontFamily: 'serif'}}>
                ⚡ Golden Nutrition Co.
              </h1>
              <span className="ml-3 text-amber-700 text-sm font-medium">Est. 1900</span>
            </div>
            <nav className="flex items-center space-x-8">
              <Link href="/" className="text-amber-900 hover:text-amber-700 font-medium">Home</Link>
              <Link href="/products" className="text-amber-900 hover:text-amber-700 font-medium">Products</Link>
              {user ? (
                <>
                  <Link href="/cart" className="text-amber-900 hover:text-amber-700 font-medium">Cart</Link>
                  <Link href="/orders" className="text-amber-900 hover:text-amber-700 font-medium">Orders</Link>
                  {user.role === 'admin' && (
                    <Link href="/admin" className="text-red-700 hover:text-red-600 font-medium">Admin</Link>
                  )}
                  <span className="text-amber-800 font-medium">Welcome, {user.username}</span>
                  <button 
                    onClick={() => {
                      document.cookie = 'user=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;';
                      setUser(null);
                      window.location.reload();
                    }}
                    className="bg-amber-700 text-white px-4 py-2 rounded-lg hover:bg-amber-800 font-medium"
                  >
                    Logout
                  </button>
                </>
              ) : (
                <>
                  <Link href="/login" className="text-amber-900 hover:text-amber-700 font-medium">Login</Link>
                  <Link href="/register" className="bg-amber-700 text-white px-4 py-2 rounded-lg hover:bg-amber-800 font-medium">Register</Link>
                </>
              )}
            </nav>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="bg-gradient-to-r from-amber-900 via-amber-800 to-amber-900 text-white py-20 relative overflow-hidden">
        <div className="absolute inset-0 bg-black opacity-20"></div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-6xl font-bold mb-6 text-shadow-lg" style={{fontFamily: 'serif'}}>
            Premium Protein Supplements
          </h2>
          <p className="text-xl mb-8 font-light">Since 1900 - Excellence in Nutrition</p>
          <div className="max-w-md mx-auto">
            <form onSubmit={handleSearch} className="flex shadow-lg">
              <input
                type="text"
                placeholder="Search our finest products..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="flex-1 px-4 py-3 rounded-l-lg text-gray-900 border-2 border-amber-700"
              />
              <button
                type="submit"
                className="bg-amber-600 text-white px-6 py-3 rounded-r-lg hover:bg-amber-700 font-semibold border-2 border-amber-700 border-l-0"
              >
                Search
              </button>
            </form>
          </div>
        </div>
      </section>

      {/* Category Filter */}
      <section className="bg-amber-50 py-8 border-b border-amber-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h3 className="text-2xl font-bold text-amber-900 text-center mb-6" style={{fontFamily: 'serif'}}>
            Our Premium Categories
          </h3>
          <div className="flex flex-wrap justify-center gap-4">
            {categories.map((category) => (
              <button
                key={category.id}
                onClick={() => handleCategoryFilter(category.id)}
                className={`px-6 py-3 rounded-lg font-medium transition-all shadow-sm border-2 ${
                  selectedCategory === category.id
                    ? 'bg-amber-700 text-white border-amber-800 shadow-md'
                    : 'bg-white text-amber-800 border-amber-300 hover:bg-amber-100 hover:border-amber-400'
                }`}
              >
                {category.name}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Products Grid */}
      <section className="py-16 bg-gradient-to-b from-white to-amber-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h3 className="text-4xl font-bold text-amber-900 mb-12 text-center" style={{fontFamily: 'serif'}}>
            Our Finest Selections
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {products.map((product) => (
              <div key={product.id} className="bg-white rounded-lg shadow-lg overflow-hidden hover:shadow-xl transition-all duration-300 border border-amber-200 hover:border-amber-400">
                <div className="h-48 bg-gradient-to-br from-amber-100 to-amber-200 flex items-center justify-center">
                  <div className="text-6xl text-amber-700">🏺</div>
                </div>
                <div className="p-6">
                  <h4 className="text-xl font-bold text-amber-900 mb-2" style={{fontFamily: 'serif'}}>{product.name}</h4>
                  <p className="text-amber-700 mb-4 text-sm leading-relaxed">{product.description}</p>
                  <div className="flex justify-between items-center mb-4">
                    <span className="text-2xl font-bold text-amber-800">${product.price}</span>
                    <span className="text-sm text-amber-600 bg-amber-50 px-2 py-1 rounded">
                      {product.stock} in stock
                    </span>
                  </div>
                  <button
                    onClick={() => addToCart(product.id)}
                    className="w-full bg-amber-700 text-white px-4 py-3 rounded-lg hover:bg-amber-800 transition-colors font-semibold shadow-md hover:shadow-lg"
                  >
                    Add to Cart
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-amber-900 text-amber-100 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div>
              <h5 className="text-xl font-bold mb-4 text-amber-50" style={{fontFamily: 'serif'}}>Golden Nutrition Co.</h5>
              <p className="text-amber-200">Established 1900. Your trusted source for premium protein supplements.</p>
            </div>
            <div>
              <h5 className="text-lg font-semibold mb-4 text-amber-50">Our Products</h5>
              <ul className="space-y-2 text-amber-200">
                <li><Link href="/products?category=whey" className="hover:text-amber-50">Whey Protein</Link></li>
                <li><Link href="/products?category=casein" className="hover:text-amber-50">Casein Protein</Link></li>
                <li><Link href="/products?category=plant" className="hover:text-amber-50">Plant Protein</Link></li>
                <li><Link href="/products?category=mass" className="hover:text-amber-50">Mass Gainers</Link></li>
              </ul>
            </div>
            <div>
              <h5 className="text-lg font-semibold mb-4 text-amber-50">Customer Service</h5>
              <ul className="space-y-2 text-amber-200">
                <li><a href="#" className="hover:text-amber-50">Contact Us</a></li>
                <li><a href="#" className="hover:text-amber-50">FAQ</a></li>
                <li><a href="#" className="hover:text-amber-50">Shipping Info</a></li>
                <li><a href="#" className="hover:text-amber-50">Returns</a></li>
              </ul>
            </div>
            <div>
              <h5 className="text-lg font-semibold mb-4 text-amber-50">Connect With Us</h5>
              <div className="flex space-x-4">
                <a href="#" className="text-amber-200 hover:text-amber-50">Telegraph</a>
                <a href="#" className="text-amber-200 hover:text-amber-50">Post</a>
                <a href="#" className="text-amber-200 hover:text-amber-50">Gazette</a>
              </div>
            </div>
          </div>
          <div className="border-t border-amber-800 mt-8 pt-8 text-center text-amber-300">
            <p>&copy; 2025 Golden Nutrition Company. All Rights Reserved. Quality Since 1900.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
