import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ChevronDown, Menu, Search, Shield, ShoppingBag, User, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useStore } from '../context/StoreContext';

export const Header: React.FC = () => {
  const { categories, cms } = useStore();
  const { itemCount } = useCart();
  const { user, isAdmin } = useAuth();
  const navigate = useNavigate();

  const [productsMenuOpen, setProductsMenuOpen] = useState(false);
  const [companyMenuOpen, setCompanyMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchTerm.trim();
    setSearchOpen(false);
    setMobileOpen(false);
    navigate(q ? `/products?q=${encodeURIComponent(q)}` : '/products');
  };

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-slate-200">
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <Link
          to="/"
          className="font-display text-base sm:text-lg font-bold tracking-tight text-[#10233F] whitespace-nowrap shrink-0"
        >
          {cms.general.companyName}
        </Link>

        {/* Zone 2: Concise Single-Line Nav Links */}
        <nav className="hidden lg:flex items-center gap-6 text-sm font-medium text-slate-600" aria-label="Primary Navigation">
          <div
            className="relative"
            onMouseEnter={() => setProductsMenuOpen(true)}
            onMouseLeave={() => setProductsMenuOpen(false)}
          >
            <button
              type="button"
              onClick={() => setProductsMenuOpen((v) => !v)}
              aria-expanded={productsMenuOpen}
              className="inline-flex items-center gap-1 py-2 hover:text-[#10233F] transition-colors whitespace-nowrap shrink-0"
            >
              <span>Products</span>
              <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
            {productsMenuOpen && (
              <div className="absolute left-0 top-full pt-1 w-64 z-50">
                <div className="bg-white border border-slate-200 rounded-lg py-2 shadow-sm">
                  <Link
                    to="/products"
                    onClick={() => setProductsMenuOpen(false)}
                    className="block px-4 py-2 text-sm font-semibold text-[#10233F] hover:bg-slate-50"
                  >
                    All Hardware Products
                  </Link>
                  <Link
                    to="/categories"
                    onClick={() => setProductsMenuOpen(false)}
                    className="block px-4 py-1.5 text-xs font-medium text-[#2563EB] hover:bg-slate-50 border-b border-slate-100 mb-1"
                  >
                    Browse All Categories
                  </Link>
                  {categories.map((cat) => (
                    <Link
                      key={cat.id}
                      to={`/products?category=${encodeURIComponent(cat.slug)}`}
                      onClick={() => setProductsMenuOpen(false)}
                      className="block px-4 py-1.5 text-sm text-slate-600 hover:text-[#10233F] hover:bg-slate-50"
                    >
                      {cat.name}
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>

          <Link to="/solutions" className="hover:text-[#10233F] transition-colors whitespace-nowrap shrink-0">
            Solutions
          </Link>
          <Link to="/services" className="hover:text-[#10233F] transition-colors whitespace-nowrap shrink-0">
            Services
          </Link>
          <Link to="/projects" className="hover:text-[#10233F] transition-colors whitespace-nowrap shrink-0">
            Projects
          </Link>

          <div
            className="relative"
            onMouseEnter={() => setCompanyMenuOpen(true)}
            onMouseLeave={() => setCompanyMenuOpen(false)}
          >
            <button
              type="button"
              onClick={() => setCompanyMenuOpen((v) => !v)}
              aria-expanded={companyMenuOpen}
              className="inline-flex items-center gap-1 py-2 hover:text-[#10233F] transition-colors whitespace-nowrap shrink-0"
            >
              <span>Company</span>
              <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
            {companyMenuOpen && (
              <div className="absolute left-0 top-full pt-1 w-56 z-50">
                <div className="bg-white border border-slate-200 rounded-lg py-2 shadow-sm">
                  <Link to="/about" onClick={() => setCompanyMenuOpen(false)} className="block px-4 py-1.5 text-sm text-slate-700 hover:bg-slate-50">
                    About Us
                  </Link>
                  <Link to="/team" onClick={() => setCompanyMenuOpen(false)} className="block px-4 py-1.5 text-sm text-slate-700 hover:bg-slate-50">
                    Our Team
                  </Link>
                  <Link to="/founder-message" onClick={() => setCompanyMenuOpen(false)} className="block px-4 py-1.5 text-sm text-slate-700 hover:bg-slate-50">
                    Founder Message
                  </Link>
                  <Link to="/director-message" onClick={() => setCompanyMenuOpen(false)} className="block px-4 py-1.5 text-sm text-slate-700 hover:bg-slate-50">
                    Director Message
                  </Link>
                  <Link to="/blog" onClick={() => setCompanyMenuOpen(false)} className="block px-4 py-1.5 text-sm text-slate-700 hover:bg-slate-50">
                    Blog & Insights
                  </Link>
                  <Link to="/faq" onClick={() => setCompanyMenuOpen(false)} className="block px-4 py-1.5 text-sm text-slate-700 hover:bg-slate-50">
                    FAQ
                  </Link>
                  <Link to="/track-order" onClick={() => setCompanyMenuOpen(false)} className="block px-4 py-1.5 text-sm text-slate-700 hover:bg-slate-50 border-t border-slate-100 mt-1 pt-2">
                    Track Order
                  </Link>
                  <Link to="/admin" onClick={() => setCompanyMenuOpen(false)} className="block px-4 py-1.5 text-sm font-medium text-[#2563EB] hover:bg-slate-50">
                    Admin Panel
                  </Link>
                </div>
              </div>
            )}
          </div>
        </nav>

        {/* Zone 3: Utility Icons & Primary Contact CTA */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => setSearchOpen((v) => !v)}
            aria-label="Search products"
            className="p-2 text-slate-600 hover:text-[#10233F] rounded-md hover:bg-slate-100 transition-colors"
          >
            <Search className="w-4 h-4" aria-hidden="true" />
          </button>

          <Link
            to={user ? '/account' : '/login'}
            aria-label={user ? 'Customer account dashboard' : 'Customer sign in'}
            className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 text-sm font-medium text-slate-700 hover:text-[#10233F] rounded-md hover:bg-slate-100 transition-colors whitespace-nowrap shrink-0"
          >
            <User className="w-4 h-4" aria-hidden="true" />
            <span>{user ? 'Account' : 'Sign In'}</span>
          </Link>

          <Link
            to="/admin"
            aria-label="Open Admin Panel"
            className={`hidden md:inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
              isAdmin
                ? 'bg-blue-50 text-[#2563EB] border border-blue-200 hover:bg-blue-100'
                : 'text-slate-700 hover:text-[#10233F] border border-slate-200 hover:border-slate-300'
            }`}
          >
            <Shield className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Admin Panel</span>
          </Link>

          <Link
            to="/cart"
            aria-label={`Shopping cart with ${itemCount} items`}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-sm font-medium text-[#10233F] hover:bg-slate-100 rounded-md transition-colors whitespace-nowrap shrink-0"
          >
            <ShoppingBag className="w-4 h-4" aria-hidden="true" />
            <span className="font-mono text-xs font-semibold tabular-nums">({itemCount})</span>
          </Link>

          <Link
            to="/contact"
            className="hidden sm:inline-flex items-center px-4 py-2 text-xs font-semibold text-white bg-[#10233F] hover:bg-[#2563EB] rounded-md transition-colors whitespace-nowrap shrink-0"
          >
            Contact Us
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="lg:hidden p-2 text-slate-700 hover:text-[#10233F] rounded-md hover:bg-slate-100"
          >
            {mobileOpen ? <X className="w-5 h-5" aria-hidden="true" /> : <Menu className="w-5 h-5" aria-hidden="true" />}
          </button>
        </div>
      </div>

      {/* Expandable Search Bar */}
      {searchOpen && (
        <div className="border-t border-slate-200 bg-[#F7F9FC] py-3 px-4 sm:px-6">
          <form onSubmit={handleSearchSubmit} className="max-w-[1240px] mx-auto flex items-center gap-3">
            <label htmlFor="header-search-input" className="sr-only">
              Search networking hardware, CCTV, or SKU
            </label>
            <input
              id="header-search-input"
              type="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search routers, Cisco switches, CCTV cameras, IP phones, or SKU..."
              autoFocus
              className="flex-1 bg-white border border-slate-300 rounded-md px-3.5 py-2 text-sm text-[#172033] focus:outline-none focus:border-[#2563EB]"
            />
            <button
              type="submit"
              className="px-4 py-2 text-sm font-medium bg-[#10233F] text-white rounded-md hover:bg-[#2563EB] transition-colors whitespace-nowrap shrink-0"
            >
              Search
            </button>
            <button
              type="button"
              onClick={() => setSearchOpen(false)}
              className="px-3 py-2 text-sm text-slate-600 hover:text-[#10233F]"
            >
              Cancel
            </button>
          </form>
        </div>
      )}

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-4">
          <form onSubmit={handleSearchSubmit} className="flex gap-2">
            <label htmlFor="mobile-search-input" className="sr-only">
              Search products or SKU
            </label>
            <input
              id="mobile-search-input"
              type="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search products or SKU..."
              className="flex-1 bg-[#F7F9FC] border border-slate-300 rounded-md px-3 py-2 text-sm"
            />
            <button type="submit" className="px-3.5 py-2 bg-[#10233F] text-white text-sm rounded-md">
              Go
            </button>
          </form>
          <div className="grid grid-cols-2 gap-2 text-sm font-medium text-slate-700">
            <Link to="/products" onClick={() => setMobileOpen(false)} className="py-2 px-2 rounded hover:bg-slate-50">Products</Link>
            <Link to="/categories" onClick={() => setMobileOpen(false)} className="py-2 px-2 rounded hover:bg-slate-50">Categories</Link>
            <Link to="/solutions" onClick={() => setMobileOpen(false)} className="py-2 px-2 rounded hover:bg-slate-50">IT Solutions</Link>
            <Link to="/services" onClick={() => setMobileOpen(false)} className="py-2 px-2 rounded hover:bg-slate-50">Services</Link>
            <Link to="/projects" onClick={() => setMobileOpen(false)} className="py-2 px-2 rounded hover:bg-slate-50">Projects</Link>
            <Link to="/about" onClick={() => setMobileOpen(false)} className="py-2 px-2 rounded hover:bg-slate-50">About Us</Link>
            <Link to="/team" onClick={() => setMobileOpen(false)} className="py-2 px-2 rounded hover:bg-slate-50">Our Team</Link>
            <Link to="/blog" onClick={() => setMobileOpen(false)} className="py-2 px-2 rounded hover:bg-slate-50">Blog</Link>
            <Link to="/track-order" onClick={() => setMobileOpen(false)} className="py-2 px-2 rounded hover:bg-slate-50">Track Order</Link>
            <Link to={user ? '/account' : '/login'} onClick={() => setMobileOpen(false)} className="py-2 px-2 rounded hover:bg-slate-50">
              {user ? 'Customer Dashboard' : 'Customer Sign In'}
            </Link>
            <Link to="/admin" onClick={() => setMobileOpen(false)} className="py-2 px-2 rounded text-[#2563EB] hover:bg-blue-50">
              Admin Panel
            </Link>
          </div>
          <Link
            to="/contact"
            onClick={() => setMobileOpen(false)}
            className="block w-full text-center py-2.5 bg-[#10233F] text-white text-sm font-semibold rounded-md"
          >
            Contact Us
          </Link>
        </div>
      )}
    </header>
  );
};
