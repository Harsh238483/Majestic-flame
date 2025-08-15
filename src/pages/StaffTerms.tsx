import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useNavigate } from "react-router-dom";

const StaffTerms = () => {
  const navigate = useNavigate();
  return (
    <div className="min-h-screen bg-gradient-mesh">
      <div className="container mx-auto px-4 py-10">
        <Button variant="outline" onClick={() => navigate(-1)} className="mb-6">← Back</Button>
        <Card className="max-w-4xl mx-auto">
          <CardHeader>
            <CardTitle className="text-3xl">Staff Application Terms & Conditions</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-sm text-muted-foreground">
            <p>By applying to join our staff, you agree to the following terms:</p>
            <ul className="list-disc pl-6 space-y-2">
              <li>All information submitted is truthful and accurate to the best of your knowledge.</li>
              <li>You consent to us securely storing and processing your application data for recruitment purposes.</li>
              <li>Submission does not guarantee selection; we reserve the right to accept or reject applications at our sole discretion.</li>
              <li>Any confidential or proprietary information you receive during the process must not be disclosed.</li>
              <li>By joining, you agree to follow our company policies, code of conduct, and security practices.</li>
              <li>Misrepresentation or violation of policy can result in immediate disqualification or termination.</li>
            </ul>
            <p>
              For details on data usage, refer to our Privacy Policy. By continuing, you acknowledge that you have read and agree to these terms.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default StaffTerms;

