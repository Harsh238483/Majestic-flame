import React, { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { ProductCard } from '@/components/ProductCard';
import { Header } from '@/components/Layout/Header';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Filter, Star } from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useSearch } from '@/contexts/SearchContext';
import { Dialog, DialogContent, DialogClose } from '@/components/ui/dialog';

interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  image_url: string;
  category: string;
  stock_quantity: number;
  featured: boolean;
  rating?: number;
  reviewRate?: number;
  reviewCount?: number;
}

export default function Shop() {
  const [selectedMinReviews, setSelectedMinReviews] = useState<number>(0);
  const [filterOpen, setFilterOpen] = useState(false);
  const [products, setProducts] = useState<Product[]>([]);
  const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const { searchTerm } = useSearch();
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [sortBy, setSortBy] = useState<string>('featured');
  const [categories, setCategories] = useState<string[]>([]);
  const [selectedRating, setSelectedRating] = useState<number>(0);
  const [selectedPrice, setSelectedPrice] = useState<[number, number]>([0, 10000]);
  const [selectedReviewRate, setSelectedReviewRate] = useState<number>(0);

  useEffect(() => {
    fetchProducts();
  }, []);

  useEffect(() => {
    filterAndSortProducts();
  }, [products, searchTerm, selectedCategory, sortBy, selectedRating, selectedPrice, selectedReviewRate, selectedMinReviews]);

  const fetchProducts = async () => {
    try {
      const { data, error } = await supabase
        .from('products')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;

      const raw = data || [];
      // Merge review metrics from localStorage (where Product page stores user reviews)
      const augmented = raw.map((p: any) => {
        let reviewCount = 0;
        let reviewRate = 0;
        try {
          const saved = localStorage.getItem(`product_${p.id}`);
          if (saved) {
            const sp = JSON.parse(saved);
            const reviews = Array.isArray(sp?.reviews) ? sp.reviews : [];
            reviewCount = reviews.length;
            reviewRate = reviews.length
              ? reviews.reduce((sum: number, r: any) => sum + (r?.rating || 0), 0) / reviews.length
              : 0;
          }
        } catch {}
        return { ...p, reviewCount, reviewRate: Number(reviewRate.toFixed(1)) } as Product;
      });

      setProducts(augmented);
      try { localStorage.setItem('products_cache', JSON.stringify(augmented)); } catch {}
      
      // Extract unique categories
      const uniqueCategories = [...new Set(raw.map((p: any) => p.category))];
      setCategories(uniqueCategories);
    } catch (error) {
      console.error('Error fetching products:', error);
    } finally {
      setLoading(false);
    }
  };

  const filterAndSortProducts = () => {
    let filtered = [...products];
    // Filter by minimum review count
    if (selectedMinReviews > 0) {
      filtered = filtered.filter(product => (product.reviewCount ?? 0) >= selectedMinReviews);
    }

    // Filter by search term
    if (searchTerm) {
      filtered = filtered.filter(product =>
        product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        product.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        product.category.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Filter by category
    if (selectedCategory !== 'all') {
      filtered = filtered.filter(product => product.category === selectedCategory);
    }

    // Filter by rating (use reviewRate if available, otherwise fallback to product.rating)
    if (selectedRating > 0) {
      filtered = filtered.filter(product => {
        const effective = (product.reviewRate ?? product.rating ?? 0);
        return effective >= selectedRating;
      });
    }

    // Filter by price
    filtered = filtered.filter(product => product.price >= selectedPrice[0] && product.price <= selectedPrice[1]);

    // Filter by review rate (uses same effective rating metric)
    if (selectedReviewRate > 0) {
      filtered = filtered.filter(product => {
        const effective = (product.reviewRate ?? product.rating ?? 0);
        return effective >= selectedReviewRate;
      });
    }

    // Sort products
    switch (sortBy) {
      case 'featured':
        filtered = filtered.sort((a, b) => {
          if (a.featured && !b.featured) return -1;
          if (!a.featured && b.featured) return 1;
          return 0;
        });
        break;
      case 'price-low':
        filtered = filtered.sort((a, b) => a.price - b.price);
        break;
      case 'price-high':
        filtered = filtered.sort((a, b) => b.price - a.price);
        break;
      case 'name':
        filtered = filtered.sort((a, b) => a.name.localeCompare(b.name));
        break;
      default:
        break;
    }

    setFilteredProducts(filtered);
  };

  // Active filters count and reset utility
  const activeFiltersCount = [
    selectedMinReviews > 0,
    selectedCategory !== 'all',
    selectedRating > 0,
    selectedPrice[0] !== 0 || selectedPrice[1] !== 10000,
    selectedReviewRate > 0,
  ].filter(Boolean).length;

  const resetFilters = () => {
    setSelectedMinReviews(0);
    setSelectedCategory('all');
    setSortBy('featured');
    setSelectedRating(0);
    setSelectedPrice([0, 10000]);
    setSelectedReviewRate(0);
    setFilterOpen(false);
    filterAndSortProducts();
  };

  if (loading) {
    return (
      <div className="min-h-screen">
        <Header />
        <div className="container mx-auto px-4 py-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {[...Array(8)].map((_, index) => (
              <div key={index} className="bg-muted animate-pulse rounded-lg h-96" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">

      {/* Filters Section */}
      <section className="border-b bg-background sticky top-16 z-40">
        <div className="container mx-auto px-4 py-4">
          <div className="flex flex-col gap-3">
            {/* Active filter chips */}
            <div className="flex flex-wrap items-center gap-2">
              {activeFiltersCount === 0 ? (
                <span className="text-sm text-muted-foreground">No filters applied</span>
              ) : (
                <>
                  {selectedCategory !== 'all' && (
                    <Badge variant="secondary" className="cursor-pointer" onClick={() => setSelectedCategory('all')}>
                      Category: {selectedCategory} ×
                    </Badge>
                  )}
                  {selectedMinReviews > 0 && (
                    <Badge variant="secondary" className="cursor-pointer" onClick={() => setSelectedMinReviews(0)}>
                      Min Reviews: {selectedMinReviews} ×
                    </Badge>
                  )}
                  {selectedRating > 0 && (
                    <Badge variant="secondary" className="cursor-pointer" onClick={() => setSelectedRating(0)}>
                      Rating: {selectedRating}★ ×
                    </Badge>
                  )}
                  {(selectedPrice[0] !== 0 || selectedPrice[1] !== 10000) && (
                    <Badge variant="secondary" className="cursor-pointer" onClick={() => setSelectedPrice([0, 10000])}>
                      Price: ₹{selectedPrice[0]} - ₹{selectedPrice[1]} ×
                    </Badge>
                  )}
                  {selectedReviewRate > 0 && (
                    <Badge variant="secondary" className="cursor-pointer" onClick={() => setSelectedReviewRate(0)}>
                      Review Rate: {selectedReviewRate}+ ×
                    </Badge>
                  )}
                </>
              )}
            </div>

            {/* Controls */}
            <div className="flex items-center gap-2 justify-end">
              <Button onClick={() => setFilterOpen(true)} className="flex items-center gap-2">
                <Filter className="h-5 w-5" />
                Filters
                {activeFiltersCount > 0 && (
                  <Badge variant="secondary" className="ml-1">{activeFiltersCount}</Badge>
                )}
              </Button>
              {activeFiltersCount > 0 && (
                <Button variant="outline" onClick={resetFilters}>
                  Clear
                </Button>
              )}
            </div>
          </div>
          {/* Filter Dialog */}
          <Dialog open={filterOpen} onOpenChange={setFilterOpen}>
            <DialogContent>
              <h3 className="text-lg font-bold mb-4">Filter Products</h3>
              <div className="flex flex-col gap-4">
                {/* Minimum Reviews Filter */}
                <Select value={selectedMinReviews.toString()} onValueChange={v => setSelectedMinReviews(Number(v))}>
                  <SelectTrigger className="w-32">
                    <SelectValue placeholder="Min Reviews" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="0">Any</SelectItem>
                    {[1,5,10,20,50,100].map(r => (
                      <SelectItem key={r} value={r.toString()}>{r}+</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                  <SelectTrigger className="w-40">
                    <SelectValue placeholder="Category" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Categories</SelectItem>
                    {categories.map((category) => (
                      <SelectItem key={category} value={category}>
                        {category}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <Select value={sortBy} onValueChange={setSortBy}>
                  <SelectTrigger className="w-40">
                    <SelectValue placeholder="Sort by" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="featured">Featured</SelectItem>
                    <SelectItem value="price-low">Price: Low to High</SelectItem>
                    <SelectItem value="price-high">Price: High to Low</SelectItem>
                    <SelectItem value="name">Name</SelectItem>
                  </SelectContent>
                </Select>

                {/* Rating Filter */}
                <Select value={selectedRating.toString()} onValueChange={v => setSelectedRating(Number(v))}>
                  <SelectTrigger className="w-32">
                    <SelectValue placeholder="Rating" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="0">All Ratings</SelectItem>
                    {[5,4,3,2,1].map(r => (
                      <SelectItem key={r} value={r.toString()}>{r} stars & up</SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                {/* Price Filter (simple min/max) */}
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    min={0}
                    max={selectedPrice[1]}
                    value={selectedPrice[0]}
                    onChange={e => setSelectedPrice([Number(e.target.value), selectedPrice[1]])}
                    className="w-24 border border-primary rounded px-3 py-2 bg-black text-white placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-primary"
                    placeholder="Min ₹"
                  />
                  <span className="text-white">-</span>
                  <input
                    type="number"
                    min={selectedPrice[0]}
                    value={selectedPrice[1]}
                    onChange={e => setSelectedPrice([selectedPrice[0], Number(e.target.value)])}
                    className="w-24 border border-primary rounded px-3 py-2 bg-black text-white placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-primary"
                    placeholder="Max ₹"
                  />
                </div>

                {/* Review Rate Filter */}
                <Select value={selectedReviewRate.toString()} onValueChange={v => setSelectedReviewRate(Number(v))}>
                  <SelectTrigger className="w-32">
                    <SelectValue placeholder="Review Rate" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="0">All Reviews</SelectItem>
                    {[5,4,3,2,1].map(r => (
                      <SelectItem key={r} value={r.toString()}>{r} & up</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="mt-6 grid grid-cols-2 gap-3">
                <Button variant="outline" onClick={resetFilters}>Reset Filters</Button>
                <DialogClose asChild>
                  <Button onClick={() => {
                    setFilterOpen(false);
                    filterAndSortProducts();
                  }}>Apply Filters</Button>
                </DialogClose>
              </div>
            </DialogContent>
          </Dialog>
        </div>
  </section>

      {/* Products Grid */}
      <section id="shop-grid" className="py-8">
        <div className="container mx-auto px-4">
          {filteredProducts.length === 0 ? (
            <div className="text-center py-12">
              <h3 className="text-lg font-semibold mb-2">No products found</h3>
              <p className="text-muted-foreground">
                Try adjusting your search or filter criteria
              </p>
            </div>
          ) : (
            <>
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold">
                  {searchTerm || selectedCategory !== 'all' 
                    ? `Found ${filteredProducts.length} products` 
                    : 'All Products'
                  }
                </h2>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {filteredProducts.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            </>
          )}
        </div>
      </section>
    </div>
  );
}