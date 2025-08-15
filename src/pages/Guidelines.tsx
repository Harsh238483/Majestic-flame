import { Link } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft } from 'lucide-react';

const GuidelinesPage = () => {
  return (
    <main className="min-h-screen bg-gradient-mesh">
      <section className="container mx-auto px-4 py-12 max-w-3xl">
        <Link to="/" className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors mb-6">
          <ArrowLeft className="h-4 w-4" />
          Back to store
        </Link>
        
        <Card className="shadow-medium">
          <CardHeader>
            <CardTitle>Rules & Guidelines</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <ul className="list-disc pl-6 space-y-2 text-muted-foreground">
              <li>Be respectful in reviews; no profanity or harassment.</li>
              <li>Only upload images/videos you own the rights to.</li>
              <li>Report counterfeits or abuse via the Report Issue page.</li>
            </ul>
          </CardContent>
        </Card>
      </section>
    </main>
  );
};

export default GuidelinesPage;

