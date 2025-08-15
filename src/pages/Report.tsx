import React from "react";
import { Link } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { ArrowLeft } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
// Formspree removed per request

const ReportIssuePage = () => {
  const { toast } = useToast();
  const [submitting, setSubmitting] = React.useState(false);
  const [succeeded, setSucceeded] = React.useState(false);
  
  if (succeeded) {
    toast({ title: "Issue submitted", description: "Our team will get back to you shortly." });
    return (
      <main className="min-h-screen bg-gradient-mesh">
        <section className="container mx-auto px-4 py-12 max-w-3xl">
          <Link to="/" className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors mb-6">
            <ArrowLeft className="h-4 w-4" />
            Back to store
          </Link>
          
          <Card className="shadow-medium">
            <CardContent className="pt-6">
              <div className="text-center py-8">
                <h2 className="text-2xl font-bold mb-4">Thanks for your feedback!</h2>
                <p className="mb-6">Do not worry about it, we will fix it as fast as possible. Our team will review your issue and get back to you shortly.</p>
                <Link to="/">
                  <Button>Return to Store</Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </section>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gradient-mesh">
      <section className="container mx-auto px-4 py-12 max-w-3xl">
        <Link to="/" className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors mb-6">
          <ArrowLeft className="h-4 w-4" />
          Back to store
        </Link>
        
        <Card className="shadow-medium">
          <CardHeader>
            <CardTitle>Report an Issue</CardTitle>
          </CardHeader>
          <CardContent>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setSubmitting(true);
                setTimeout(() => {
                  setSubmitting(false);
                  setSucceeded(true);
                  toast({ title: "Issue submitted", description: "Our team will get back to you shortly." });
                }, 800);
              }}
              className="space-y-4"
            >
              <div className="space-y-2">
                <Label htmlFor="subject">Subject</Label>
                <Input id="subject" name="subject" required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Email Address</Label>
                <Input id="email" type="email" name="email" required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="order">Order Number (optional)</Label>
                <Input id="order" name="order" placeholder="FS-2025-000001" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="message">Description</Label>
                <Textarea id="message" name="message" rows={5} required />
              </div>
              <Button type="submit" disabled={submitting}>{submitting ? "Submitting..." : "Submit"}</Button>
            </form>
          </CardContent>
        </Card>
      </section>
    </main>
  );
};

export default ReportIssuePage;

