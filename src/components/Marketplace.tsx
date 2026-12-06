import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowUpDown,
  ChevronDown,
  ChevronRight,
  Heart,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { DEPARTMENTS, getDepartmentById } from '../data/departments';
import {
  PRODUCTS,
  Product,
  ProductTypeTag,
  formatINR,
} from '../data/products';
import { ProductCard } from './ProductCard';
import { DepartmentShowcase } from './DepartmentShowcase';
import { useStore } from '../store/useStore';

export type SortOption =
  | 'featured'
  | 'price-asc'
  | 'price-desc'
  | 'newest'
  | 'name-asc';

export type PriceRangeFilter = 'all' | 'under-1000' | '1000-2500' | 'over-2500';

interface MarketplaceProps {
  initialDepartmentId?: string;
  initialSubcategory?: string;
  initialCategoryFilter?: string;
  standalone?: boolean;
  onNavigate: (to: string) => void;
  onOpenProduct: (product: Product) => void;
}

export const Marketplace: React.FC<MarketplaceProps> = ({
  initialDepartmentId = 'all',
  initialSubcategory = 'all',
  initialCategoryFilter = 'all',
  standalone = false,
  onNavigate,
  onOpenProduct,
}) => {
  const wishlistIds = useStore((s) => s.wishlistIds);
  const toggleWishlist = useStore((s) => s.toggleWishlist);
  const addToCart = useStore((s) => s.addToCart);

  const [searchQuery, setSearchQuery] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [selectedDepartment, setSelectedDepartment] =
    useState<string>(initialDepartmentId);
  const [selectedSubcategory, setSelectedSubcategory] =
    useState<string>(initialSubcategory);
  const [priceRange, setPriceRange] = useState<PriceRangeFilter>('all');
  const [productTypeFilter, setProductTypeFilter] = useState<
    'all' | ProductTypeTag
  >('all');
  const [availabilityFilter, setAvailabilityFilter] = useState<
    'all' | 'in-stock' | 'limited'
  >('all');
  const [wishlistOnly, setWishlistOnly] = useState(false);
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [mobileDeptOpen, setMobileDeptOpen] = useState(false);

  // Sync route changes cleanly
  useEffect(() => {
    setSelectedDepartment(initialDepartmentId);
    setSelectedSubcategory(initialSubcategory);
  }, [initialDepartmentId, initialSubcategory]);

  useEffect(() => {
    if (initialCategoryFilter && initialCategoryFilter !== 'all') {
      setSearchQuery(initialCategoryFilter);
    }
  }, [initialCategoryFilter]);

  const activeDept =
    selectedDepartment !== 'all'
      ? getDepartmentById(selectedDepartment)
      : undefined;

  const availableSubcategories = useMemo(() => {
    if (activeDept) {
      return ['all', ...activeDept.subcategories];
    }
    const unique = new Set<string>();
    PRODUCTS.forEach((p) => unique.add(p.subcategory));
    return ['all', ...Array.from(unique)];
  }, [activeDept]);

  // Search suggestions dropdown items
  const suggestions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (q.length < 2) return [];
    return PRODUCTS.filter((p) => {
      const hay =
        `${p.name} ${p.id} ${p.departmentName} ${p.subcategory} ${p.category}`.toLowerCase();
      return hay.includes(q);
    }).slice(0, 6);
  }, [searchQuery]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const list = PRODUCTS.filter((product) => {
      if (wishlistOnly && !wishlistIds.includes(product.id)) return false;
      if (
        selectedDepartment !== 'all' &&
        product.departmentId !== selectedDepartment
      ) {
        return false;
      }
      if (
        selectedSubcategory !== 'all' &&
        product.subcategory.toLowerCase() !== selectedSubcategory.toLowerCase()
      ) {
        return false;
      }
      if (
        productTypeFilter !== 'all' &&
        product.productType !== productTypeFilter
      ) {
        return false;
      }
      if (availabilityFilter === 'limited') {
        if (!product.availability.toLowerCase().includes('limited')) return false;
      } else if (availabilityFilter === 'in-stock') {
        if (!product.inStock) return false;
      }
      if (priceRange === 'under-1000' && product.price >= 1000) return false;
      if (
        priceRange === '1000-2500' &&
        (product.price < 1000 || product.price > 2500)
      ) {
        return false;
      }
      if (priceRange === 'over-2500' && product.price <= 2500) return false;

      if (q) {
        const searchable =
          `${product.name} ${product.id} ${product.departmentName} ${product.category} ${product.subcategory} ${product.description}`.toLowerCase();
        if (!searchable.includes(q)) return false;
      }
      return true;
    });

    const sorted = [...list];
    if (sortBy === 'price-asc') {
      sorted.sort((a, b) => a.price - b.price);
    } else if (sortBy === 'price-desc') {
      sorted.sort((a, b) => b.price - a.price);
    } else if (sortBy === 'newest') {
      sorted.sort((a, b) => (b.isNew ? 1 : 0) - (a.isNew ? 1 : 0));
    } else if (sortBy === 'name-asc') {
      sorted.sort((a, b) => a.name.localeCompare(b.name));
    }
    return sorted;
  }, [
    searchQuery,
    selectedDepartment,
    selectedSubcategory,
    priceRange,
    productTypeFilter,
    availabilityFilter,
    wishlistOnly,
    wishlistIds,
    sortBy,
  ]);

  const handleSelectDepartment = (deptId: string) => {
    setSelectedDepartment(deptId);
    setSelectedSubcategory('all');
    onNavigate(deptId === 'all' ? '/marketplace' : `/department/${deptId}`);
  };

  const homepageFeatured = useMemo(() => {
    const ids = ['P1', 'P2', 'P3', 'P4', 'P5', 'P6', 'USL-001'];
    return ids
      .map((id) => PRODUCTS.find((p) => p.id === id))
      .filter((p): p is Product => Boolean(p));
  }, []);

  const clearAllFilters = () => {
    setSearchQuery('');
    setSelectedDepartment('all');
    setSelectedSubcategory('all');
    setPriceRange('all');
    setProductTypeFilter('all');
    setAvailabilityFilter('all');
    setWishlistOnly(false);
    setSortBy('featured');
    if (standalone) {
      onNavigate('/marketplace');
    }
  };

  return (
    <section
      id="marketplace"
      className={`relative border-t border-[#292929] bg-[#050505]/70 backdrop-blur-[2px] ${
        standalone ? 'pt-28 pb-24' : 'py-20 sm:py-28'
      }`}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-8 lg:px-12">
        {/* Intro / Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.55 }}
          className="mb-12 border-b border-[#292929] pb-10"
        >
          {/* Breadcrumb Navigation */}
          <nav
            aria-label="Breadcrumb"
            className="mb-5 flex flex-wrap items-center gap-2 font-mono text-[11px] uppercase tracking-[0.18em] text-[#A1A1AA]"
          >
            <button
              type="button"
              onClick={() => onNavigate('/')}
              className="hover:text-[#C5FF00] cursor-pointer"
            >
              USELESS®
            </button>
            <ChevronRight className="h-3 w-3 text-[#292929]" />
            <button
              type="button"
              onClick={() => handleSelectDepartment('all')}
              className={`hover:text-[#C5FF00] cursor-pointer ${
                !activeDept ? 'text-[#C5FF00]' : ''
              }`}
            >
              Marketplace
            </button>
            {activeDept && (
              <>
                <ChevronRight className="h-3 w-3 text-[#292929]" />
                <button
                  type="button"
                  onClick={() => setSelectedSubcategory('all')}
                  className={`hover:text-[#C5FF00] cursor-pointer ${
                    selectedSubcategory === 'all' ? 'text-[#C5FF00]' : ''
                  }`}
                >
                  {activeDept.name}
                </button>
              </>
            )}
            {selectedSubcategory !== 'all' && (
              <>
                <ChevronRight className="h-3 w-3 text-[#292929]" />
                <span className="text-[#C5FF00]">{selectedSubcategory}</span>
              </>
            )}
          </nav>

          <div className="flex flex-wrap items-center justify-between gap-4">
            <span className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.25em] text-[#C5FF00]">
              <span className="h-1.5 w-1.5 bg-[#C5FF00]" />
              01 // THE MARKETPLACE CATALOGUE
            </span>
            <span className="font-mono text-xs uppercase tracking-[0.2em] text-[#A1A1AA]">
              SHOWING{' '}
              <strong className="text-white">
                {standalone ? filteredProducts.length : homepageFeatured.length}
              </strong>{' '}
              OF {PRODUCTS.length} UNNECESSARY INVENTIONS
            </span>
          </div>

          <h2 className="mt-5 max-w-4xl font-display text-3xl font-bold leading-[1.05] tracking-tight text-white sm:text-5xl lg:text-6xl">
            {activeDept ? (
              <>
                {activeDept.name.toUpperCase()}{' '}
                <span className="font-serif-editorial italic font-normal text-[#C5FF00]">
                  DIVISION.
                </span>
              </>
            ) : (
              <>
                WELCOME TO THE DEPARTMENT OF{' '}
                <span className="font-serif-editorial italic font-normal text-[#C5FF00]">
                  ABSOLUTELY NOTHING.
                </span>
              </>
            )}
          </h2>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-[#A1A1AA] sm:text-base">
            {activeDept
              ? `${activeDept.tagline} ${activeDept.description}`
              : 'Thousands of unnecessary innovations across 12 full departments. One completely unnecessary destination with unique interactive 3D experiences per product.'}
          </p>
        </motion.div>

        {/* 12 Interactive Department Cards */}
        {!standalone || selectedDepartment === 'all' ? (
          <DepartmentShowcase
            selectedDepartmentId={selectedDepartment}
            onSelectDepartment={handleSelectDepartment}
          />
        ) : null}

        {/* Homepage Curated View: 7 Featured Premium Products Only */}
        {!standalone ? (
          <div id="marketplace-catalogue" className="scroll-mt-24">
            <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-t border-[#292929] pt-12">
              <div>
                <span className="font-mono text-xs uppercase tracking-[0.22em] text-[#C5FF00]">
                  CURATED FLAGSHIPS // 07 FEATURED ARTIFACTS
                </span>
                <h3 className="mt-2 font-display text-2xl font-bold tracking-tight text-white sm:text-4xl">
                  PREMIUM PRODUCTS
                </h3>
                <p className="mt-2 max-w-xl text-xs leading-relaxed text-[#A1A1AA] sm:text-sm">
                  Seven signature inventions led by Single Lens Glass™ (P1).
                  Browse any department above or open the complete {PRODUCTS.length}-item
                  collection.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('/marketplace')}
                className="inline-flex items-center gap-2 bg-[#C5FF00] px-5 py-3 font-display text-xs font-bold uppercase tracking-[0.16em] text-[#050505] transition-colors hover:bg-white cursor-pointer"
              >
                Explore Full Collection ({PRODUCTS.length})
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 xl:grid-cols-4">
              {homepageFeatured.map((product, index) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  index={index}
                  isWishlisted={wishlistIds.includes(product.id)}
                  onToggleWishlist={() => toggleWishlist(product)}
                  onViewProduct={onOpenProduct}
                  onAddToCart={(p) => addToCart(p, 1)}
                />
              ))}

              {/* 8th Grid Slot: View All Products Card */}
              <button
                type="button"
                onClick={() => onNavigate('/marketplace')}
                className="useless-glass useless-glass-hover group flex min-h-[280px] flex-col items-center justify-center rounded-sm p-6 text-center cursor-pointer"
              >
                <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#C5FF00]">
                  COMPLETE ARCHIVE
                </span>
                <span className="mt-3 font-serif-editorial text-2xl text-white group-hover:text-[#C5FF00] sm:text-3xl">
                  View All {PRODUCTS.length} Products
                </span>
                <span className="mt-2 text-xs text-[#A1A1AA]">
                  Filter across all 12 departments &amp; price tiers
                </span>
                <span className="mt-5 inline-flex items-center gap-1.5 border border-[#C5FF00]/60 px-4 py-2 font-mono text-[10px] uppercase tracking-[0.16em] text-[#C5FF00] group-hover:bg-[#C5FF00] group-hover:text-[#050505]">
                  OPEN MARKETPLACE →
                </span>
              </button>
            </div>
          </div>
        ) : (
          /* Standalone / Category Catalogue Discovery */
          <div id="marketplace-catalogue" className="scroll-mt-24">
          {/* Desktop Department Strip + Mobile Accordion */}
          <div className="mb-6">
            <div className="mb-3 flex items-center justify-between md:hidden">
              <button
                type="button"
                onClick={() => setMobileDeptOpen((prev) => !prev)}
                className="flex w-full items-center justify-between border border-[#292929] bg-[#0A0A0A] px-4 py-3 font-display text-xs font-semibold uppercase tracking-[0.14em] text-white"
              >
                <span>
                  Department: {activeDept ? activeDept.name : 'All 12 Sectors'}
                </span>
                <ChevronDown
                  className={`h-4 w-4 text-[#C5FF00] transition-transform ${
                    mobileDeptOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>
            </div>

            {mobileDeptOpen && (
              <div className="mb-4 grid grid-cols-1 gap-1.5 border border-[#292929] bg-[#0A0A0A] p-3 md:hidden">
                <button
                  type="button"
                  onClick={() => {
                    handleSelectDepartment('all');
                    setMobileDeptOpen(false);
                  }}
                  className={`px-3 py-2 text-left font-mono text-xs uppercase ${
                    selectedDepartment === 'all'
                      ? 'bg-[#C5FF00] text-[#050505] font-bold'
                      : 'text-[#A1A1AA]'
                  }`}
                >
                  All Departments ({PRODUCTS.length})
                </button>
                {DEPARTMENTS.map((d) => (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => {
                      handleSelectDepartment(d.id);
                      setMobileDeptOpen(false);
                    }}
                    className={`px-3 py-2 text-left font-mono text-xs uppercase ${
                      selectedDepartment === d.id
                        ? 'bg-[#C5FF00] text-[#050505] font-bold'
                        : 'text-[#A1A1AA]'
                    }`}
                  >
                    {d.name}
                  </button>
                ))}
              </div>
            )}

            {/* Desktop interactive horizontal department tabs */}
            <div className="hidden flex-wrap gap-1.5 md:flex">
              <button
                type="button"
                onClick={() => handleSelectDepartment('all')}
                className={`border px-3 py-1.5 font-mono text-[11px] uppercase tracking-[0.12em] transition-colors cursor-pointer ${
                  selectedDepartment === 'all'
                    ? 'border-[#C5FF00] bg-[#C5FF00] text-[#050505] font-bold'
                    : 'border-[#292929] bg-[#0A0A0A] text-[#A1A1AA] hover:border-white/40 hover:text-white'
                }`}
              >
                All ({PRODUCTS.length})
              </button>
              {DEPARTMENTS.map((dept) => {
                const active = selectedDepartment === dept.id;
                return (
                  <button
                    key={dept.id}
                    type="button"
                    onClick={() => handleSelectDepartment(dept.id)}
                    className={`border px-3 py-1.5 font-mono text-[11px] uppercase tracking-[0.12em] transition-colors cursor-pointer ${
                      active
                        ? 'border-[#C5FF00] bg-[#C5FF00] text-[#050505] font-bold'
                        : 'border-[#292929] bg-[#0A0A0A] text-[#A1A1AA] hover:border-white/40 hover:text-white'
                    }`}
                  >
                    {dept.shortName}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Search with Live Autocomplete + Price + Type + Availability + Sort */}
          <div className="mb-5 grid grid-cols-1 gap-3 lg:grid-cols-12">
            {/* Search Input + Suggestions */}
            <div className="relative lg:col-span-4">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#A1A1AA]" />
              <input
                type="text"
                value={searchQuery}
                onFocus={() => setShowSuggestions(true)}
                onBlur={() => setTimeout(() => setShowSuggestions(false), 180)}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setShowSuggestions(true);
                }}
                placeholder="Search products, departments, or chaos..."
                aria-label="Search products"
                className="h-12 w-full border border-[#292929] bg-[#0A0A0A] pl-11 pr-10 text-sm text-white placeholder-[#A1A1AA]/70 transition-colors focus:border-[#C5FF00] focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#A1A1AA] hover:text-white cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              )}

              {showSuggestions && suggestions.length > 0 && (
                <div className="absolute left-0 right-0 top-full z-30 mt-1 border border-[#292929] bg-[#0A0A0A] shadow-2xl">
                  <div className="border-b border-[#292929] px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-[#C5FF00]">
                    INSTANT SUGGESTIONS
                  </div>
                  {suggestions.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onMouseDown={() => onOpenProduct(item)}
                      className="flex w-full items-center gap-3 border-b border-[#292929]/50 px-3 py-2 text-left transition-colors hover:bg-[#141414] cursor-pointer"
                    >
                      <img
                        src={item.image}
                        alt={item.name}
                        className="h-9 w-9 shrink-0 border border-[#292929] object-cover"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-display text-xs font-semibold text-white">
                          {item.name}
                        </p>
                        <p className="truncate font-mono text-[10px] text-[#A1A1AA]">
                          {item.departmentName} · {item.subcategory}
                        </p>
                      </div>
                      <span className="font-mono text-xs text-[#C5FF00]">
                        {formatINR(item.price)}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Price Range Filter */}
            <div className="lg:col-span-2">
              <select
                value={priceRange}
                onChange={(e) =>
                  setPriceRange(e.target.value as PriceRangeFilter)
                }
                aria-label="Filter by price range"
                className="h-12 w-full border border-[#292929] bg-[#0A0A0A] px-3 font-mono text-xs uppercase text-white focus:border-[#C5FF00] focus:outline-none cursor-pointer"
              >
                <option value="all">Price: All</option>
                <option value="under-1000">Under ₹1,000</option>
                <option value="1000-2500">₹1,000 – ₹2,500</option>
                <option value="over-2500">Over ₹2,500</option>
              </select>
            </div>

            {/* Product Type Filter */}
            <div className="lg:col-span-2">
              <select
                value={productTypeFilter}
                onChange={(e) =>
                  setProductTypeFilter(
                    e.target.value as 'all' | ProductTypeTag
                  )
                }
                aria-label="Filter by product type"
                className="h-12 w-full border border-[#292929] bg-[#0A0A0A] px-3 font-mono text-xs uppercase text-white focus:border-[#C5FF00] focus:outline-none cursor-pointer"
              >
                <option value="all">Type: All</option>
                <option value="Original Useless">Original Useless</option>
                <option value="Impossible Invention">Impossible Invention</option>
                <option value="Paradox Hardware">Paradox Hardware</option>
              </select>
            </div>

            {/* Availability Filter */}
            <div className="lg:col-span-2">
              <select
                value={availabilityFilter}
                onChange={(e) =>
                  setAvailabilityFilter(
                    e.target.value as 'all' | 'in-stock' | 'limited'
                  )
                }
                aria-label="Filter by availability"
                className="h-12 w-full border border-[#292929] bg-[#0A0A0A] px-3 font-mono text-xs uppercase text-white focus:border-[#C5FF00] focus:outline-none cursor-pointer"
              >
                <option value="all">Stock: All</option>
                <option value="in-stock">In Stock</option>
                <option value="limited">Limited Batch</option>
              </select>
            </div>

            {/* Sort Select */}
            <div className="relative lg:col-span-2">
              <ArrowUpDown className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#C5FF00]" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                aria-label="Sort products"
                className="h-12 w-full appearance-none border border-[#292929] bg-[#0A0A0A] pl-9 pr-4 font-mono text-xs uppercase text-white focus:border-[#C5FF00] focus:outline-none cursor-pointer"
              >
                <option value="featured">Sort: Featured</option>
                <option value="price-asc">Price: Low → High</option>
                <option value="price-desc">Price: High → Low</option>
                <option value="newest">Sort: Newest</option>
                <option value="name-asc">Name: A – Z</option>
              </select>
            </div>
          </div>

          {/* Subcategory Navigation Pills + Wishlist toggle */}
          <div className="mb-10 flex flex-wrap items-center justify-between gap-3 border-b border-[#292929] pb-6">
            <div className="flex flex-wrap items-center gap-2">
              <span className="mr-1 inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.16em] text-[#A1A1AA]">
                <SlidersHorizontal className="h-3.5 w-3.5 text-[#C5FF00]" />
                Subcategory:
              </span>
              {availableSubcategories.slice(0, 12).map((sub) => {
                const active = selectedSubcategory === sub;
                return (
                  <button
                    key={sub}
                    type="button"
                    onClick={() => setSelectedSubcategory(sub)}
                    className={`border px-3 py-1.5 font-mono text-[11px] uppercase tracking-[0.12em] transition-colors cursor-pointer ${
                      active
                        ? 'border-[#C5FF00] bg-[#C5FF00]/15 text-[#C5FF00]'
                        : 'border-[#292929] bg-[#111111] text-[#A1A1AA] hover:border-white/40 hover:text-white'
                    }`}
                  >
                    {sub === 'all' ? 'All Subcategories' : sub}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setWishlistOnly((prev) => !prev)}
                className={`inline-flex items-center gap-1.5 border px-3 py-1.5 font-mono text-[11px] uppercase tracking-[0.12em] transition-colors cursor-pointer ${
                  wishlistOnly
                    ? 'border-[#C5FF00] bg-[#C5FF00] font-semibold text-[#050505]'
                    : 'border-[#292929] bg-[#111111] text-[#A1A1AA] hover:border-[#C5FF00]/60 hover:text-white'
                }`}
              >
                <Heart
                  className={`h-3 w-3 ${
                    wishlistOnly ? 'fill-[#050505]' : 'text-[#C5FF00]'
                  }`}
                />
                Wishlisted ({wishlistIds.length})
              </button>

              {(searchQuery ||
                selectedDepartment !== 'all' ||
                selectedSubcategory !== 'all' ||
                priceRange !== 'all' ||
                productTypeFilter !== 'all' ||
                availabilityFilter !== 'all' ||
                wishlistOnly) && (
                <button
                  type="button"
                  onClick={clearAllFilters}
                  className="border border-[#292929] bg-[#0A0A0A] px-3 py-1.5 font-mono text-[11px] uppercase text-[#A1A1AA] hover:border-[#C5FF00] hover:text-white cursor-pointer"
                >
                  Clear All
                </button>
              )}
            </div>
          </div>

          {/* Premium Flagship Spotlight Band (P1 — Single Lens Glass™) */}
          {(() => {
            const flagshipP1 = filteredProducts.find((p) => p.premium);
            if (!flagshipP1 || selectedSubcategory !== 'all' || searchQuery.trim()) {
              return null;
            }
            return (
              <div
                onClick={() => onOpenProduct(flagshipP1)}
                className="group mb-10 grid cursor-pointer grid-cols-1 items-center gap-6 border border-[#C5FF00]/60 bg-[#0A0A0A]/90 p-5 transition-colors hover:border-[#C5FF00] lg:grid-cols-12 lg:p-8"
              >
                <div className="relative aspect-[16/10] w-full overflow-hidden border border-[#292929] bg-[#050505] lg:col-span-5">
                  <div
                    className="pointer-events-none absolute inset-0"
                    style={{
                      background:
                        'radial-gradient(circle at 50% 45%, rgba(197,255,0,0.22), rgba(5,5,5,0.95) 72%)',
                    }}
                  />
                  <img
                    src={flagshipP1.images?.cutout.w1024 ?? flagshipP1.image}
                    alt={flagshipP1.name}
                    className="relative z-10 h-full w-full object-contain p-5 transition-transform duration-700 group-hover:scale-105"
                  />
                  <span className="absolute left-3 top-3 z-20 border border-[#C5FF00] bg-[#C5FF00] px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-[#050505]">
                    PREMIUM // FLAGSHIP 01
                  </span>
                </div>

                <div className="lg:col-span-7">
                  <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-[#C5FF00]">
                    <span>{flagshipP1.id}</span>
                    <span className="text-[#292929]">•</span>
                    <span>{flagshipP1.supplier ?? 'Useless Company Private Limited'}</span>
                    {flagshipP1.discountLabel && (
                      <>
                        <span className="text-[#292929]">•</span>
                        <span className="border border-[#C5FF00]/50 px-1.5 py-0.5">
                          {flagshipP1.discountLabel}
                        </span>
                      </>
                    )}
                  </div>

                  <h3 className="mt-3 font-serif-editorial text-3xl text-white sm:text-4xl lg:text-5xl">
                    {flagshipP1.name}
                  </h3>
                  <p className="mt-2 font-mono text-xs uppercase tracking-[0.16em] text-[#C5FF00]">
                    {flagshipP1.tagline}
                  </p>
                  <p className="mt-3 max-w-xl whitespace-pre-line text-sm leading-relaxed text-[#A1A1AA]">
                    {flagshipP1.fullDescription}
                  </p>

                  <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-[#292929] pt-5">
                    <div className="flex items-baseline gap-3">
                      <span className="font-display text-2xl font-bold text-white sm:text-3xl">
                        {formatINR(flagshipP1.price)}
                      </span>
                      {flagshipP1.originalPrice && (
                        <span className="font-mono text-sm text-[#A1A1AA] line-through">
                          {formatINR(flagshipP1.originalPrice)}
                        </span>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onOpenProduct(flagshipP1);
                        }}
                        className="border border-[#292929] bg-[#111111] px-4 py-2.5 font-display text-xs uppercase tracking-[0.14em] text-white transition-colors hover:border-[#C5FF00] hover:text-[#C5FF00] cursor-pointer"
                      >
                        Inspect 3D Specimen
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          addToCart(flagshipP1, 1);
                        }}
                        className="bg-[#C5FF00] px-5 py-2.5 font-display text-xs font-semibold uppercase tracking-[0.14em] text-[#050505] transition-colors hover:bg-white cursor-pointer"
                      >
                        Add to Cart — {formatINR(flagshipP1.price)}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })()}

          {/* Product Grid */}
          {filteredProducts.length > 0 ? (
            <div className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 xl:grid-cols-4">
              {filteredProducts.map((product, index) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  index={index}
                  isWishlisted={wishlistIds.includes(product.id)}
                  onToggleWishlist={() => toggleWishlist(product)}
                  onViewProduct={onOpenProduct}
                  onAddToCart={(p) => addToCart(p, 1)}
                />
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center border border-[#292929] bg-[#0A0A0A] px-6 py-20 text-center">
              <p className="font-mono text-xs uppercase tracking-[0.22em] text-[#C5FF00]">
                404 // EVEN MORE NOTHING FOUND
              </p>
              <h3 className="mt-3 font-display text-2xl font-semibold text-white">
                No useless inventions match your current filters.
              </h3>
              <p className="mt-2 max-w-md text-sm text-[#A1A1AA]">
                Remarkably, you filtered {PRODUCTS.length} items down to
                absolute zero. Reset filters to explore all 12 departments.
              </p>
              <button
                type="button"
                onClick={clearAllFilters}
                className="mt-6 bg-[#C5FF00] px-5 py-2.5 font-display text-xs font-semibold uppercase tracking-[0.16em] text-[#050505] hover:bg-white cursor-pointer"
              >
                Reset All Filters
              </button>
            </div>
          )}
          </div>
        )}
      </div>
    </section>
  );
};
