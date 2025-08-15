import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '@/contexts/CartContext';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { ShieldAlert, CreditCard, MapPin, User, ArrowLeft } from 'lucide-react';
import LeafletAddressPicker from '@/components/LeafletAddressPicker';
import { useToast } from '@/hooks/use-toast';
import { Checkbox } from '@/components/ui/checkbox';
import DiscountCode from '@/components/checkout/DiscountCode';

export default function Checkout() {
  const { items, totalAmount, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: user?.email || '',
    phone: '',
    address: '',
    city: '',
    postalCode: '',
    country: '',
    lat: '' as string,
    lng: '' as string,
    cardNumber: '',
    expiryDate: '',
    cvv: '',
    cardName: ''
  });

  const [processing, setProcessing] = useState(false);
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [appliedCode, setAppliedCode] = useState<string | null>(null);
  const [discountAmount, setDiscountAmount] = useState<number>(0);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR'
    }).format(price);
  };

  const subtotal = useMemo(() => totalAmount, [totalAmount]);
  const calculatePlatformFee = (sub: number): number => {
    if (sub <= 10) return 0;
    if (sub < 300) return 20;
    if (sub < 700) return 50;
    if (sub < 1100) return 100;
    return 0;
  };
  const platformFee = useMemo(() => calculatePlatformFee(subtotal), [subtotal]);
  const shippingFee = 0;
  const totalPayable = Math.max(0, subtotal - Math.min(discountAmount, subtotal) + platformFee + shippingFee);
  const remainingAmount = Math.max(1100 - subtotal, 0);
  const progressPercentage = Math.min(Math.round((subtotal / 1100) * 100), 100);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setProcessing(true);

    if (!termsAccepted) {
      toast({ title: 'Accept Terms', description: 'Please accept the terms & conditions to continue', variant: 'destructive' });
      setProcessing(false);
      return;
    }

    // Simulate payment processing
    await new Promise(resolve => setTimeout(resolve, 2000));

    const orderId = crypto.randomUUID();
    const now = new Date().toISOString();
    try {
      const orderRecord = {
        id: orderId,
        date: now,
        items: items.map((i) => ({
          id: i.product.id,
          name: i.product.name,
          price: i.product.price,
          quantity: i.quantity,
          image_url: i.product.image_url,
        })),
         subtotal: subtotal,
        tax: totalAmount * 0.18,
         shipping: shippingFee,
         total: totalPayable,
        shippingAddress: {
          name: `${formData.firstName} ${formData.lastName}`,
          address: formData.address,
          city: formData.city,
          postalCode: formData.postalCode,
          country: formData.country,
        }
      };
      const key = `orders_${user?.id || 'guest'}`;
      const prev = localStorage.getItem(key);
      const list = prev ? JSON.parse(prev) : [];
      list.push(orderRecord);
      localStorage.setItem(key, JSON.stringify(list));
    } catch {}

    toast({ title: "Order Placed Successfully!", description: `Order #${orderId} created.` });

    clearCart();
    navigate('/orders');
    setProcessing(false);
  };

  if (!user) {
    navigate('/auth');
    return null;
  }

  if (items.length === 0) {
    return (
      <div className="container mx-auto px-4 py-8">
        <Card className="max-w-md mx-auto text-center">
          <CardContent className="pt-6">
            <p className="text-muted-foreground mb-4">Your cart is empty</p>
            <Button onClick={() => navigate('/shop')}>Continue Shopping</Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-hero">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-7xl mx-auto">
          <div className="mb-8 flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold mb-2">Royal Checkout</h1>
              <p className="text-muted-foreground">Complete your luxurious purchase</p>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => navigate(-1)}>
                <ArrowLeft className="h-4 w-4 mr-2" /> Back
              </Button>
              <Button asChild variant="ghost">
                <Link to="/shop">Continue Shopping</Link>
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Checkout Form */}
            <Card className="shadow-glow">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <User className="h-5 w-5" />
                  Order Information
                </CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit} className="space-y-6">
                  {/* Personal Information */}
                  <div className="space-y-4">
                    <h3 className="font-semibold flex items-center gap-2">
                      <User className="h-4 w-4" />
                      Personal Details
                    </h3>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="firstName">First Name</Label>
                        <Input
                          id="firstName"
                          name="firstName"
                          value={formData.firstName}
                          onChange={handleInputChange}
                          required
                        />
                      </div>
                      <div>
                        <Label htmlFor="lastName">Last Name</Label>
                        <Input
                          id="lastName"
                          name="lastName"
                          value={formData.lastName}
                          onChange={handleInputChange}
                          required
                        />
                      </div>
                    </div>
                    <div>
                      <Label htmlFor="email">Email</Label>
                      <Input
                        id="email"
                        name="email"
                        type="email"
                        value={formData.email}
                        onChange={handleInputChange}
                        required
                      />
                    </div>
                    <div>
                      <Label htmlFor="phone">Phone</Label>
                      <Input
                        id="phone"
                        name="phone"
                        value={formData.phone}
                        onChange={handleInputChange}
                        required
                      />
                    </div>
                  </div>

                  <Separator />

                  {/* Shipping Address */}
                  <div className="space-y-4">
                    <h3 className="font-semibold flex items-center gap-2">
                      <MapPin className="h-4 w-4" />
                      Shipping Address
                    </h3>
                    {/* Address inputs */}
                    <div>
                      <Label htmlFor="address">Address</Label>
                      <Input
                        id="address"
                        name="address"
                        value={formData.address}
                        onChange={handleInputChange}
                        required
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="city">City</Label>
                        <Input
                          id="city"
                          name="city"
                          value={formData.city}
                          onChange={handleInputChange}
                          required
                        />
                      </div>
                      <div>
                        <Label htmlFor="postalCode">Postal Code</Label>
                        <Input
                          id="postalCode"
                          name="postalCode"
                          value={formData.postalCode}
                          onChange={handleInputChange}
                          required
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="country">Country</Label>
                        <Input
                          id="country"
                          name="country"
                          value={formData.country}
                          onChange={handleInputChange}
                          required
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label htmlFor="lat">Latitude</Label>
                          <Input
                            id="lat"
                            name="lat"
                            value={formData.lat}
                            onChange={handleInputChange}
                            placeholder="e.g. 28.6139"
                          />
                        </div>
                        <div>
                          <Label htmlFor="lng">Longitude</Label>
                          <Input
                            id="lng"
                            name="lng"
                            value={formData.lng}
                            onChange={handleInputChange}
                            placeholder="e.g. 77.2090"
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  <Separator />

                  {/* Terms & Payment */}
                  <div className="space-y-4">
                    <div className="flex items-start gap-3">
                      <Checkbox id="terms" checked={termsAccepted} onCheckedChange={(c) => setTermsAccepted(!!c)} />
                      <label htmlFor="terms" className="text-sm leading-6">
                        I accept the <Link to="/terms" className="underline">Terms & Conditions</Link>
                      </label>
                    </div>
                  </div>

                  {/* Payment Information */}
                  <div className="space-y-4">
                    <h3 className="font-semibold flex items-center gap-2">
                      <CreditCard className="h-4 w-4" />
                      Payment Details
                    </h3>
                    <div>
                      <Label htmlFor="cardName">Cardholder Name</Label>
                      <Input
                        id="cardName"
                        name="cardName"
                        value={formData.cardName}
                        onChange={handleInputChange}
                        required
                      />
                    </div>
                    <div>
                      <Label htmlFor="cardNumber">Card Number</Label>
                      <Input
                        id="cardNumber"
                        name="cardNumber"
                        placeholder="1234 5678 9012 3456"
                        value={formData.cardNumber}
                        onChange={handleInputChange}
                        required
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="expiryDate">Expiry Date</Label>
                        <Input
                          id="expiryDate"
                          name="expiryDate"
                          placeholder="MM/YY"
                          value={formData.expiryDate}
                          onChange={handleInputChange}
                          required
                        />
                      </div>
                      <div>
                        <Label htmlFor="cvv">CVV</Label>
                        <Input
                          id="cvv"
                          name="cvv"
                          placeholder="123"
                          value={formData.cvv}
                          onChange={handleInputChange}
                          required
                        />
                      </div>
                    </div>
                  </div>

                  <Button 
                    type="submit" 
                    className="w-full" 
                    disabled={processing || !termsAccepted}
                    size="lg"
                  >
                    {processing ? 'Processing...' : `Pay ${formatPrice(totalPayable)}`}
                  </Button>
                </form>
              </CardContent>
            </Card>

            {/* Map Column */}
            <div className="space-y-6">
              <Card className="shadow-glow">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <MapPin className="h-5 w-5" />
                    Select on Map
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <LeafletAddressPicker
                    onSelect={(sel) => {
                      setFormData((prev) => ({
                        ...prev,
                        address: sel.address || prev.address,
                        city: sel.city || prev.city,
                        postalCode: sel.postalCode || prev.postalCode,
                        country: sel.country || prev.country,
                        lat: String(sel.lat),
                        lng: String(sel.lng),
                      }));
                    }}
                  />
                </CardContent>
              </Card>

              {/* Address Details */}
              <Card className="shadow-glow">
                <CardHeader>
                  <CardTitle>Address Details</CardTitle>
                </CardHeader>
                <CardContent className="text-sm space-y-2">
                  <div><span className="text-muted-foreground">Address:</span> {formData.address || '—'}</div>
                  <div className="grid grid-cols-2 gap-3">
                    <div><span className="text-muted-foreground">City:</span> {formData.city || '—'}</div>
                    <div><span className="text-muted-foreground">Postal:</span> {formData.postalCode || '—'}</div>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div><span className="text-muted-foreground">Country:</span> {formData.country || '—'}</div>
                    <div><span className="text-muted-foreground">Phone:</span> {formData.phone || '—'}</div>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div><span className="text-muted-foreground">Lat:</span> {formData.lat || '—'}</div>
                    <div><span className="text-muted-foreground">Lng:</span> {formData.lng || '—'}</div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Order Summary */}
            <Card className="shadow-glow">
              <CardHeader>
                <CardTitle>Order Summary</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {items.map((item) => (
                  <div key={item.id} className="flex items-center space-x-4">
                    <img
                      src={item.product.image_url}
                      alt={item.product.name}
                      className="w-16 h-16 object-cover rounded-md"
                    />
                    <div className="flex-1">
                      <h4 className="font-medium">{item.product.name}</h4>
                      <p className="text-sm text-muted-foreground">
                        Quantity: {item.quantity}
                      </p>
                    </div>
                    <p className="font-medium">
                      {formatPrice(item.product.price * item.quantity)}
                    </p>
                  </div>
                ))}
                
                <Separator />
                
                <div className="space-y-2">
                  <div className="flex justify-between"><span>Subtotal</span><span>{formatPrice(subtotal)}</span></div>
                  <div className="flex justify-between"><span>Platform Fee</span><span>{formatPrice(platformFee)}</span></div>
                  <div className="flex justify-between"><span>Shipping</span><span>{formatPrice(shippingFee)}</span></div>
                  {discountAmount > 0 && (
                    <div className="flex justify-between text-green-600">
                      <span>Discount{appliedCode ? ` (${appliedCode})` : ''}</span>
                      <span>-{formatPrice(discountAmount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span>Shipping</span>
                    <span className="text-green-600">{shippingFee === 0 ? 'FREE' : formatPrice(shippingFee)}</span>
                  </div>
                  <Separator />
                  <div className="flex justify-between text-lg font-semibold">
                    <span>Total</span>
                    <span>{formatPrice(totalPayable)}</span>
                  </div>
                </div>

                {/* Platform Fee Progress */}
                {subtotal < 1100 ? (
                  <div className="mt-4 p-3 border border-yellow-300 bg-yellow-50 rounded-lg text-sm space-y-2">
                    <div className="flex justify-between text-xs font-semibold">
                      <span>{formatPrice(subtotal)} / ₹1,100</span>
                      <span>{progressPercentage}%</span>
                    </div>
                    <div className="w-full h-2 bg-yellow-200 rounded-full overflow-hidden">
                      <div className="h-full bg-yellow-500" style={{ width: `${progressPercentage}%` }} />
                    </div>
                    <div className="text-xs">
                      Add <span className="font-bold">₹{remainingAmount}</span> more to remove the platform fee.
                    </div>
                  </div>
                ) : (
                  <div className="mt-4 p-3 border border-green-300 bg-green-50 rounded-lg text-sm font-semibold text-green-700">
                    🎉 Platform fee removed!
                  </div>
                )}

                {/* Discount Code */}
                <DiscountCode
                  subtotal={subtotal}
                  onApply={({ code, discountAmount }) => {
                    setAppliedCode(code);
                    setDiscountAmount(Number(discountAmount) || 0);
                  }}
                />
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}