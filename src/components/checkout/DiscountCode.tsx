import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';

interface DiscountCodeProps {
  subtotal: number;
  onApply: (data: { code: string; discountAmount: number }) => void;
}

const DiscountCode: React.FC<DiscountCodeProps> = ({ subtotal, onApply }) => {
  const [code, setCode] = useState('');
  const [applying, setApplying] = useState(false);

  const handleApply = async () => {
    setApplying(true);
    try {
      const normalized = code.trim().toUpperCase();
      let discountAmount = 0;
      if (normalized === 'SAVE10') {
        discountAmount = Math.round(subtotal * 0.1);
      } else if (normalized === 'FLAT100') {
        discountAmount = Math.min(100, subtotal);
      }
      onApply({ code: normalized, discountAmount });
    } finally {
      setApplying(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Apply Discount</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex gap-2">
          <Input
            placeholder="Enter code (e.g., SAVE10)"
            value={code}
            onChange={(e) => setCode(e.target.value)}
          />
          <Button onClick={handleApply} disabled={applying || !code.trim()}>
            {applying ? 'Applying…' : 'Apply'}
          </Button>
        </div>
        <Separator className="my-4" />
        <p className="text-xs text-muted-foreground">Codes: SAVE10 (10% off), FLAT100 (₹100 off)</p>
      </CardContent>
    </Card>
  );
};

export default DiscountCode;


