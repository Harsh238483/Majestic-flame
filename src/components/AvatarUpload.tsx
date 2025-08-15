import { useEffect, useRef, useState } from 'react';
import { Camera, Upload, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';

interface AvatarUploadProps {
  currentAvatar?: string | null;
  onAvatarChange: (avatarUrl: string) => void;
  userName?: string;
}

export const AvatarUpload = ({ currentAvatar, onAvatarChange, userName }: AvatarUploadProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [imageSrc, setImageSrc] = useState<string | null>(null);
  const [isCropping, setIsCropping] = useState(false);
  const cropWrapRef = useRef<HTMLDivElement | null>(null);
  const [scale, setScale] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const draggingRef = useRef<{ dragging: boolean; sx: number; sy: number; ox: number; oy: number }>({ dragging: false, sx: 0, sy: 0, ox: 0, oy: 0 });
  const { toast } = useToast();

  const predefinedAvatars = [
    'https://api.dicebear.com/7.x/avataaars/svg?seed=Felix',
    'https://api.dicebear.com/7.x/avataaars/svg?seed=Aneka',
    'https://api.dicebear.com/7.x/avataaars/svg?seed=Sadie',
    'https://api.dicebear.com/7.x/avataaars/svg?seed=Callie',
    'https://api.dicebear.com/7.x/avataaars/svg?seed=Dusty',
    'https://api.dicebear.com/7.x/avataaars/svg?seed=Patches',
    'https://api.dicebear.com/7.x/avataaars/svg?seed=Sassy',
    'https://api.dicebear.com/7.x/avataaars/svg?seed=Lucky',
  ];

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (file.size > 2 * 1024 * 1024) {
      toast({ title: 'File too large', description: 'Please select an image smaller than 2MB', variant: 'destructive' });
      return;
    }

    setUploading(true);
    try {
      const reader = new FileReader();
      reader.onload = (e) => {
        const result = e.target?.result as string;
        setImageSrc(result);
        setIsCropping(true);
        // reset crop state
        setScale(1);
        setOffset({ x: 0, y: 0 });
      };
      reader.readAsDataURL(file);
    } catch (error) {
      toast({ title: 'Upload failed', description: 'Failed to upload avatar. Please try again.', variant: 'destructive' });
    } finally {
      setUploading(false);
    }
  };

  const handlePredefinedSelect = (avatarUrl: string) => {
    onAvatarChange(avatarUrl);
    setIsOpen(false);
    toast({ title: 'Avatar updated', description: 'Your profile picture has been updated successfully' });
  };

  // Drag to pan inside crop box
  const onPointerDown = (e: React.PointerEvent) => {
    if (!cropWrapRef.current) return;
    draggingRef.current = { dragging: true, sx: e.clientX, sy: e.clientY, ox: offset.x, oy: offset.y };
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
  };
  const onPointerMove = (e: React.PointerEvent) => {
    if (!draggingRef.current.dragging) return;
    const dx = e.clientX - draggingRef.current.sx;
    const dy = e.clientY - draggingRef.current.sy;
    setOffset({ x: draggingRef.current.ox + dx, y: draggingRef.current.oy + dy });
  };
  const onPointerUp = (e: React.PointerEvent) => {
    draggingRef.current.dragging = false;
    try { (e.target as HTMLElement).releasePointerCapture(e.pointerId); } catch {}
  };

  const applyCrop = () => {
    if (!imageSrc || !cropWrapRef.current) return;
    const wrap = cropWrapRef.current;
    const size = Math.min(wrap.clientWidth, wrap.clientHeight);
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const img = new Image();
    img.onload = () => {
      // Compute drawing offsets based on current scale and offset
      // We center the image then apply offset; base draw width/height is img natural * scale
      const drawW = img.naturalWidth * scale;
      const drawH = img.naturalHeight * scale;
      const centerX = size / 2 + offset.x;
      const centerY = size / 2 + offset.y;
      const x = centerX - drawW / 2;
      const y = centerY - drawH / 2;
      ctx.fillStyle = '#000';
      ctx.fillRect(0, 0, size, size);
      ctx.drawImage(img, x, y, drawW, drawH);
      const url = canvas.toDataURL('image/jpeg', 0.9);
      onAvatarChange(url);
      setIsCropping(false);
      setImageSrc(null);
      setIsOpen(false);
      toast({ title: 'Avatar updated', description: 'Your profile picture has been updated successfully' });
    };
    img.src = imageSrc;
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <div className="relative group cursor-pointer">
          <Avatar className="w-24 h-24">
            <AvatarImage src={currentAvatar || undefined} alt={userName} />
            <AvatarFallback>{userName?.charAt(0).toUpperCase()}</AvatarFallback>
          </Avatar>
          <div className="absolute inset-0 bg-black/50 rounded-full opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
            <Camera className="w-6 h-6 text-white" />
          </div>
        </div>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Choose Avatar</DialogTitle>
        </DialogHeader>
        {isCropping && imageSrc ? (
          <div className="space-y-4">
            <div
              ref={cropWrapRef}
              className="relative w-full h-64 rounded-lg overflow-hidden bg-black"
              onPointerDown={onPointerDown}
              onPointerMove={onPointerMove}
              onPointerUp={onPointerUp}
            >
              {/* Image preview */}
              <img
                src={imageSrc}
                alt="crop"
                className="select-none pointer-events-none"
                style={{
                  position: 'absolute',
                  top: '50%',
                  left: '50%',
                  transform: `translate(-50%, -50%) translate(${offset.x}px, ${offset.y}px) scale(${scale})`,
                  transformOrigin: 'center center',
                  userSelect: 'none',
                }}
              />
              {/* Rule-of-thirds grid overlay */}
              <div
                className="absolute inset-0 pointer-events-none"
                style={{
                  backgroundImage: `
                    linear-gradient(to right,
                      rgba(255,255,255,0) 0%,
                      rgba(255,255,255,0) 32.9%,
                      rgba(255,255,255,0.35) 33%,
                      rgba(255,255,255,0) 33.5%,
                      rgba(255,255,255,0) 65.4%,
                      rgba(255,255,255,0.35) 66%,
                      rgba(255,255,255,0) 66.5%,
                      rgba(255,255,255,0) 100%
                    ),
                    linear-gradient(to bottom,
                      rgba(255,255,255,0) 0%,
                      rgba(255,255,255,0) 32.9%,
                      rgba(255,255,255,0.35) 33%,
                      rgba(255,255,255,0) 33.5%,
                      rgba(255,255,255,0) 65.4%,
                      rgba(255,255,255,0.35) 66%,
                      rgba(255,255,255,0) 66.5%,
                      rgba(255,255,255,0) 100%
                    )
                  `,
                }}
              />
            </div>
            <div className="flex items-center gap-3">
              <span className="text-sm">Zoom</span>
              <input
                type="range"
                min={0.5}
                max={3}
                step={0.01}
                value={scale}
                onChange={(e) => setScale(Number(e.target.value))}
                className="w-full"
              />
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => { setIsCropping(false); setImageSrc(null); }}>Cancel</Button>
              <Button onClick={applyCrop}>
                <Check className="h-4 w-4 mr-2" /> Apply Crop
              </Button>
            </DialogFooter>
          </div>
        ) : (
        <div className="space-y-6">
          {/* Upload Custom Image */}
          <div>
            <h3 className="font-medium mb-3">Upload Custom Image</h3>
            <div className="flex items-center gap-3">
              <Button variant="outline" asChild disabled={uploading}>
                <label htmlFor="avatar-upload" className="cursor-pointer">
                  <Upload className="w-4 h-4 mr-2" />
                  {uploading ? 'Uploading...' : 'Choose File'}
                </label>
              </Button>
              <input id="avatar-upload" type="file" accept="image/*" onChange={handleFileUpload} className="hidden" />
              <span className="text-sm text-muted-foreground">Max 2MB</span>
            </div>
          </div>

          {/* Predefined Avatars */}
          <div>
            <h3 className="font-medium mb-3">Choose from Gallery</h3>
            <div className="grid grid-cols-4 gap-3">
              {predefinedAvatars.map((avatar, index) => (
                <button key={index} onClick={() => handlePredefinedSelect(avatar)} className="relative group">
                  <Avatar className="w-16 h-16 hover:ring-2 hover:ring-primary transition-all">
                    <AvatarImage src={avatar} alt={`Avatar ${index + 1}`} />
                    <AvatarFallback>{index + 1}</AvatarFallback>
                  </Avatar>
                </button>
              ))}
            </div>
          </div>
        </div>
        )}
        {!isCropping && (
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsOpen(false)}>Close</Button>
          </DialogFooter>
        )}
      </DialogContent>
    </Dialog>
  );
}


