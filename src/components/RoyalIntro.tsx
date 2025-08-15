import { useEffect, useState } from 'react';
import { Crown } from 'lucide-react';

const RoyalIntro = () => {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const t = setTimeout(() => setVisible(false), 1300);
    return () => clearTimeout(t);
  }, []);

  if (!visible) return null;

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-gradient-metal">
      <div className="text-center select-none">
        <div className="mx-auto h-16 w-16 rounded-full flex items-center justify-center bg-[#D4AF37] shadow-[0_0_40px_rgba(212,175,55,0.35)]">
          <Crown className="h-8 w-8 text-black" />
        </div>
        <div className="mt-4 text-3xl font-extrabold tracking-widest">
          <span className="bg-clip-text text-transparent bg-[linear-gradient(90deg,#D4AF37,#fff176,#D4AF37)] bg-[length:200%_100%] animate-shimmer">
            RoyalShop
          </span>
        </div>
      </div>
    </div>
  );
};

export default RoyalIntro;

