import React, { useState, useMemo, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { CATEGORIES_DATA } from '../../data/categoriesData';
import { ProductCard } from './ProductCard';
import { 
  Search, 
  SlidersHorizontal, 
  ArrowUpDown, 
  Sparkles, 
  X, 
  Check, 
  MapPin, 
  RotateCcw,
  Leaf,
  Filter,
  LayoutGrid,
  Layers,
  ArrowRight
} from 'lucide-react';

export const MarketplaceView = () => {
  const { 
    user,
    products, 
    farmers,
    searchQuery, 
    setSearchQuery,
    selectedCategoryFilter,
    setSelectedCategoryFilter,
    selectedStateFilter,
    setSelectedStateFilter
  } = useApp();

  const [sortBy, setSortBy] = useState('popular'); // 'popular', 'newest', 'price-asc', 'price-desc', 'rating'
  const [maxPrice, setMaxPrice] = useState(20000);
  const [onlyOrganic, setOnlyOrganic] = useState(false);
  const [stockFilter, setStockFilter] = useState('all'); // 'all', 'in-stock', 'out-of-stock'
  const [viewMode, setViewMode] = useState('grouped'); // 'grouped' | 'grid'
  const [minRating, setMinRating] = useState(0);
  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);

  const availableStates = useMemo(() => {
    const states = Array.from(new Set((farmers || []).map(f => f.state).filter(Boolean))).sort();
    return ['all', ...states];
  }, [farmers]);

  const categoryCounts = useMemo(() => {
    const map = {};
    for (const p of products) {
      if (!map[p.category]) map[p.category] = { total: 0, inStock: 0, outOfStock: 0 };
      map[p.category].total += 1;
      if (p.inStock !== false && p.stock > 0) map[p.category].inStock += 1;
      else map[p.category].outOfStock += 1;
    }
    return map;
  }, [products]);

  // Guarantee view always lands at the top so the Welcome Header and 110 Products are seen first
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    if (document.documentElement) document.documentElement.scrollTop = 0;
    if (document.body) document.body.scrollTop = 0;
  }, []);

  // Filter and Sort Logic
  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      // Category
      if (selectedCategoryFilter !== 'all' && p.category !== selectedCategoryFilter) {
        return false;
      }
      // Search
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchName = (p.name || '').toLowerCase().includes(q);
        const matchFarmer = (p.farmerName || '').toLowerCase().includes(q);
        const matchLoc = (p.farmerLocation || '').toLowerCase().includes(q);
        const matchDesc = (p.description || '').toLowerCase().includes(q);
        const matchCat = (p.category || '').toLowerCase().includes(q);
        if (!matchName && !matchFarmer && !matchLoc && !matchDesc && !matchCat) return false;
      }
      // State
      if (selectedStateFilter !== 'all' && !(p.farmerLocation || '').toLowerCase().includes(selectedStateFilter.toLowerCase())) {
        return false;
      }
      // Price
      if (p.price > maxPrice) return false;
      // Organic
      if (onlyOrganic && !p.isOrganic) return false;
      // Stock Availability
      const isAvail = p.inStock !== false && p.stock > 0;
      if (stockFilter === 'in-stock' && !isAvail) return false;
      if (stockFilter === 'out-of-stock' && isAvail) return false;
      // Rating
      if (p.rating < minRating) return false;

      return true;
    }).sort((a, b) => {
      if (sortBy === 'popular') return b.reviewsCount - a.reviewsCount;
      if (sortBy === 'newest') return b.freshnessIndex - a.freshnessIndex;
      if (sortBy === 'price-asc') return a.price - b.price;
      if (sortBy === 'price-desc') return b.price - a.price;
      if (sortBy === 'rating') return b.rating - a.rating;
      return 0;
    });
  }, [products, selectedCategoryFilter, searchQuery, selectedStateFilter, maxPrice, onlyOrganic, stockFilter, minRating, sortBy]);

  const inStockCount = useMemo(
    () => filteredProducts.filter(p => p.inStock !== false && p.stock > 0).length,
    [filteredProducts]
  );
  const outOfStockCount = filteredProducts.length - inStockCount;

  const groupedByCategory = useMemo(() => {
    return CATEGORIES_DATA
      .map(cat => ({
        category: cat,
        items: filteredProducts.filter(p => p.category === cat.id)
      }))
      .filter(group => group.items.length > 0);
  }, [filteredProducts]);

  const handleResetFilters = () => {
    setSearchQuery('');
    setSelectedCategoryFilter('all');
    setSelectedStateFilter('all');
    setMaxPrice(20000);
    setOnlyOrganic(false);
    setStockFilter('all');
    setMinRating(0);
    setSortBy('popular');
  };

  return (
    <div className="py-8 bg-stone-100/60 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Customer Welcome Header */}
        {user && (
          <div className="mb-8 p-6 sm:p-8 rounded-[32px] bg-gradient-to-r from-[#064e3b] via-[#054432] to-[#043d2e] text-white shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-6 border border-emerald-800/40 animate-in fade-in duration-200">
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-emerald-200 text-xs font-bold backdrop-blur-sm border border-white/10">
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                <span>Customer Marketplace</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-black font-display tracking-tight text-white">
                Welcome back, {user.name}! 👋
              </h1>
              <p className="text-xs sm:text-sm text-emerald-200/90 font-medium max-w-xl">
                Order directly from verified local growers with 100% farm-origin traceability and zero middleman markups.
              </p>
            </div>
            <div className="flex items-center gap-3">
              <div className="px-4 py-2.5 rounded-2xl bg-white/10 backdrop-blur-sm border border-white/15 text-xs font-bold text-emerald-200 flex items-center gap-2">
                <MapPin className="w-4 h-4 text-amber-400" />
                <span>Location: {user.city || user.district || user.state || 'All India'}</span>
              </div>
            </div>
          </div>
        )}

        {/* Marketplace Header */}
        <div className="mb-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <span className="text-xs font-bold text-emerald-800 uppercase tracking-wider">National Agriculture Marketplace</span>
              <h1 className="text-3xl sm:text-4xl font-black text-stone-900 font-display mt-0.5">
                All Agricultural Harvests ({products.length} Products)
              </h1>
              <p className="text-xs sm:text-sm text-stone-600 mt-1">
                Explore {products.length} authentic farm-direct products from {farmers.length} verified farmers across {availableStates.length - 1} Indian states, organized by category.
              </p>
            </div>

            {/* Mobile Filter Toggle */}
            <div className="flex items-center gap-2 sm:hidden">
              <button
                onClick={() => setIsMobileFilterOpen(!isMobileFilterOpen)}
                className="flex-1 py-2.5 px-4 rounded-2xl bg-white border border-stone-200 text-stone-800 font-bold text-xs flex items-center justify-center gap-2 shadow-xs"
              >
                <SlidersHorizontal className="w-4 h-4 text-emerald-700" />
                <span>Filters & Sorting</span>
              </button>
            </div>
          </div>

          {/* Quick Category Chips Strip */}
          <div className="flex items-center gap-2 overflow-x-auto pb-2 pt-5 no-scrollbar">
            <button
              onClick={() => setSelectedCategoryFilter('all')}
              className={`px-4 py-2 rounded-2xl text-xs font-bold whitespace-nowrap transition-all ${
                selectedCategoryFilter === 'all'
                  ? 'bg-emerald-800 text-white shadow-md shadow-emerald-900/20'
                  : 'bg-white text-stone-700 hover:bg-stone-50 border border-stone-200'
              }`}
            >
              🌱 All Products ({products.length})
            </button>
            {CATEGORIES_DATA.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategoryFilter(cat.id)}
                className={`px-4 py-2 rounded-2xl text-xs font-bold whitespace-nowrap transition-all ${
                  selectedCategoryFilter === cat.id
                    ? 'bg-emerald-800 text-white shadow-md shadow-emerald-900/20'
                    : 'bg-white text-stone-700 hover:bg-stone-50 border border-stone-200'
                }`}
              >
                <span>{cat.name} ({categoryCounts[cat.id]?.total || 0})</span>
              </button>
            ))}
          </div>
        </div>

        {/* Main Grid: Sidebar + Product Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Desktop Filter Sidebar */}
          <aside className={`lg:col-span-3 space-y-6 ${isMobileFilterOpen ? 'block' : 'hidden lg:block'}`}>
            <div className="bg-white rounded-3xl p-6 border border-stone-200 shadow-sm space-y-6 sticky top-28">
              
              <div className="flex items-center justify-between pb-4 border-b border-stone-100">
                <h3 className="font-extrabold text-stone-900 text-sm flex items-center gap-2">
                  <SlidersHorizontal className="w-4 h-4 text-emerald-700" />
                  <span>Filter Products</span>
                </h3>
                <button
                  onClick={handleResetFilters}
                  className="text-[11px] font-bold text-emerald-800 hover:text-emerald-950 flex items-center gap-1"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>Reset</span>
                </button>
              </div>

              {/* Keyword Search */}
              <div>
                <label className="text-xs font-bold text-stone-700 uppercase tracking-wider block mb-1.5">
                  Search Keywords
                </label>
                <div className="relative">
                  <Search className="w-4 h-4 text-stone-400 absolute left-3 top-2.5" />
                  <input
                    type="text"
                    placeholder="E.g. Alphonso, Bilona, Basmati..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full bg-stone-50 border border-stone-200 rounded-xl pl-9 pr-3 py-2 text-xs text-stone-800 placeholder-stone-400 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  />
                  {searchQuery && (
                    <button
                      onClick={() => setSearchQuery('')}
                      className="absolute right-2.5 top-2.5 text-stone-400 hover:text-stone-600"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>

              {/* State / Origin Filter */}
              <div>
                <label className="text-xs font-bold text-stone-700 uppercase tracking-wider block mb-1.5">
                  Farm State / Region
                </label>
                <select
                  value={selectedStateFilter}
                  onChange={(e) => setSelectedStateFilter(e.target.value)}
                  className="w-full bg-stone-50 border border-stone-200 rounded-xl px-3 py-2 text-xs font-semibold text-stone-800 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                >
                  {availableStates.map((st) => (
                    <option key={st} value={st}>
                      {st === 'all' ? 'All Indian States' : st}
                    </option>
                  ))}
                </select>
              </div>

              {/* Max Price Range */}
              <div>
                <div className="flex justify-between items-center mb-1.5">
                  <label className="text-xs font-bold text-stone-700 uppercase tracking-wider">
                    Max Price
                  </label>
                  <span className="text-xs font-black text-emerald-800">₹{maxPrice.toLocaleString()}</span>
                </div>
                <input
                  type="range"
                  min="30"
                  max="20000"
                  step="50"
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(Number(e.target.value))}
                  className="w-full h-2 bg-stone-100 rounded-lg appearance-none cursor-pointer accent-emerald-700"
                />
              </div>

              {/* Availability Status Filter */}
              <div className="space-y-2.5 pt-2 border-t border-stone-100">
                <label className="text-xs font-bold text-stone-700 uppercase tracking-wider block">
                  Availability
                </label>
                <div className="grid grid-cols-3 gap-1.5 text-[11px]">
                  {[
                    { label: 'All', val: 'all' },
                    { label: 'In Stock', val: 'in-stock' },
                    { label: 'Out', val: 'out-of-stock' }
                  ].map((opt) => (
                    <button
                      key={opt.val}
                      onClick={() => setStockFilter(opt.val)}
                      className={`py-1.5 px-2 rounded-xl font-bold transition-all text-center ${
                        stockFilter === opt.val
                          ? opt.val === 'out-of-stock'
                            ? 'bg-rose-600 text-white shadow-xs'
                            : 'bg-emerald-800 text-white shadow-xs'
                          : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>

                <label className="flex items-center gap-2.5 cursor-pointer select-none pt-1">
                  <input
                    type="checkbox"
                    checked={onlyOrganic}
                    onChange={(e) => setOnlyOrganic(e.target.checked)}
                    className="w-4 h-4 text-emerald-700 rounded border-stone-300 focus:ring-emerald-500"
                  />
                  <span className="text-xs font-bold text-stone-800">🌿 100% Certified Organic</span>
                </label>
              </div>

              {/* Minimum Rating Filter */}
              <div className="pt-2 border-t border-stone-100">
                <label className="text-xs font-bold text-stone-700 uppercase tracking-wider block mb-2">
                  Customer Rating
                </label>
                <div className="grid grid-cols-3 gap-1.5 text-xs">
                  {[
                    { label: 'All', val: 0 },
                    { label: '4.8 ★+', val: 4.8 },
                    { label: '5.0 ★', val: 5.0 }
                  ].map((r) => (
                    <button
                      key={r.label}
                      onClick={() => setMinRating(r.val)}
                      className={`py-1.5 px-2 rounded-xl font-bold transition-all text-center ${
                        minRating === r.val
                          ? 'bg-amber-500 text-slate-950 shadow-xs'
                          : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
                      }`}
                    >
                      {r.label}
                    </button>
                  ))}
                </div>
              </div>

            </div>
          </aside>

          {/* Product Grid Area */}
          <main className="lg:col-span-9 space-y-6">
            
            {/* Top Toolbar */}
            <div className="bg-white rounded-2xl p-4 border border-stone-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2 text-xs text-stone-500 font-medium">
                <span>
                  Showing <strong className="text-stone-900 font-extrabold">{filteredProducts.length}</strong> harvests
                </span>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 font-bold text-[11px]">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                  {inStockCount} In Stock
                </span>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-rose-50 text-rose-700 border border-rose-200 font-bold text-[11px]">
                  <span className="w-1.5 h-1.5 rounded-full bg-rose-500" />
                  {outOfStockCount} Out of Stock
                </span>
              </div>

              {/* View Mode + Sort selector */}
              <div className="flex flex-wrap items-center gap-2 self-end sm:self-auto">
                {selectedCategoryFilter === 'all' && (
                  <div className="inline-flex items-center bg-stone-100 p-0.5 rounded-xl border border-stone-200 text-[11px] font-bold">
                    <button
                      onClick={() => setViewMode('grouped')}
                      className={`px-2.5 py-1 rounded-lg flex items-center gap-1 transition-all ${
                        viewMode === 'grouped' ? 'bg-white text-emerald-900 shadow-xs' : 'text-stone-500 hover:text-stone-800'
                      }`}
                      title="Group by Category"
                    >
                      <Layers className="w-3.5 h-3.5" />
                      <span>By Category</span>
                    </button>
                    <button
                      onClick={() => setViewMode('grid')}
                      className={`px-2.5 py-1 rounded-lg flex items-center gap-1 transition-all ${
                        viewMode === 'grid' ? 'bg-white text-emerald-900 shadow-xs' : 'text-stone-500 hover:text-stone-800'
                      }`}
                      title="Show Unified Grid"
                    >
                      <LayoutGrid className="w-3.5 h-3.5" />
                      <span>Grid</span>
                    </button>
                  </div>
                )}

                <span className="text-xs text-stone-500 font-medium flex items-center gap-1">
                  <ArrowUpDown className="w-3.5 h-3.5" /> Sort:
                </span>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="bg-stone-50 border border-stone-200 rounded-xl px-3 py-1.5 text-xs font-bold text-stone-800 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                >
                  <option value="popular">Popular & Top Reviewed</option>
                  <option value="newest">Freshest Harvest</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                  <option value="rating">Highest Rated</option>
                </select>
              </div>
            </div>

            {/* Product Catalog Grid / Category Sections */}
            {filteredProducts.length > 0 ? (
              selectedCategoryFilter === 'all' && viewMode === 'grouped' ? (
                <div className="space-y-10">
                  {groupedByCategory.map(({ category, items }) => {
                    const catInStock = items.filter(i => i.inStock !== false && i.stock > 0).length;
                    const catOut = items.length - catInStock;
                    return (
                      <section key={category.id} className="space-y-4">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-stone-200">
                          <div>
                            <h2 className="text-xl sm:text-2xl font-black text-stone-900 font-display flex flex-wrap items-center gap-2">
                              <span>{category.name}</span>
                              <span className="text-xs font-bold bg-stone-200/80 text-stone-700 px-2.5 py-0.5 rounded-full">
                                {items.length} items
                              </span>
                            </h2>
                            <p className="text-xs text-stone-500 mt-0.5">{category.tagline}</p>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-[11px] font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-full">
                              {catInStock} In Stock
                            </span>
                            {catOut > 0 && (
                              <span className="text-[11px] font-bold text-rose-700 bg-rose-50 border border-rose-200 px-2.5 py-1 rounded-full">
                                {catOut} Out
                              </span>
                            )}
                            <button
                              onClick={() => setSelectedCategoryFilter(category.id)}
                              className="inline-flex items-center gap-1 text-xs font-bold text-emerald-800 hover:text-emerald-950 ml-1"
                            >
                              <span>Focus</span>
                              <ArrowRight className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                          {items.map((product) => (
                            <ProductCard key={product.id} product={product} />
                          ))}
                        </div>
                      </section>
                    );
                  })}
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredProducts.map((product) => (
                    <ProductCard key={product.id} product={product} />
                  ))}
                </div>
              )
            ) : (
              <div className="bg-white rounded-3xl p-12 text-center border border-stone-200 shadow-sm space-y-4">
                <div className="w-16 h-16 rounded-full bg-emerald-50 text-emerald-700 flex items-center justify-center mx-auto">
                  <Leaf className="w-8 h-8" />
                </div>
                <h3 className="text-lg font-bold text-stone-900">No agricultural harvests match these filters</h3>
                <p className="text-xs text-stone-500 max-w-sm mx-auto">
                  Try clearing your search keyword, adjusting your price range, or changing your state filter.
                </p>
                <button
                  onClick={handleResetFilters}
                  className="px-5 py-2.5 rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white text-xs font-bold shadow-md transition-all"
                >
                  Reset All Filters
                </button>
              </div>
            )}

          </main>

        </div>

      </div>
    </div>
  );
};
