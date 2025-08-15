import { Link } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft } from 'lucide-react';

const ShippingPage = () => {
  return (
    <main className="min-h-screen bg-gradient-mesh">
      <section className="container mx-auto px-4 py-12 max-w-3xl">
        <Link to="/" className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors mb-6">
          <ArrowLeft className="h-4 w-4" />
          Back to store
        </Link>
        
        <Card className="shadow-medium">
          <CardHeader>
            <CardTitle>Shipping Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p>
              We process orders within 24 hours. Standard delivery: 3-5 business days. Express delivery: 1-2 business days.
            </p>
            <ul className="list-disc pl-6 space-y-2 text-muted-foreground">
              <li>Free shipping for orders over $100</li>
              <li>Real-time tracking from your Orders page</li>
              <li>Secure, tamper-proof packaging</li>
            </ul>
          </CardContent>
        </Card>
      </section>
    </main>
  );
};

export default ShippingPage;

