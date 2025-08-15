import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ArrowRight, Flame, Zap, ShieldCheck, Sparkles } from 'lucide-react';

const heroImages = [
  // High-impact, "dangerous" aesthetics
  'https://images.unsplash.com/photo-1518770660439-4636190af475?q=80&w=1920&auto=format&fit=crop', // neon board
  'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?q=80&w=1920&auto=format&fit=crop', // red flare
  'https://images.unsplash.com/photo-1512374382149-233c42b6a83a?q=80&w=1920&auto=format&fit=crop', // cyberpunk street
  'https://images.unsplash.com/photo-1518770660439-4636190af475?q=80&w=1920&auto=format&fit=crop',
];

const slideVariants = {
  enter: { opacity: 0 },
  center: { opacity: 1 },
  exit: { opacity: 0 },
};

const Index: React.FC = () => {
  const [current, setCurrent] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    if (isPaused) return;
    timerRef.current = window.setInterval(() => {
      setCurrent((c) => (c + 1) % heroImages.length);
    }, 5000);
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
    };
  }, [isPaused]);

  const next = () => setCurrent((c) => (c + 1) % heroImages.length);
  const prev = () => setCurrent((c) => (c - 1 + heroImages.length) % heroImages.length);

  const bullets = useMemo(() => heroImages.map((_, i) => i), []);

  return (
    <div className="min-h-screen bg-black text-white">
      {/* HERO Dangerous Template */}
      <section
        className="relative h-[85vh] w-full overflow-hidden"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
      >
        <div className="absolute inset-0">
          <AnimatePresence initial={false} mode="wait">
            <motion.div
              key={current}
              variants={slideVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.9, ease: 'easeInOut' }}
              className="absolute inset-0 bg-cover bg-center"
              style={{ backgroundImage: `url(${heroImages[current]})` }}
            />
          </AnimatePresence>
          {/* Gradient overlays for the "dangerous" feel */}
          <div className="absolute inset-0 bg-gradient-to-br from-black/80 via-black/40 to-red-900/40" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_10%,rgba(255,0,0,0.25),transparent_45%)]" />
        </div>

        {/* Content */}
        <div className="relative z-10 h-full container mx-auto px-6 md:px-10 flex flex-col justify-center">
          <motion.h1
            initial={{ y: 30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.8 }}
            className="text-5xl md:text-7xl font-extrabold leading-tight tracking-tight"
          >
            Unleash the <span className="text-red-500">Danger</span>
            <br />
            Shop the <span className="text-red-400">Bold</span>
          </motion.h1>
          <motion.p
            initial={{ y: 30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.9, delay: 0.1 }}
            className="mt-4 max-w-2xl text-lg md:text-xl text-white/80"
          >
            High-voltage gear, premium craftsmanship. This is not just shopping—this is an experience.
          </motion.p>

          <motion.div
            initial={{ y: 30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 1, delay: 0.2 }}
            className="mt-8 flex flex-wrap gap-4"
          >
            <a
              href="#featured"
              className="inline-flex items-center gap-2 bg-red-500 text-black font-semibold px-6 py-3 rounded-lg hover:bg-red-400 transition shadow-lg"
            >
              Shop Now <ArrowRight className="w-4 h-4" />
            </a>
            <Link
              to="/learn-more"
              className="inline-flex items-center gap-2 bg-white/10 backdrop-blur px-6 py-3 rounded-lg hover:bg-white/20 transition"
            >
              Learn More <Sparkles className="w-4 h-4" />
            </Link>
          </motion.div>
        </div>

        {/* Controls */}
        <div className="pointer-events-none absolute inset-x-0 bottom-6 flex items-center justify-center gap-2">
          {bullets.map((b) => (
            <button
              key={b}
              onClick={() => setCurrent(b)}
              className={`pointer-events-auto h-2 w-8 rounded-full transition-all ${
                b === current ? 'bg-red-500' : 'bg-white/40 hover:bg-white/70'
              }`}
              aria-label={`Go to slide ${b + 1}`}
            />
          ))}
        </div>

        <div className="pointer-events-none absolute inset-y-0 w-full">
          <button
            onClick={prev}
            className="pointer-events-auto absolute left-4 top-1/2 -translate-y-1/2 bg-white/10 hover:bg-white/20 backdrop-blur px-3 py-2 rounded"
            aria-label="Previous slide"
          >
            ‹
          </button>
          <button
            onClick={next}
            className="pointer-events-auto absolute right-4 top-1/2 -translate-y-1/2 bg-white/10 hover:bg-white/20 backdrop-blur px-3 py-2 rounded"
            aria-label="Next slide"
          >
            ›
          </button>
        </div>
      </section>

      {/* FEATURE STRIP */}
      <section className="container mx-auto px-6 md:px-10 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="rounded-xl border border-white/10 bg-white/5 p-6 backdrop-blur"
          >
            <Flame className="w-8 h-8 text-red-400" />
            <h3 className="mt-3 font-semibold text-xl">Raw Power</h3>
            <p className="text-white/70 mt-2">Products built to perform under pressure—no compromises.</p>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7, delay: 0.05 }}
            className="rounded-xl border border-white/10 bg-white/5 p-6 backdrop-blur"
          >
            <Zap className="w-8 h-8 text-yellow-300" />
            <h3 className="mt-3 font-semibold text-xl">Fast Delivery</h3>
            <p className="text-white/70 mt-2">Lightning-fast fulfillment and tracking—stay in control.</p>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, delay: 0.1 }}
            className="rounded-xl border border-white/10 bg-white/5 p-6 backdrop-blur"
          >
            <ShieldCheck className="w-8 h-8 text-green-400" />
            <h3 className="mt-3 font-semibold text-xl">Trusted Quality</h3>
            <p className="text-white/70 mt-2">Backed by protection and tested materials you can rely on.</p>
          </motion.div>
        </div>
      </section>

      {/* FEATURED GRID */}
      <section id="featured" className="container mx-auto px-6 md:px-10 pb-16">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl md:text-3xl font-bold">Featured</h2>
          <a href="#" className="text-white/70 hover:text-white">View all</a>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[
            'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?q=80&w=1200&auto=format&fit=crop',
            'https://images.unsplash.com/photo-1523275335684-37898b6baf30?q=80&w=1200&auto=format&fit=crop',
            'https://images.unsplash.com/photo-1512496015851-a90fb38ba796?q=80&w=1200&auto=format&fit=crop',
          ].map((src, i) => (
            <motion.div
              key={src}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.05 }}
              className="group relative overflow-hidden rounded-2xl border border-white/10 bg-white/5 backdrop-blur"
            >
              <img src={src} alt="featured" className="h-64 w-full object-cover transition-transform duration-300 group-hover:scale-105" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent" />
              <div className="absolute bottom-0 p-4 flex items-center justify-between w-full">
                <div>
                  <p className="text-white/80">Premium Drop</p>
                  <h3 className="font-semibold text-xl">Limited Edition</h3>
                </div>
                <a href="#" className="inline-flex items-center gap-2 bg-red-500 text-black px-3 py-2 rounded hover:bg-red-400 transition">
                  Buy <ArrowRight className="w-4 h-4" />
                </a>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      <footer className="border-t border-white/10 py-8 text-center text-white/60">
        © {new Date().getFullYear()} Quest Shop — Dare to Discover
      </footer>
    </div>
  );
};

export default Index;
