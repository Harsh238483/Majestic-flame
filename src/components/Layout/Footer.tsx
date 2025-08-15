import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { 
  ChevronDown, 
  ChevronUp, 
  Package, 
  Mail,
  Facebook,
  Twitter,
  Instagram,
  Youtube
} from 'lucide-react';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible';

export function Footer() {
  const [companyOpen, setCompanyOpen] = useState(false);
  const [supportOpen, setSupportOpen] = useState(false);
  const [email, setEmail] = useState('');

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    // Handle newsletter subscription
    console.log('Subscribe:', email);
    setEmail('');
  };

  return (
    <footer className="mt-auto bg-black border-t border-[#D4AF37]/30">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand Section */}
          <div className="space-y-4">
            <Link to="/" className="flex items-center space-x-2">
              <div className="h-8 w-8 rounded-lg flex items-center justify-center bg-[#D4AF37]">
                <Package className="h-5 w-5 text-black" />
              </div>
              <span className="text-xl font-bold text-[#D4AF37]">
                RoyalShop
              </span>
            </Link>
            <p className="text-sm text-neutral-300">
              Experience luxury shopping with our premium collection of products crafted for royalty.
            </p>
            <div className="flex space-x-4">
              <Button variant="ghost" size="sm" className="text-[#D4AF37] hover:text-white hover:bg-[#D4AF37]/10">
                <Facebook className="h-4 w-4" />
              </Button>
              <Button variant="ghost" size="sm" className="text-[#D4AF37] hover:text-white hover:bg-[#D4AF37]/10">
                <Twitter className="h-4 w-4" />
              </Button>
              <Button variant="ghost" size="sm" className="text-[#D4AF37] hover:text-white hover:bg-[#D4AF37]/10">
                <Instagram className="h-4 w-4" />
              </Button>
              <Button variant="ghost" size="sm" className="text-[#D4AF37] hover:text-white hover:bg-[#D4AF37]/10">
                <Youtube className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {/* Company Section */}
          <div className="space-y-4">
            <Collapsible open={companyOpen} onOpenChange={setCompanyOpen}>
              <CollapsibleTrigger asChild>
                <Button variant="ghost" className="w-full justify-between p-0 h-auto text-[#D4AF37] hover:text-white hover:bg-[#D4AF37]/10">
                  <h3 className="font-semibold">Company</h3>
                  {companyOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                </Button>
              </CollapsibleTrigger>
              <CollapsibleContent className="space-y-3 mt-3">
                <Link to="/about" className="block text-sm text-neutral-300 hover:text-[#D4AF37] transition-colors">
                  About Us
                </Link>
                <Link to="/privacy" className="block text-sm text-neutral-300 hover:text-[#D4AF37] transition-colors">
                  Privacy Policy
                </Link>
                <Link to="/guidelines" className="block text-sm text-neutral-300 hover:text-[#D4AF37] transition-colors">
                  Rules & Guidelines
                </Link>
                <Link to="/staff-terms" className="block text-sm text-neutral-300 hover:text-[#D4AF37] transition-colors">
                  Staff Terms
                </Link>
              </CollapsibleContent>
            </Collapsible>
          </div>

          {/* Support Section */}
          <div className="space-y-4">
            <Collapsible open={supportOpen} onOpenChange={setSupportOpen}>
              <CollapsibleTrigger asChild>
                <Button variant="ghost" className="w-full justify-between p-0 h-auto text-[#D4AF37] hover:text-white hover:bg-[#D4AF37]/10">
                  <h3 className="font-semibold">Support</h3>
                  {supportOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                </Button>
              </CollapsibleTrigger>
              <CollapsibleContent className="space-y-3 mt-3">
                <Link to="/faq" className="block text-sm text-neutral-300 hover:text-[#D4AF37] transition-colors">
                  FAQ
                </Link>
                <Link to="/shipping" className="block text-sm text-neutral-300 hover:text-[#D4AF37] transition-colors">
                  Shipping Info
                </Link>
                <Link to="/returns" className="block text-sm text-neutral-300 hover:text-[#D4AF37] transition-colors">
                  Royal Return Policy
                </Link>
                <Link to="/report" className="block text-sm text-neutral-300 hover:text-[#D4AF37] transition-colors">
                  Report Issue
                </Link>
              </CollapsibleContent>
            </Collapsible>
          </div>

          {/* Join Us & Subscribe Section */}
          <div className="space-y-6">
            <div className="space-y-3">
              <h3 className="font-semibold text-[#D4AF37]">Join Us</h3>
              <Link to="/apply-staff">
                <Button variant="outline" size="sm" className="w-full border-[#D4AF37] text-[#D4AF37] hover:bg-[#D4AF37]/10">
                  Apply for Staff
                </Button>
              </Link>
            </div>

            <div className="space-y-3">
              <h3 className="font-semibold text-[#D4AF37]">Subscribe</h3>
              <p className="text-sm text-neutral-300">
                Get exclusive offers and updates
              </p>
              <form onSubmit={handleSubscribe} className="space-y-2">
                <Input
                  type="email"
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
                <Button type="submit" size="sm" className="w-full border border-[#D4AF37] text-[#D4AF37] hover:bg-[#D4AF37]/10">
                  <Mail className="h-4 w-4 mr-2" />
                  Subscribe
                </Button>
              </form>
            </div>
          </div>
        </div>
        
        <div className="mt-8 pt-8 text-center text-sm text-neutral-400 border-t border-[#D4AF37]/30">
          <p className="tracking-wide">
            © 2024 RoyalShop — Crafted with <span className="text-[#D4AF37]">royal</span> excellence.
          </p>
        </div>
      </div>
    </footer>
  );
}