import React, { useEffect, useRef, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { ProductCard } from '@/components/ProductCard';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, Flame, Zap, ShieldCheck, ChevronLeft, ChevronRight } from 'lucide-react';

interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  image_url: string;
  category: string;
  stock_quantity: number;
  featured: boolean;
}

const heroImages = [
  'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?q=80&w=1920&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1512374382149-233c42b6a83a?q=80&w=1920&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1518770660439-4636190af475?q=80&w=1920&auto=format&fit=crop',
];

const slideVariants = {
  enter: { opacity: 0 },
  center: { opacity: 1 },
  exit: { opacity: 0 },
};

export default function Home() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [current, setCurrent] = useState(0);
  const [paused, setPaused] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    const load = async () => {
      try {
        const { data } = await supabase
          .from('products')
          .select('*')
          .order('featured', { ascending: false })
          .order('created_at', { ascending: false })
          .limit(6);
        setProducts(data || []);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  useEffect(() => {
    if (paused) return;
    timerRef.current = window.setInterval(() => setCurrent((c) => (c + 1) % heroImages.length), 4500);
    return () => { if (timerRef.current) window.clearInterval(timerRef.current); };
  }, [paused]);

  const prev = () => setCurrent((c) => (c - 1 + heroImages.length) % heroImages.length);
  const next = () => setCurrent((c) => (c + 1) % heroImages.length);

  return (
    <div className="min-h-screen bg-black text-white">
      {/* HERO: Dangerous, auto-shifting */}
      <section
        className="relative h-[80vh] w-full overflow-hidden"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
      >
        <div className="absolute inset-0">
          <AnimatePresence initial={false} mode="wait">
            <motion.div
              key={current}
              variants={slideVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.9 }}
              className="absolute inset-0 bg-cover bg-center"
              style={{ backgroundImage: `url(${heroImages[current]})` }}
            />
          </AnimatePresence>
          {/* overlays */}
          <div className="absolute inset-0 bg-gradient-to-br from-black/85 via-black/40 to-red-900/40" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_15%_15%,rgba(255,0,0,0.3),transparent_40%)]" />
        </div>

        <div className="relative z-10 h-full container mx-auto px-6 md:px-10 flex flex-col justify-center">
          <motion.h1
            initial={{ y: 30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.8 }}
            className="text-5xl md:text-7xl font-extrabold leading-tight"
          >
            Welcome to the <span className="text-red-500">Majestic Ecommerce</span>
          </motion.h1>
          <motion.p
            initial={{ y: 30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.9, delay: 0.1 }}
            className="mt-4 max-w-2xl text-lg md:text-xl text-white/80"
          >
            High-voltage gear and premium craftsmanship. This is not just shopping—this is an experience.
          </motion.p>
          <motion.div
            initial={{ y: 30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 1, delay: 0.2 }}
            className="mt-8 flex flex-wrap gap-4"
          >
            <Button asChild className="bg-red-500 text-black hover:bg-red-400">
              <Link to="/shop">Shop Now <ArrowRight className="ml-2 h-4 w-4" /></Link>
            </Button>
            <Button asChild variant="outline" className="border-white/40 text-white hover:bg-white/10">
              <Link to="/learn-more">Learn More</Link>
            </Button>
          </motion.div>
        </div>

        {/* Controls */}
        <div className="absolute inset-x-0 bottom-6 z-20 flex items-center justify-center gap-2">
          {heroImages.map((_, i) => (
            <button
              key={i}
              onClick={() => setCurrent(i)}
              className={`pointer-events-auto h-2 w-8 rounded-full transition-all ${i === current ? 'bg-red-500' : 'bg-white/40 hover:bg-white/70'}`}
              aria-label={`Go to slide ${i + 1}`}
            />
          ))}
        </div>
        <div className="absolute inset-y-0 w-full z-20">
          <button onClick={prev} className="absolute left-4 top-1/2 -translate-y-1/2 bg-white/10 hover:bg-white/20 backdrop-blur p-2 rounded" aria-label="Previous slide">
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button onClick={next} className="absolute right-4 top-1/2 -translate-y-1/2 bg-white/10 hover:bg-white/20 backdrop-blur p-2 rounded" aria-label="Next slide">
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>
      </section>

      {/* Feature strip */}
      <section className="container mx-auto px-6 md:px-10 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="rounded-xl border border-white/10 bg-white/5 p-6 backdrop-blur">
            <Flame className="w-8 h-8 text-red-400" />
            <h3 className="mt-3 font-semibold text-xl">Raw Power</h3>
            <p className="text-white/70 mt-2">Built to perform under pressure—no compromises.</p>
          </div>
          <div className="rounded-xl border border-white/10 bg-white/5 p-6 backdrop-blur">
            <Zap className="w-8 h-8 text-yellow-300" />
            <h3 className="mt-3 font-semibold text-xl">Fast Delivery</h3>
            <p className="text-white/70 mt-2">Lightning-fast fulfillment and tracking—stay in control.</p>
          </div>
          <div className="rounded-xl border border-white/10 bg-white/5 p-6 backdrop-blur">
            <ShieldCheck className="w-8 h-8 text-green-400" />
            <h3 className="mt-3 font-semibold text-xl">Trusted Quality</h3>
            <p className="text-white/70 mt-2">Backed by protection and tested materials you can rely on.</p>
          </div>
        </div>
      </section>

      {/* Featured products preview */}
      <section className="pb-16">
        <div className="container mx-auto px-6 md:px-10">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-semibold">Featured Products</h3>
            <Button asChild className="bg-red-500 text-black hover:bg-red-400"><Link to="/shop">View All</Link></Button>
          </div>
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="h-72 rounded-lg border border-white/10 bg-white/5 animate-pulse" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {products.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          )}
        </div>
      </section>

      <footer className="border-t border-white/10 py-8 text-center text-white/60">
        © {new Date().getFullYear()} Quest Shop — Dare to Discover
      </footer>
    </div>
  );
}
