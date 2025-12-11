'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';

export default function Products() {
  const [products, setProducts] = useState([]);
  const [user, setUser] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check if user is logged in
    const userCookie = document.cookie
      .split('; ')
      .find(row => row.startsWith('user='));
    
    if (userCookie) {
      try {
        const userData = JSON.parse(decodeURIComponent(userCookie.split('=')[1]));
        setUser(userData);
      } catch (e) {
        console.error('Error parsing user cookie:', e);
      }
    }

    // Get URL parameters
    const urlParams = new URLSearchParams(window.location.search);
    const category = urlParams.get('category');
    const search = urlParams.get('search');
    
    if (category) setSelectedCategory(category);
    if (search) setSearchTerm(search);

    // Fetch products
    fetchProducts(category || '', search || '');
  }, []);

  const fetchProducts = async (category = '', search = '') => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (category) params.append('category', category);
      if (search) params.append('search', search);
      
      const response = await fetch(`/api/products?${params}`);
      const data = await response.json();
      setProducts(data);
    } catch (error) {
      console.error('Error fetching products:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    fetchProducts(selectedCategory, searchTerm);
    // Update URL
    const params = new URLSearchParams();
    if (selectedCategory) params.append('category', selectedCategory);
    if (searchTerm) params.append('search', searchTerm);
    window.history.pushState({}, '', `/products?${params}`);
  };

  const handleCategoryFilter = (category) => {
    setSelectedCategory(category);
    fetchProducts(category, searchTerm);
    // Update URL
    const params = new URLSearchParams();
    if (category) params.append('category', category);
    if (searchTerm) params.append('search', searchTerm);
    window.history.pushState({}, '', `/products?${params}`);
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
              <span className="ml-3 text-amber-700 text-sm font-medium">Products</span>
            </div>
            <nav className="flex items-center space-x-8">
              <Link href="/" className="text-amber-900 hover:text-amber-700 font-medium">Home</Link>
              <Link href="/products" className="text-amber-700 font-bold border-b-2 border-amber-700">Products</Link>
              {user ? (
                <>
                  <Link href="/cart" className="text-amber-900 hover:text-amber-700 font-medium">Cart</Link>
                  <Link href="/orders" className="text-amber-900 hover:text-amber-700 font-medium">Orders</Link>
                  {user.role === 'admin' && (
                    <Link href="/admin" className="text-red-700 hover:text-red-600 font-medium">Admin</Link>
                  )}
                  <span className="text-amber-800 font-medium">Welcome, {user.username}</span>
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

      {/* Search and Filter Section */}
      <section className="bg-gradient-to-r from-amber-900 via-amber-800 to-amber-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-4xl font-bold text-center mb-8" style={{fontFamily: 'serif'}}>Browse Our Premium Collection</h2>
          <div className="max-w-2xl mx-auto">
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
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center mb-8">
            <h3 className="text-2xl font-bold text-gray-900">
              {selectedCategory ? categories.find(c => c.id === selectedCategory)?.name : 'All Products'}
            </h3>
            <p className="text-gray-600">
              {loading ? 'Loading...' : `${products.length} products found`}
            </p>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
              {[1,2,3,4,5,6,7,8].map((i) => (
                <div key={i} className="bg-white rounded-lg shadow-md overflow-hidden animate-pulse">
                  <div className="h-48 bg-gray-200"></div>
                  <div className="p-6">
                    <div className="h-4 bg-gray-200 rounded mb-2"></div>
                    <div className="h-3 bg-gray-200 rounded mb-4"></div>
                    <div className="flex justify-between">
                      <div className="h-6 w-16 bg-gray-200 rounded"></div>
                      <div className="h-8 w-24 bg-gray-200 rounded"></div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="text-center py-16">
              <div className="text-6xl mb-4">🔍</div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">No products found</h3>
              <p className="text-gray-600 mb-8">Try adjusting your search or filter criteria</p>
              <button
                onClick={() => {
                  setSearchTerm('');
                  setSelectedCategory('');
                  fetchProducts('', '');
                }}
                className="bg-blue-500 text-white px-6 py-3 rounded hover:bg-blue-600"
              >
                Show All Products
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
              {products.map((product) => (
                <div key={product.id} className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow">
                  <div className="h-48 bg-gradient-to-br from-gray-200 to-gray-300 flex items-center justify-center">
                    <span className="text-4xl">🥤</span>
                  </div>
                  <div className="p-6">
                    <h4 className="text-xl font-semibold text-gray-900 mb-2">{product.name}</h4>
                    <p className="text-gray-600 mb-4 text-sm line-clamp-2">{product.description}</p>
                    <div className="flex justify-between items-center mb-3">
                      <span className="text-2xl font-bold text-blue-600">${product.price}</span>
                      <span className={`px-2 py-1 rounded text-xs font-semibold ${
                        product.stock > 10 
                          ? 'bg-green-100 text-green-800' 
                          : product.stock > 0
                          ? 'bg-yellow-100 text-yellow-800'
                          : 'bg-red-100 text-red-800'
                      }`}>
                        {product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}
                      </span>
                    </div>
                    <button
                      onClick={() => addToCart(product.id)}
                      disabled={product.stock === 0}
                      className={`w-full py-2 px-4 rounded font-semibold transition-colors ${
                        product.stock === 0
                          ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                          : 'bg-blue-500 text-white hover:bg-blue-600'
                      }`}
                    >
                      {product.stock === 0 ? 'Out of Stock' : 'Add to Cart'}
                    </button>
                    <div className="mt-2 text-xs text-gray-400">
                      ID: {product.id} | Category: {product.category}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>


    </div>
  );
}