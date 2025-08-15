import React, { useMemo, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/contexts/AuthContext';
import { useCart } from '@/contexts/CartContext';
import { useWishlist } from '@/contexts/WishlistContext';
import Crown3D from '@/components/Crown3D';
import { 
  ShoppingCart, 
  Heart, 
  User, 
  Search,
  LogOut,
  Settings,
  Package
} from 'lucide-react';
import { ThemeToggle } from '@/components/ThemeToggle';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useProfile } from '@/hooks/useProfile';
import { useSearch } from '@/contexts/SearchContext';

export function Header() {
  const { user, signOut } = useAuth();
  const { totalItems } = useCart();
  const { items: wishlistItems } = useWishlist();
  const navigate = useNavigate();
  const location = useLocation();
  const { profile } = useProfile();
  const { searchTerm, setSearchTerm, addToHistory, history, clearHistory } = useSearch();
  const [showHistory, setShowHistory] = useState(false);

  const hideSearch = useMemo(() => {
    // Hide search on checkout and product detail pages
    return location.pathname.startsWith('/checkout') || location.pathname.startsWith('/product/');
  }, [location.pathname]);

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
  };

  const computeDisplayName = () => {
    const first = profile?.first_name?.trim() || '';
    const last = profile?.last_name?.trim() || '';
    const full = `${first} ${last}`.trim();
    if (full) return full;
    const stored = typeof window !== 'undefined' ? localStorage.getItem('user_first_name') : null;
    if (stored) return stored;
    const fromEmail = user?.email?.split('@')[0] || '';
    if (!fromEmail) return 'User';
    return fromEmail.charAt(0).toUpperCase() + fromEmail.slice(1);
  };

  const displayName = computeDisplayName();
  const avatarUrl = profile?.avatar_url || undefined;

  return (
    <header className="border-b sticky top-0 z-[2000] bg-black/70 backdrop-blur supports-[backdrop-filter]:bg-black/50">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between gap-4">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2">
            <div className="h-8 w-8 bg-gradient-primary rounded-lg flex items-center justify-center">
              {/* <Crown3D size={32} /> */}
              <span className="text-white font-bold text-sm">R</span>
            </div>
            <span className="text-xl font-bold bg-gradient-primary bg-clip-text text-transparent">
              RoyalShop
            </span>
          </Link>

          {/* Search Bar */}
          {!hideSearch && (
            <div className="hidden md:flex flex-1 max-w-lg mx-8">
              <div className="relative w-full">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                <Input
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  onFocus={() => setShowHistory(true)}
                  onBlur={() => setTimeout(() => setShowHistory(false), 100)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      addToHistory(searchTerm);
                      if (!location.pathname.startsWith('/shop')) navigate('/shop');
                    }
                  }}
                  placeholder="Search products..."
                  className="pl-10 w-full"
                />
                {showHistory && history.length > 0 && (
                  <div className="absolute mt-2 w-full bg-background border rounded-md shadow z-50 max-h-64 overflow-auto">
                    {history.map((item, idx) => (
                      <button
                        key={idx}
                        className="w-full text-left px-3 py-2 hover:bg-muted"
                        onMouseDown={(e) => {
                          e.preventDefault();
                          setSearchTerm(item);
                          addToHistory(item);
                          if (!location.pathname.startsWith('/shop')) navigate('/shop');
                        }}
                      >
                        {item}
                      </button>
                    ))}
                    <div className="border-t">
                      <button
                        className="w-full text-left px-3 py-2 text-sm text-muted-foreground hover:text-foreground"
                        onMouseDown={(e) => {
                          e.preventDefault();
                          clearHistory();
                        }}
                      >
                        Clear history
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Navigation */}
          <nav className="flex items-center space-x-4">
            <ThemeToggle />
                        {user ? (
              <>
                {/* Wishlist */}
                <Button variant="ghost" size="sm" asChild>
                  <Link to="/wishlist" className="relative">
                    <Heart className="h-5 w-5" />
                    {wishlistItems.length > 0 && (
                      <Badge 
                        variant="destructive" 
                        className="absolute -top-2 -right-2 h-5 w-5 flex items-center justify-center p-0 text-xs"
                      >
                        {wishlistItems.length}
                      </Badge>
                    )}
                    <span className="sr-only">Wishlist</span>
                  </Link>
                </Button>

                {/* Cart */}
                <Button variant="ghost" size="sm" asChild>
                  <Link to="/cart" className="relative">
                    <ShoppingCart className="h-5 w-5" />
                    {totalItems > 0 && (
                      <Badge 
                        variant="destructive" 
                        className="absolute -top-2 -right-2 h-5 w-5 flex items-center justify-center p-0 text-xs"
                      >
                        {totalItems}
                      </Badge>
                    )}
                    <span className="sr-only">Shopping cart</span>
                  </Link>
                </Button>

                {/* User Menu */}
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="sm" className="flex items-center gap-2">
                      <Avatar className="h-6 w-6">
                        <AvatarImage src={avatarUrl} alt={displayName} />
                        <AvatarFallback>{displayName?.charAt(0)}</AvatarFallback>
                      </Avatar>
                      <span className="hidden md:inline text-sm max-w-[10rem] truncate">{displayName}</span>
                      <span className="sr-only">User menu</span>
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-56">
                    <DropdownMenuLabel>
                      <div className="flex flex-col space-y-1">
                        <p className="text-sm font-medium leading-none">{displayName}</p>
                        <p className="text-xs text-muted-foreground">{user.email}</p>
                      </div>
                    </DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem asChild>
                      <Link to="/profile" className="cursor-pointer">
                        <Settings className="mr-2 h-4 w-4" />
                        Profile Settings
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link to="/track" className="cursor-pointer">
                        <Package className="mr-2 h-4 w-4" />
                        Order Tracking & Instructions
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={handleSignOut} className="cursor-pointer">
                      <LogOut className="mr-2 h-4 w-4" />
                      Sign out
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </>
            ) : (
              <div className="flex items-center space-x-2">
                <Button variant="ghost" size="sm" asChild>
                  <Link to="/auth">Sign In</Link>
                </Button>
                <Button size="sm" asChild>
                  <Link to="/auth">Get Started</Link>
                </Button>
              </div>
            )}
          </nav>
        </div>

          {/* Mobile Search removed per request */}
      </div>
    </header>
  );
}