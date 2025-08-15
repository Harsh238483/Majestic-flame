import { Link } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { ArrowLeft } from 'lucide-react';

const FAQPage = () => {
  const faqs = [
    {
      id: '1',
      question: 'How long does shipping take?',
      answer: 'Standard shipping takes 3-5 business days within the continental US. Express shipping (1-2 business days) and overnight shipping are also available at checkout. International shipping times vary by location.'
    },
    {
      id: '2',
      question: 'What is your return policy?',
      answer: 'We offer a 30-day return policy for most items. Items must be in original condition with all packaging. Some restrictions apply to electronics and personalized items. Please contact our support team to initiate a return.'
    },
    {
      id: '3',
      question: 'Do you ship internationally?',
      answer: 'Yes, we ship to most countries worldwide. Shipping costs and delivery times vary by destination. International customers are responsible for any customs duties or taxes that may apply.'
    },
    {
      id: '4',
      question: 'How can I track my order?',
      answer: "Once your order ships, you'll receive a tracking number via email. You can also view your order status by logging into your account and visiting the Orders section."
    },
    {
      id: '5',
      question: 'What payment methods do you accept?',
      answer: 'We accept all major credit cards (Visa, MasterCard, American Express, Discover), PayPal, Apple Pay, Google Pay, and shop now pay later options through Klarna and Afterpay.'
    },
    {
      id: '6',
      question: 'How do I create an account?',
      answer: 'Click the "Sign In" button in the top right corner, then select "Sign Up" to create a new account. You\'ll need to provide your email address and create a password.'
    },
    {
      id: '7',
      question: 'Can I modify or cancel my order?',
      answer: "Orders can be modified or cancelled within 1 hour of placement, provided they haven't entered the fulfillment process. Please contact our support team immediately if you need to make changes."
    },
    {
      id: '8',
      question: 'Do you offer price matching?',
      answer: 'Yes, we offer price matching on identical items sold by authorized retailers. The item must be in stock and the price must be verifiable. Contact our support team with the details.'
    },
    {
      id: '9',
      question: 'How do I use a promo code?',
      answer: 'Enter your promo code in the "Discount Code" field during checkout. The discount will be applied to your order total before you complete your purchase.'
    },
    {
      id: '10',
      question: 'What if I receive a damaged item?',
      answer: "If you receive a damaged item, please contact our support team within 48 hours with photos of the damage. We'll arrange for a replacement or full refund at no cost to you."
    },
    {
      id: '11',
      question: 'Do you offer warranties on your products?',
      answer: 'Yes, all our products come with manufacturer warranties. Extended warranty options are available for electronics at checkout. Warranty terms vary by product.'
    },
    {
      id: '12',
      question: 'How can I contact customer support?',
      answer: 'You can reach our support team through the Support section in your account, by email at support@faststore.com, or by phone at (555) 123-4567. Our hours are Monday-Friday 9AM-6PM EST.'
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-mesh">
      <div className="container mx-auto px-4 py-8">
        <Link to="/" className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors mb-6">
          <ArrowLeft className="h-4 w-4" />
          Back to store
        </Link>

        <div className="max-w-4xl mx-auto">
          <Card className="shadow-medium">
            <CardHeader>
              <CardTitle className="text-3xl">Frequently Asked Questions</CardTitle>
              <p className="text-muted-foreground">
                Find answers to common questions about our products, shipping, returns, and more.
              </p>
            </CardHeader>
            <CardContent>
              <Accordion type="single" collapsible className="w-full">
                {faqs.map((faq) => (
                  <AccordionItem key={faq.id} value={faq.id}>
                    <AccordionTrigger className="text-left">
                      {faq.question}
                    </AccordionTrigger>
                    <AccordionContent>
                      {faq.answer}
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>

              <div className="mt-8 p-6 bg-muted rounded-lg">
                <h3 className="text-lg font-semibold mb-2">Still have questions?</h3>
                <p className="text-muted-foreground mb-4">
                  Can't find what you're looking for? Our support team is here to help.
                </p>
                <div className="space-y-2">
                  <p><strong>Email:</strong> support@faststore.com</p>
                  <p><strong>Phone:</strong> (555) 123-4567</p>
                  <p><strong>Hours:</strong> Monday-Friday 9AM-6PM EST</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default FAQPage;

