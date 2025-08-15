import React from 'react';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Heart, ShoppingCart, Star, ArrowRight } from 'lucide-react';
import { useCart } from '@/contexts/CartContext';
import { useWishlist } from '@/contexts/WishlistContext';
import { useAuth } from '@/contexts/AuthContext';
import { cn } from '@/lib/utils';
import { useNavigate, Link } from 'react-router-dom';

interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  image_url: string;
  category: string;
  stock_quantity: number;
  featured: boolean;
  reviewRate?: number; // average rating (1-5)
  reviewCount?: number; // number of written reviews
}

interface ProductCardProps {
  product: Product;
  className?: string;
}

export function ProductCard({ product, className }: ProductCardProps) {
  const { addToCart } = useCart();
  const { isInWishlist, addToWishlist, removeFromWishlist } = useWishlist();
  const { user } = useAuth();
  const navigate = useNavigate();

  const inWishlist = isInWishlist(product.id);

  const handleWishlistClick = () => {
    if (inWishlist) {
      removeFromWishlist(product.id);
    } else {
      addToWishlist(product.id);
    }
  };

  const handleAddToCart = async () => {
    await addToCart(product.id);
  };

  const handleBuyNow = async () => {
    await addToCart(product.id, 1);
    navigate('/checkout');
  };

  return (
    <Card className={cn("group overflow-hidden bg-gradient-card border-0 shadow-md hover:shadow-xl transition-all duration-300 hover:-translate-y-1", className)}>
      <CardContent className="p-0">
        <div className="relative overflow-hidden">
          <Link to={`/product/${product.id}`} state={{ product }}>
            <img
              src={product.image_url || '/placeholder.svg'}
              alt={product.name}
              className="w-full h-48 object-cover transition-transform duration-300 group-hover:scale-105 cursor-pointer"
            />
          </Link>
          {product.featured && (
            <Badge className="absolute top-2 left-2 bg-gradient-primary border-0">
              Featured
            </Badge>
          )}
          {user && (
            <Button
              variant="ghost"
              size="sm"
              className={cn(
                "absolute top-2 right-2 h-8 w-8 p-0 bg-background/80 backdrop-blur",
                inWishlist ? "text-red-500" : "text-muted-foreground"
              )}
              onClick={handleWishlistClick}
            >
              <Heart className={cn("h-4 w-4", inWishlist && "fill-current")} />
            </Button>
          )}
        </div>
        
        <div className="p-4">
          <div className="flex items-start justify-between mb-2">
            <div>
              <Link to={`/product/${product.id}`} state={{ product }}>
                <h3 className="font-semibold text-lg leading-tight line-clamp-2 mb-1 cursor-pointer hover:text-primary transition-colors">
                  {product.name}
                </h3>
              </Link>
              <p className="text-sm text-muted-foreground mb-2">
                {product.category}
              </p>
            </div>
          </div>
          
          <p className="text-sm text-muted-foreground line-clamp-2 mb-3">
            {product.description}
          </p>
          
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <span className="text-2xl font-bold text-primary">
                ₹{product.price.toFixed(2)}
              </span>
            </div>
            
            <div className="flex items-center space-x-1 text-yellow-500">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className={"h-4 w-4" + ((product.reviewRate ?? 0) > i ? " fill-current" : "")}/>
              ))}
              <span className="text-sm text-muted-foreground ml-1">
                {typeof product.reviewRate === 'number' ? `${product.reviewRate} star${product.reviewRate !== 1 ? 's' : ''}` : '0 star'}
                {typeof product.reviewCount === 'number' && product.reviewCount > 0
                  ? ` • ${product.reviewCount} review${product.reviewCount > 1 ? 's' : ''}`
                  : ' • No reviews yet'}
              </span>
            </div>
          </div>
          
          {product.stock_quantity <= 5 && product.stock_quantity > 0 && (
            <Badge variant="destructive" className="mt-2">
              Only {product.stock_quantity} left!
            </Badge>
          )}
          
          {product.stock_quantity === 0 && (
            <Badge variant="secondary" className="mt-2">
              Out of Stock
            </Badge>
          )}
        </div>
      </CardContent>
      
      <CardFooter className="p-4 pt-0">
        <div className="flex w-full gap-2">
          <Button 
            onClick={handleAddToCart}
            disabled={product.stock_quantity === 0}
            style={{ backgroundColor: '#D4AF37', color: 'black' }}
            className="flex-1 hover:opacity-90 transition-opacity"
          >
            <ShoppingCart className="h-4 w-4 mr-2" />
            {product.stock_quantity === 0 ? 'Out of Stock' : 'Add to Cart'}
          </Button>
          <Button 
            onClick={handleBuyNow}
            disabled={product.stock_quantity === 0}
            className="flex-1 bg-white text-black hover:bg-white/90"
            variant="default"
          >
            Buy Now <ArrowRight className="h-4 w-4 ml-2" />
          </Button>
        </div>
      </CardFooter>
    </Card>
  );
}