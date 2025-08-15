import { useEffect } from 'react';
import { useWishlist } from '@/contexts/WishlistContext';
import { useCart } from '@/contexts/CartContext';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Heart, ShoppingCart, ArrowRight, ArrowLeft } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';

export default function WishlistPage() {
  const { items, loading, refreshWishlist, removeFromWishlist } = useWishlist();
  const { addToCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    refreshWishlist();
  }, [refreshWishlist]);

  if (!user) {
    return (
      <div className="container mx-auto px-4 py-8 text-center">
        <h1 className="text-2xl font-bold mb-4">Please sign in to view your wishlist</h1>
        <Button asChild>
          <Link to="/auth">Sign In</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Back Button */}
      <Button
        variant="ghost"
        onClick={() => navigate(-1)}
        className="mb-6 flex items-center gap-2 text-white hover:text-yellow-400"
      >
        <ArrowLeft className="h-4 w-4" />
        Back
      </Button>

      <h1 className="text-3xl font-bold mb-6 flex items-center gap-2">
        <Heart className="h-6 w-6 text-red-500" /> Your Wishlist
      </h1>

      {loading ? (
        <div className="space-y-3">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="h-24 bg-muted rounded-lg animate-pulse" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <Card className="text-center py-12">
          <CardContent>
            <p className="text-muted-foreground mb-4">Your wishlist is empty</p>
            <Button asChild>
              <Link to="/shop">Browse Products</Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {items.map((item) => (
            <Card key={item.id} className="overflow-hidden">
              <img src={item.product.image_url} alt={item.product.name} className="w-full h-48 object-cover" />
              <CardContent className="p-4 space-y-3">
                <div>
                  <h3 className="font-semibold text-lg">{item.product.name}</h3>
                  <p className="text-sm text-muted-foreground line-clamp-2">{item.product.description}</p>
                </div>
                <Separator />
                <div className="flex items-center justify-between">
                  <span className="text-xl font-bold text-primary">₹{item.product.price.toFixed(2)}</span>
                  <div className="flex gap-2">
                    <Button
                      variant="default"
                      style={{ backgroundColor: '#D4AF37', color: 'black' }}
                      onClick={() => addToCart(item.product.id)}
                      disabled={item.product.stock_quantity === 0}
                    >
                      <ShoppingCart className="h-4 w-4 mr-2" /> Add to Cart
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => {
                        addToCart(item.product.id, 1);
                        navigate('/checkout');
                      }}
                    >
                      Buy Now <ArrowRight className="h-4 w-4 ml-2" />
                    </Button>
                  </div>
                </div>
                <div className="text-right">
                  <Button variant="ghost" size="sm" onClick={() => removeFromWishlist(item.product.id)}>Remove</Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}


