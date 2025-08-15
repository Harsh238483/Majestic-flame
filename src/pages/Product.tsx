import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import { Star, ArrowLeft, ShoppingCart, ArrowRight, Upload, X, Play } from 'lucide-react';
import { useCart } from '@/contexts/CartContext';
import { useToast } from '@/hooks/use-toast';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import Loading3D from '@/components/Loading3D';
import { supabase } from '@/integrations/supabase/client';

interface Product {
  id: string;
  name: string;
  price: number;
  category: string;
  description: string;
  image: string;
  images: string[]; // Multiple images for gallery
  instructions: string; // Product instructions
  rating: number;
  reviews: Review[];
}

interface Review {
  id: string;
  userName: string;
  rating: number;
  comment: string;
  date: string;
  media?: {
    type: 'image' | 'video';
    url: string;
  };
}

const ProductPage = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const { addToCart } = useCart();
  const { toast } = useToast();
  
  const [quantity, setQuantity] = useState(1);
  const [loadingReviews, setLoadingReviews] = useState(false);
  const [customQuantity, setCustomQuantity] = useState('');
  const [reviewName, setReviewName] = useState('');
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [showCustomQuantity, setShowCustomQuantity] = useState(false);
  const [product, setProduct] = useState<Product | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [selectedMedia, setSelectedMedia] = useState<File | null>(null);
  const [mediaPreview, setMediaPreview] = useState<string | null>(null);
  const [selectedImage, setSelectedImage] = useState(0);
  const [showInstructions, setShowInstructions] = useState(false);

  // Mock product data based on ID
  const getMockProduct = (productId: string): Product => {
    const products: { [key: string]: Product } = {
      '1': {
        id: '1',
        name: 'Wireless Headphones',
        price: 299.99,
        category: 'Electronics',
        description: 'Premium noise-cancelling wireless headphones with superior sound quality and 30-hour battery life',
        image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&h=500&fit=crop',
                 images: [
           'https://via.placeholder.com/600x400/FFD700/000000?text=Wireless+Headphones+1',
           'https://via.placeholder.com/600x400/FFD700/000000?text=Wireless+Headphones+2',
           'https://via.placeholder.com/600x400/FFD700/000000?text=Wireless+Headphones+3',
           'https://via.placeholder.com/600x400/FFD700/000000?text=Wireless+Headphones+4',
           'https://via.placeholder.com/600x400/FFD700/000000?text=Wireless+Headphones+5'
         ],
                 instructions: '1. Charge the headphones for 2 hours before first use\n2. Press and hold the power button for 3 seconds to turn on\n3. Use the volume buttons to adjust sound level\n4. Double-tap the play button to skip tracks\n5. Long press the noise-cancelling button to toggle modes\n6. Connect to your device via Bluetooth settings\n7. Adjust the headband for comfortable fit\n8. Clean the ear cushions regularly with a soft cloth\n9. Store in the provided case when not in use\n10. Update firmware through the companion app for best performance',
        rating: 5.0,
        reviews: []
      },
      '2': {
        id: '2',
        name: 'Smart Watch',
        price: 199.99,
        category: 'Electronics',
        description: 'Advanced fitness tracking smartwatch with heart rate monitor, GPS, and water resistance up to 50m',
        image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500&h=500&fit=crop',
                 images: [
           'https://via.placeholder.com/600x400/FFD700/000000?text=Smart+Watch+1',
           'https://via.placeholder.com/600x400/FFD700/000000?text=Smart+Watch+2',
           'https://via.placeholder.com/600x400/FFD700/000000?text=Smart+Watch+3',
           'https://via.placeholder.com/600x400/FFD700/000000?text=Smart+Watch+4',
           'https://via.placeholder.com/600x400/FFD700/000000?text=Smart+Watch+5'
         ],
                 instructions: '1. Download the companion app on your smartphone\n2. Charge the watch using the magnetic charger\n3. Pair with your phone via Bluetooth\n4. Set up your fitness goals in the app\n5. Wear the watch snugly for accurate heart rate monitoring\n6. Enable GPS for outdoor activities\n7. Customize watch faces through the app\n8. Set up notifications for calls and messages\n9. Use water resistance for swimming (up to 50m)\n10. Sync data regularly for accurate health tracking',
        rating: 4.5,
        reviews: []
      },
      '3': {
        id: '3',
        name: 'Gaming Laptop',
        price: 899.99,
        category: 'Electronics',
        description: 'High-performance gaming laptop with RTX graphics, 16GB RAM, and 1TB SSD for ultimate gaming experience',
        image: 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=500&h=500&fit=crop',
                 images: [
           'https://via.placeholder.com/600x400/FFD700/000000?text=Gaming+Laptop+1',
           'https://via.placeholder.com/600x400/FFD700/000000?text=Gaming+Laptop+2',
           'https://via.placeholder.com/600x400/FFD700/000000?text=Gaming+Laptop+3',
           'https://via.placeholder.com/600x400/FFD700/000000?text=Gaming+Laptop+4',
           'https://via.placeholder.com/600x400/FFD700/000000?text=Gaming+Laptop+5'
         ],
        instructions: '1. Connect the power adapter and charge fully before first use\n2. Press the power button to start the laptop\n3. Follow the Windows setup wizard\n4. Install your preferred gaming software\n5. Keep the laptop on a flat surface for proper ventilation',
        rating: 4.8,
        reviews: []
      },
      '4': {
        id: '4',
        name: 'Gaming Mouse',
        price: 79.99,
        category: 'Electronics',
        description: 'Precision gaming mouse with 25K DPI sensor, customizable RGB lighting, and programmable buttons',
        image: 'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=500&h=500&fit=crop',
                 images: [
           'https://via.placeholder.com/600x400/FFD700/000000?text=Gaming+Mouse+1',
           'https://via.placeholder.com/600x400/FFD700/000000?text=Gaming+Mouse+2',
           'https://via.placeholder.com/600x400/FFD700/000000?text=Gaming+Mouse+3',
           'https://via.placeholder.com/600x400/FFD700/000000?text=Gaming+Mouse+4',
           'https://via.placeholder.com/600x400/FFD700/000000?text=Gaming+Mouse+5'
         ],
        instructions: '1. Connect the mouse to your computer via USB\n2. Install the gaming software from the manufacturer website\n3. Customize DPI settings for your gaming preference\n4. Program the side buttons for your favorite games\n5. Adjust RGB lighting through the software',
        rating: 4.6,
        reviews: []
      },
      '5': {
        id: '5',
        name: 'Mechanical Keyboard',
        price: 149.99,
        category: 'Electronics',
        description: 'Premium mechanical keyboard with Cherry MX switches, aluminum frame, and customizable RGB backlighting',
        image: 'https://images.unsplash.com/photo-1541140532154-b024d705b90a?w=500&h=500&fit=crop',
                 images: [
           'https://via.placeholder.com/600x400/FFD700/000000?text=Mechanical+Keyboard+1',
           'https://via.placeholder.com/600x400/FFD700/000000?text=Mechanical+Keyboard+2',
           'https://via.placeholder.com/600x400/FFD700/000000?text=Mechanical+Keyboard+3',
           'https://via.placeholder.com/600x400/FFD700/000000?text=Mechanical+Keyboard+4',
           'https://via.placeholder.com/600x400/FFD700/000000?text=Mechanical+Keyboard+5'
         ],
        instructions: '1. Connect the keyboard to your computer via USB\n2. Download the RGB software for customization\n3. Choose your preferred switch type (Red/Blue/Brown)\n4. Customize key bindings and macros\n5. Adjust RGB lighting effects and brightness',
        rating: 4.7,
        reviews: []
      },
      '6': {
        id: '6',
        name: 'Wireless Earbuds',
        price: 129.99,
        category: 'Electronics',
        description: 'True wireless earbuds with active noise cancellation, 24-hour battery life, and touch controls',
        image: 'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=500&h=500&fit=crop',
                 images: [
           'https://via.placeholder.com/600x400/FFD700/000000?text=Wireless+Earbuds+1',
           'https://via.placeholder.com/600x400/FFD700/000000?text=Wireless+Earbuds+2',
           'https://via.placeholder.com/600x400/FFD700/000000?text=Wireless+Earbuds+3',
           'https://via.placeholder.com/600x400/FFD700/000000?text=Wireless+Earbuds+4',
           'https://via.placeholder.com/600x400/FFD700/000000?text=Wireless+Earbuds+5'
         ],
        instructions: '1. Open the charging case and remove both earbuds\n2. The earbuds will automatically enter pairing mode\n3. Go to Bluetooth settings on your device and select the earbuds\n4. Place earbuds in your ears with the correct orientation\n5. Use touch gestures to control music and calls',
        rating: 4.4,
        reviews: []
      },
      '7': {
        id: '7',
        name: '4K Gaming Monitor',
        price: 399.99,
        category: 'Electronics',
        description: 'Ultra-wide 4K monitor with 144Hz refresh rate, 1ms response time, and HDR support for immersive gaming',
        image: 'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=500&h=500&fit=crop',
                 images: [
           'https://via.placeholder.com/600x400/FFD700/000000?text=4K+Gaming+Monitor+1',
           'https://via.placeholder.com/600x400/FFD700/000000?text=4K+Gaming+Monitor+2',
           'https://via.placeholder.com/600x400/FFD700/000000?text=4K+Gaming+Monitor+3',
           'https://via.placeholder.com/600x400/FFD700/000000?text=4K+Gaming+Monitor+4',
           'https://via.placeholder.com/600x400/FFD700/000000?text=4K+Gaming+Monitor+5'
         ],
        instructions: '1. Unbox the monitor and attach the stand\n2. Connect the power cable and turn on the monitor\n3. Connect to your computer via HDMI or DisplayPort\n4. Adjust the monitor settings for optimal gaming performance\n5. Enable G-Sync or FreeSync if your graphics card supports it',
        rating: 4.9,
        reviews: []
      },
      '8': {
        id: '8',
        name: 'Gaming Headset',
        price: 89.99,
        category: 'Electronics',
        description: '7.1 surround sound gaming headset with noise-cancelling microphone and comfortable memory foam ear cushions',
        image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&h=500&fit=crop',
                 images: [
           'https://via.placeholder.com/600x400/FFD700/000000?text=Gaming+Headset+1',
           'https://via.placeholder.com/600x400/FFD700/000000?text=Gaming+Headset+2',
           'https://via.placeholder.com/600x400/FFD700/000000?text=Gaming+Headset+3',
           'https://via.placeholder.com/600x400/FFD700/000000?text=Gaming+Headset+4',
           'https://via.placeholder.com/600x400/FFD700/000000?text=Gaming+Headset+5'
         ],
        instructions: '1. Connect the headset to your computer via USB or 3.5mm jack\n2. Install the gaming software for 7.1 surround sound\n3. Adjust the microphone position for clear voice chat\n4. Customize audio settings for your gaming preference\n5. Use the inline controls to adjust volume and mute microphone',
        rating: 4.3,
        reviews: []
      }
    };

    return products[productId] || {
      id: productId,
      name: 'Product Not Found',
      price: 0,
      category: 'Unknown',
      description: 'This product could not be found.',
      image: 'https://via.placeholder.com/400x400/FFD700/000000?text=Product+Not+Found',
      images: ['https://via.placeholder.com/400x400/FFD700/000000?text=Product+Not+Found'],
      instructions: 'Product not available.',
      rating: 0,
      reviews: []
    };
  };

  const mockProduct = getMockProduct(id || '1');

  // Load product and reviews from Supabase (fallback to localStorage for mock)
  useEffect(() => {
    const init = async () => {
      const savedProduct = localStorage.getItem(`product_${id}`);
      if (savedProduct) {
        setProduct(JSON.parse(savedProduct));
      } else {
        // Check if we have product data from navigation state
        const locationState = (location as any).state?.product;
        if (locationState) {
          // Convert from Shop page format to Product page format
          const convertedProduct: Product = {
            id: locationState.id,
            name: locationState.name,
            price: locationState.price,
            category: locationState.category,
            description: locationState.description,
            image: locationState.image_url || locationState.image,
            images: [locationState.image_url || locationState.image], // Use single image for converted products
            instructions: 'Please refer to the product manual for detailed instructions.',
            rating: 5.0, // Default rating
            reviews: []
          };
          setProduct(convertedProduct);
        } else {
          setProduct(mockProduct);
        }
      }

      // Fetch reviews from Supabase
      if (id) {
        setLoadingReviews(true);
        try {
          const { data, error } = await supabase
            .from('review')
            .select('id, user_name, rating, comment, created_at, media_url, media_type')
            .eq('product_id', id)
            .order('created_at', { ascending: false });
          if (error) throw error;
          const normalized: Review[] = (data || []).map((r: any) => ({
            id: r.id,
            userName: r.user_name || 'Anonymous',
            rating: r.rating,
            comment: r.comment || '',
            date: new Date(r.created_at).toLocaleDateString(),
            media: r.media_url ? { type: (r.media_type === 'video' ? 'video' : 'image'), url: r.media_url } : undefined,
          }));
          setReviews(normalized);
        } catch (e) {
          // ignore, will fall back to local reviews from product state if any
        } finally {
          setLoadingReviews(false);
        }
      }
    };
    init();
  }, [id, location]);

  // Save product to localStorage whenever it changes (only for mock data compatibility)
  useEffect(() => {
    if (product) {
      localStorage.setItem(`product_${id}`, JSON.stringify(product));
    }
  }, [product, id]);

  // Calculate average rating and review count
  const combinedReviews = reviews.length ? reviews : (product?.reviews || []);
  const averageRating = combinedReviews.length 
    ? combinedReviews.reduce((sum, review) => sum + review.rating, 0) / combinedReviews.length 
    : 0;
  const reviewCount = combinedReviews.length;

  const handleAddToCart = () => {
    const finalQuantity = showCustomQuantity ? parseInt(customQuantity) || 1 : quantity;
    addToCart(product!.id, finalQuantity);
    toast({
      title: 'Added to cart',
      description: `${finalQuantity}x ${product!.name} has been added to your cart`
    });
  };

  const handleBuyNow = () => {
    const finalQuantity = showCustomQuantity ? parseInt(customQuantity) || 1 : quantity;
    addToCart(product!.id, finalQuantity);
    navigate('/checkout');
  };

  const handleMediaUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (file.size > 10 * 1024 * 1024) { // 10MB limit
        toast({
          title: 'File too large',
          description: 'Please select a file smaller than 10MB',
          variant: 'destructive'
        });
        return;
      }

      setSelectedMedia(file);
      const reader = new FileReader();
      reader.onload = (e) => {
        setMediaPreview(e.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const removeMedia = () => {
    setSelectedMedia(null);
    setMediaPreview(null);
  };

  const handleSubmitReview = async () => {
    if (!reviewName.trim() || !reviewComment.trim()) {
      toast({
        title: 'Review incomplete',
        description: 'Please fill in all fields',
        variant: 'destructive'
      });
      return;
    }

    const newReview: Review = {
      id: Date.now().toString(),
      userName: reviewName,
      rating: reviewRating,
      comment: reviewComment,
      date: new Date().toLocaleDateString(),
      media: mediaPreview ? {
        type: selectedMedia?.type.startsWith('video/') ? 'video' : 'image',
        url: mediaPreview
      } : undefined
    };

    // Require sign-in to persist reviews
    const { data: authData } = await supabase.auth.getUser();
    const userId = authData?.user?.id;
    if (!userId) {
      toast({ title: 'Sign in required', description: 'Please sign in to submit a review so others can see it.', variant: 'destructive' });
      return;
    }

    // Ensure this product exists in the database (mock products cannot accept shared reviews)
    const { data: productCheck, error: productCheckError } = await supabase
      .from('products')
      .select('id')
      .eq('id', id)
      .maybeSingle();
    if (productCheckError || !productCheck) {
      toast({ title: 'Not a synced product', description: 'Open this product from the Shop page so reviews can be shared across accounts.', variant: 'destructive' });
      return;
    }

    // Persist to Supabase
    try {
      const payload: any = {
        product_id: id,
        user_id: userId,
        user_name: reviewName,
        rating: reviewRating,
        comment: reviewComment,
        media_url: mediaPreview || null,
        media_type: selectedMedia?.type.startsWith('video/') ? 'video' : (mediaPreview ? 'image' : null)
      };
      const { error } = await supabase.from('review').insert(payload).select('id');
      if (error) throw error;

      // Refresh reviews so every account sees the same list
      const { data } = await supabase
        .from('review')
        .select('id, user_name, rating, comment, created_at, media_url, media_type')
        .eq('product_id', id)
        .order('created_at', { ascending: false });
      const normalized: Review[] = (data || []).map((r: any) => ({
        id: r.id,
        userName: r.user_name || 'Anonymous',
        rating: r.rating,
        comment: r.comment || '',
        date: new Date(r.created_at).toLocaleDateString(),
        media: r.media_url ? { type: (r.media_type === 'video' ? 'video' : 'image'), url: r.media_url } : undefined,
      }));
      setReviews(normalized);
    } catch (e: any) {
      toast({ title: 'Failed to submit review', description: e?.message || 'Please try again later.', variant: 'destructive' });
      return;
    }
    
    setReviewName('');
    setReviewRating(5);
    setReviewComment('');
    setSelectedMedia(null);
    setMediaPreview(null);
    
    toast({
      title: 'Review submitted',
      description: 'Thank you for your review!'
    });
  };

  const renderStars = (rating: number) => {
    return Array.from({ length: 5 }, (_, i) => (
      <Star
        key={i}
        className={`w-5 h-5 ${i < rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-400'}`}
      />
    ));
  };

  if (!product) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-black to-gray-900 flex items-center justify-center">
        <div className="animate-spin h-8 w-8 border-4 border-white/60 border-t-transparent rounded-full"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-black to-gray-900 text-white">
      <div className="container mx-auto px-4 py-8">
        {/* Back Button */}
        <Button
          variant="ghost"
          onClick={() => navigate(-1)}
          className="mb-6 flex items-center gap-2 text-white hover:text-white hover:bg-white/10"
        >
          <ArrowLeft className="h-4 w-4" />
          Back
        </Button>

                 {/* Product Section */}
         <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 mb-12">
           {/* Product Image Gallery */}
           <div className="space-y-4">
             {/* Main Image with Navigation */}
             <div className="relative rounded-2xl overflow-hidden">
               <img
                 src={product.images[selectedImage]}
                 alt={product.name}
                 className="w-full h-auto max-h-[560px] object-contain"
                 onError={(e) => {
                   const target = e.target as HTMLImageElement;
                   target.src = 'https://via.placeholder.com/800x600/111111/ffffff?text=Product+Image';
                 }}
               />
               {/* Navigation Arrows */}
               {product.images.length > 1 && (
                 <>
                   {/* Previous Button */}
                   <button
                     onClick={() => setSelectedImage(selectedImage === 0 ? product.images.length - 1 : selectedImage - 1)}
                     className="absolute left-4 top-1/2 -translate-y-1/2 bg-black/50 hover:bg-black/70 text-white p-2 rounded-full transition-all duration-200 hover:scale-110"
                   >
                     <ArrowLeft className="w-6 h-6" />
                   </button>
                   {/* Next Button */}
                   <button
                     onClick={() => setSelectedImage(selectedImage === product.images.length - 1 ? 0 : selectedImage + 1)}
                     className="absolute right-4 top-1/2 -translate-y-1/2 bg-black/50 hover:bg-black/70 text-white p-2 rounded-full transition-all duration-200 hover:scale-110"
                   >
                     <ArrowRight className="w-6 h-6" />
                   </button>
                 </>
               )}
             </div>
             
             {/* Image Thumbnails - Amazon Style Gallery */}
             <div className="space-y-4 mt-6">
               <div className="text-center">
                 <p className="text-gray-200 text-lg font-semibold mb-4">Product Gallery</p>
                 <p className="text-gray-400 text-sm mb-2">Click any image to view full size</p>
               </div>
               
               {/* Debug Info */}
               <div className="text-center mb-4">
                 <p className="text-gray-500 text-xs">
                   Total Images: {product.images.length} | Current: {selectedImage + 1}
                 </p>
               </div>
               
               {/* Main Thumbnail Row */}
               <div className="flex gap-4 overflow-x-auto pb-4 justify-center">
                 {product.images.map((image, index) => (
                   <button
                     key={index}
                     onClick={() => setSelectedImage(index)}
                  className={`flex-shrink-0 w-28 h-28 rounded-xl overflow-hidden border transition-all duration-300 ${
                    selectedImage === index 
                      ? 'border-white scale-110 shadow-2xl' 
                      : 'border-gray-600 hover:border-gray-400 hover:scale-105 hover:shadow-lg'
                  }`}
                   >
                     <img
                       src={image}
                       alt={`${product.name} ${index + 1}`}
                       className="w-full h-full object-cover"
                    onError={(e) => {
                      const target = e.target as HTMLImageElement;
                      target.src = 'https://via.placeholder.com/112x112/222222/ffffff?text=Image';
                    }}
                     />
                   </button>
                 ))}
               </div>
               
               {/* Image Counter */}
               <div className="text-center">
              <p className="text-gray-400 text-sm font-medium">
                   Image {selectedImage + 1} of {product.images.length}
                 </p>
               </div>
             </div>
           </div>

          {/* Product Details */}
          <div className="space-y-8">
            <div>
              <h1 className="text-4xl font-bold mb-3 bg-gradient-to-r from-white to-gray-300 bg-clip-text text-transparent">
                {product.name}
              </h1>
              <p className="text-gray-400 text-lg font-medium">{product.category}</p>
            </div>

            <div className="flex items-center gap-6">
              <span className="text-4xl font-bold bg-gradient-to-r from-yellow-400 to-yellow-600 bg-clip-text text-transparent">
                ₹{product.price}
              </span>
              <div className="flex items-center gap-3">
                {renderStars(averageRating)}
                <span className="text-gray-400">({reviewCount} reviews)</span>
              </div>
            </div>

            <p className="text-gray-300 text-lg leading-relaxed">{product.description}</p>

            {/* Quantity Selection */}
            <div className="space-y-3">
              <Label className="text-white text-lg font-medium">Quantity</Label>
              
              {!showCustomQuantity ? (
                <div className="flex gap-4 items-center">
                  <Select value={quantity.toString()} onValueChange={(value) => setQuantity(parseInt(value))}>
                    <SelectTrigger className="w-32 bg-gray-800 border-gray-600 text-white">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-gray-800 border-gray-600">
                      {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((num) => (
                        <SelectItem key={num} value={num.toString()} className="text-white hover:bg-gray-700">
                          {num}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Button
                    variant="outline"
                    onClick={() => setShowCustomQuantity(true)}
                    className="border-gray-600 text-white hover:bg-gray-700"
                  >
                    Custom
                  </Button>
                </div>
              ) : (
                <div className="flex gap-4 items-center">
                  <Input
                    type="number"
                    value={customQuantity}
                    onChange={(e) => setCustomQuantity(e.target.value)}
                    min="1"
                    max="100"
                    className="w-32 bg-gray-800 border-gray-600 text-white"
                    placeholder="Enter quantity"
                  />
                  <Button
                    variant="outline"
                    onClick={() => setShowCustomQuantity(false)}
                    className="border-gray-600 text-white hover:bg-gray-700"
                  >
                    Back to List
                  </Button>
                </div>
              )}
            </div>

            {/* Action Buttons */}
            <div className="flex gap-4 pt-4">
              <Button
                onClick={handleAddToCart}
                className="flex-1 bg-gradient-to-r from-yellow-400 to-yellow-600 hover:from-yellow-500 hover:to-yellow-700 text-black font-bold py-4 text-lg shadow-lg hover:shadow-xl transition-all duration-300"
              >
                <ShoppingCart className="w-5 h-5 mr-2" />
                Add to Cart
              </Button>
              <Button
                onClick={handleBuyNow}
                variant="outline"
                className="flex-1 bg-white hover:bg-gray-100 text-black font-bold py-4 text-lg border-2 border-white shadow-lg hover:shadow-xl transition-all duration-300"
              >
                Buy Now
                <ArrowRight className="w-5 h-5 ml-2" />
              </Button>
                         </div>
             
             {/* Instructions Section */}
             <div className="space-y-3">
               <div className="flex items-center justify-between">
                 <Label className="text-white text-lg font-medium">Product Instructions</Label>
                 <Button
                   variant="outline"
                   size="sm"
                   onClick={() => setShowInstructions(!showInstructions)}
                   className="border-gray-600 text-white hover:bg-gray-700"
                 >
                   {showInstructions ? 'Hide' : 'Show'} Instructions
                 </Button>
               </div>
               
               {showInstructions && (
                 <Card className="bg-gray-800/50 border-gray-700 backdrop-blur-sm">
                   <CardContent className="p-4">
                     <div className="whitespace-pre-line text-gray-300 text-sm leading-relaxed">
                       {product.instructions}
                     </div>
                   </CardContent>
                 </Card>
               )}
             </div>
           </div>
         </div>

        {/* Reviews Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Customer Reviews */}
          <Card className="bg-gray-800/50 border-gray-700 backdrop-blur-sm">
            <CardContent className="p-6">
              <h2 className="text-2xl font-bold text-white mb-6">Customer Reviews</h2>
              
              {loadingReviews ? (
                <p className="text-gray-400 text-center py-8">Loading reviews...</p>
              ) : combinedReviews.length === 0 ? (
                <p className="text-gray-400 text-center py-8">No reviews yet. Be the first!</p>
              ) : (
                <div className="space-y-6">
                  {combinedReviews.map((review) => (
                    <div key={review.id} className="border-b border-gray-700 pb-4">
                      <div className="flex items-center gap-3 mb-3">
                        <span className="font-semibold text-white">{review.userName}</span>
                        <div className="flex">
                          {renderStars(review.rating)}
                        </div>
                      </div>
                      <p className="text-gray-300 mb-2 leading-relaxed">{review.comment}</p>
                      
                      {/* Media Display */}
                      {review.media && (
                        <div className="mt-3">
                          {review.media.type === 'image' ? (
                            <img 
                              src={review.media.url} 
                              alt="Review media" 
                              className="w-full max-w-xs rounded-lg shadow-md"
                            />
                          ) : (
                            <video 
                              src={review.media.url} 
                              controls 
                              className="w-full max-w-xs rounded-lg shadow-md"
                            >
                              <source src={review.media.url} type="video/mp4" />
                              Your browser does not support the video tag.
                            </video>
                          )}
                        </div>
                      )}
                      
                      <span className="text-sm text-gray-500">{review.date}</span>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Write a Review */}
          <Card className="bg-gray-800/50 border-gray-700 backdrop-blur-sm">
            <CardContent className="p-6">
              <h2 className="text-2xl font-bold text-white mb-6">Write a Review</h2>
              
              <div className="space-y-6">
                <div>
                  <Label htmlFor="review-name" className="text-white font-medium">Your name</Label>
                  <Input
                    id="review-name"
                    value={reviewName}
                    onChange={(e) => setReviewName(e.target.value)}
                    className="mt-2 bg-gray-700 border-gray-600 text-white focus:border-yellow-400"
                    placeholder="Enter your name"
                  />
                </div>

                <div>
                  <Label className="text-white font-medium">Rating</Label>
                  <div className="flex gap-2 mt-2">
                    {Array.from({ length: 5 }, (_, i) => (
                      <button
                        key={i}
                        onClick={() => setReviewRating(i + 1)}
                        className="focus:outline-none transition-transform hover:scale-110"
                      >
                        <Star
                          className={`w-8 h-8 ${
                            i < reviewRating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-400'
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <Label htmlFor="review-comment" className="text-white font-medium">Your review</Label>
                  <textarea
                    id="review-comment"
                    value={reviewComment}
                    onChange={(e) => setReviewComment(e.target.value)}
                    className="mt-2 w-full h-32 bg-gray-700 border border-gray-600 rounded-md p-3 text-white resize-none focus:border-yellow-400"
                    placeholder="Share your thoughts about this product..."
                  />
                </div>

                                 {/* Media Upload */}
                 <div>
                   <Label className="text-white font-medium">Add Photo or Video (Optional)</Label>
                   <div className="mt-2">
                     {!mediaPreview ? (
                       <div className="border-2 border-dashed border-gray-600 rounded-lg p-6 text-center">
                         <Upload className="w-8 h-8 mx-auto mb-2 text-gray-400" />
                         <p className="text-gray-400 mb-2">Upload image or video</p>
                         <input
                           type="file"
                           accept="image/*,video/*"
                           onChange={handleMediaUpload}
                           className="hidden"
                           id="media-upload"
                         />
                         <label htmlFor="media-upload" className="cursor-pointer">
                           <Button 
                             type="button"
                             variant="outline" 
                             className="border-gray-600 text-white hover:bg-gray-700"
                             onClick={() => document.getElementById('media-upload')?.click()}
                           >
                             Choose File
                           </Button>
                         </label>
                       </div>
                     ) : (
                      <div className="relative">
                        {selectedMedia?.type.startsWith('video/') ? (
                          <video 
                            src={mediaPreview} 
                            controls 
                            className="w-full max-w-xs rounded-lg shadow-md"
                          >
                            <source src={mediaPreview} type={selectedMedia.type} />
                          </video>
                        ) : (
                          <img 
                            src={mediaPreview} 
                            alt="Preview" 
                            className="w-full max-w-xs rounded-lg shadow-md"
                          />
                        )}
                        <Button
                          variant="destructive"
                          size="sm"
                          onClick={removeMedia}
                          className="absolute -top-2 -right-2 rounded-full w-6 h-6 p-0"
                        >
                          <X className="w-3 h-3" />
                        </Button>
                      </div>
                    )}
                  </div>
                </div>

                <Button
                  onClick={handleSubmitReview}
                  className="w-full bg-gradient-to-r from-yellow-400 to-yellow-600 hover:from-yellow-500 hover:to-yellow-700 text-black font-bold py-3 text-lg shadow-lg hover:shadow-xl transition-all duration-300"
                >
                  Submit Review
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default ProductPage;
