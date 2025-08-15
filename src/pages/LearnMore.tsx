import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ShieldCheck, Truck, Sparkles } from 'lucide-react';

const LearnMore: React.FC = () => {
  return (
    <div className="min-h-screen bg-black text-white">
      <header className="container mx-auto px-6 md:px-10 py-6 flex items-center justify-between">
        <Link to="/" className="inline-flex items-center gap-2 text-white/80 hover:text-white">
          <ArrowLeft className="w-4 h-4" /> Back to Home
        </Link>
        <span className="text-white/70">Quest Shop</span>
      </header>

      <section className="container mx-auto px-6 md:px-10 py-12">
        <h1 className="text-4xl md:text-5xl font-extrabold mb-4">About Quest Shop</h1>
        <p className="text-white/70 max-w-3xl">
          We deliver high-performance products designed for those who dare to go further. From cutting-edge tech to 
          premium accessories, everything is curated with quality and speed in mind.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-10">
          <div className="rounded-xl border border-white/10 bg-white/5 p-6 backdrop-blur">
            <ShieldCheck className="w-8 h-8 text-green-400" />
            <h3 className="mt-3 font-semibold text-xl">Quality First</h3>
            <p className="text-white/70 mt-2">Every product goes through rigorous checks to ensure reliability and performance.</p>
          </div>
          <div className="rounded-xl border border-white/10 bg-white/5 p-6 backdrop-blur">
            <Truck className="w-8 h-8 text-yellow-300" />
            <h3 className="mt-3 font-semibold text-xl">Fast Shipping</h3>
            <p className="text-white/70 mt-2">Priority logistics with real-time tracking for a seamless experience.</p>
          </div>
          <div className="rounded-xl border border-white/10 bg-white/5 p-6 backdrop-blur">
            <Sparkles className="w-8 h-8 text-red-400" />
            <h3 className="mt-3 font-semibold text-xl">Curated Drops</h3>
            <p className="text-white/70 mt-2">Unique, limited editions and premium lines released frequently.</p>
          </div>
        </div>

        <div className="mt-12">
          <Link to="/" className="inline-block bg-red-500 text-black px-6 py-3 rounded-lg hover:bg-red-400 transition">Back Home</Link>
        </div>
      </section>

      <footer className="border-t border-white/10 py-8 text-center text-white/60">
        © {new Date().getFullYear()} Quest Shop — Learn More
      </footer>
    </div>
  );
};

export default LearnMore;
