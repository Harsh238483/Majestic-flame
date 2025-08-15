import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const AboutPage = () => {
  return (
    <main className="min-h-screen bg-gradient-mesh">
      <section className="container mx-auto px-4 py-12 max-w-4xl">
        <Link to="/" className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors mb-6">
          <ArrowLeft className="h-4 w-4" />
          Back to store
        </Link>
        
        <Card className="shadow-medium">
          <CardHeader>
            <CardTitle className="text-3xl font-bold">About FastStore</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div>
              <h2 className="text-2xl font-semibold mb-3">Our Story</h2>
              <p className="text-muted-foreground">
                FastStore was founded in 2023 with a simple mission: to provide lightning-fast shopping experiences 
                with premium products. We believe that online shopping should be efficient, enjoyable, and 
                hassle-free. Our team of dedicated professionals works tirelessly to ensure that every aspect 
                of your shopping journey with us exceeds your expectations.
              </p>
            </div>
            
            <div>
              <h2 className="text-2xl font-semibold mb-3">Our Products</h2>
              <p className="text-muted-foreground">
                We carefully curate our product selection to offer only the highest quality items. From cutting-edge 
                electronics to stylish accessories, each product in our catalog undergoes rigorous quality checks 
                to ensure it meets our standards. We partner with trusted manufacturers and brands to bring you 
                products that combine innovation, durability, and value.
              </p>
            </div>
            
            <div>
              <h2 className="text-2xl font-semibold mb-3">Our Commitment</h2>
              <p className="text-muted-foreground">
                Customer satisfaction is at the heart of everything we do. We are committed to providing:
              </p>
              <ul className="list-disc pl-6 mt-2 text-muted-foreground space-y-1">
                <li>Lightning-fast delivery and processing</li>
                <li>Secure and safe transactions</li>
                <li>Responsive customer support</li>
                <li>Free shipping on orders over $100</li>
                <li>Hassle-free returns</li>
                <li>Regular updates with new and exciting products</li>
              </ul>
            </div>
            
            <div>
              <h2 className="text-2xl font-semibold mb-3">Join Our Community</h2>
              <p className="text-muted-foreground">
                Become part of the FastStore family by subscribing to our newsletter. Stay updated on new product 
                releases, exclusive offers, and special promotions. We value your privacy and promise to only 
                send you content that adds value to your shopping experience.
              </p>
            </div>
          </CardContent>
        </Card>
      </section>
    </main>
  );
};

export default AboutPage;

