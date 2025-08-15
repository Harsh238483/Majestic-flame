import React, { useEffect, useRef, useState } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

type AddressSelection = {
  address?: string;
  city?: string;
  district?: string;
  postalCode?: string;
  country?: string;
  lat: number;
  lng: number;
};

interface LeafletAddressPickerProps {
  defaultCenter?: { lat: number; lng: number };
  defaultZoom?: number;
  onSelect: (sel: AddressSelection) => void;
  className?: string;
}

declare global {
  interface Window {
    L: any;
  }
}

const ensureLeafletLoaded = async (): Promise<typeof window.L> => {
  if (window.L) return window.L;

  // Inject CSS
  const existingCss = document.querySelector('link[data-leaflet]') as HTMLLinkElement | null;
  if (!existingCss) {
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = 'https://unpkg.com/leaflet/dist/leaflet.css';
    link.setAttribute('data-leaflet', 'true');
    document.head.appendChild(link);
  }

  // Inject JS
  await new Promise<void>((resolve, reject) => {
    const existing = document.querySelector('script[data-leaflet]') as HTMLScriptElement | null;
    if (existing) {
      if (window.L) return resolve();
      existing.addEventListener('load', () => resolve());
      existing.addEventListener('error', () => reject(new Error('Leaflet script failed to load')));
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://unpkg.com/leaflet/dist/leaflet.js';
    script.async = true;
    script.defer = true;
    script.setAttribute('data-leaflet', 'true');
    script.onload = () => resolve();
    script.onerror = () => reject(new Error('Leaflet script failed to load'));
    document.body.appendChild(script);
  });

  return window.L;
};

export default function LeafletAddressPicker({
  defaultCenter = { lat: 28.6139, lng: 77.2090 },
  defaultZoom = 5,
  onSelect,
  className,
}: LeafletAddressPickerProps) {
  const mapRef = useRef<HTMLDivElement | null>(null);
  const leafletMapRef = useRef<any>(null);
  const markerRef = useRef<any>(null);
  const [ready, setReady] = useState(false);
  const [query, setQuery] = useState('');

  useEffect(() => {
    let isMounted = true;
    ensureLeafletLoaded()
      .then((L) => {
        if (!isMounted || !mapRef.current) return;
        const map = L.map(mapRef.current).setView([defaultCenter.lat, defaultCenter.lng], defaultZoom);
        leafletMapRef.current = map;
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
          attribution: '&copy; OpenStreetMap contributors',
        }).addTo(map);

        map.on('click', async (e: any) => {
          placeMarker(L, e.latlng.lat, e.latlng.lng);
          await reverseAndSelect(e.latlng.lat, e.latlng.lng);
        });

        setReady(true);
      })
      .catch(() => setReady(false));

    return () => {
      isMounted = false;
      try {
        if (leafletMapRef.current) {
          leafletMapRef.current.remove();
          leafletMapRef.current = null;
        }
      } catch {}
    };
  }, [defaultCenter.lat, defaultCenter.lng, defaultZoom]);

  const placeMarker = (L: any, lat: number, lng: number) => {
    if (!leafletMapRef.current) return;
    if (markerRef.current) {
      leafletMapRef.current.removeLayer(markerRef.current);
    }
    markerRef.current = L.marker([lat, lng]).addTo(leafletMapRef.current);
  };

  const reverseAndSelect = async (lat: number, lng: number) => {
    try {
      const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}`);
      const data = await res.json();
      const addr = data?.address || {};
      const selection: AddressSelection = {
        address: data?.display_name,
        city: addr.city || addr.town || addr.village || addr.hamlet,
        district: addr.state || addr.county || addr.region,
        postalCode: addr.postcode,
        country: addr.country,
        lat,
        lng,
      };
      onSelect(selection);
    } catch {
      onSelect({ lat, lng });
    }
  };

  const findMyLocation = () => {
    if (!navigator.geolocation || !leafletMapRef.current || !window.L) return;
    navigator.geolocation.getCurrentPosition(async (pos) => {
      const { latitude: lat, longitude: lng } = pos.coords;
      leafletMapRef.current.setView([lat, lng], 15);
      placeMarker(window.L, lat, lng);
      await reverseAndSelect(lat, lng);
    }, () => {
      // ignore errors silently
    });
  };

  const searchLocation = async () => {
    if (!query || !leafletMapRef.current || !window.L) return;
    try {
      const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}`);
      const data = await res.json();
      if (Array.isArray(data) && data.length > 0) {
        const lat = parseFloat(data[0].lat);
        const lng = parseFloat(data[0].lon);
        leafletMapRef.current.setView([lat, lng], 14);
        placeMarker(window.L, lat, lng);
        await reverseAndSelect(lat, lng);
      }
    } catch {
      // ignore errors
    }
  };

  return (
    <div className={className}>
      <div ref={mapRef} style={{ height: 400, width: '100%', borderRadius: 12, overflow: 'hidden', zIndex: 1 }} />
      <div className="mt-3 flex flex-col sm:flex-row gap-2">
        <div className="flex-1">
          <Input
            placeholder="Enter location..."
            className="w-full bg-background text-foreground placeholder:text-muted-foreground"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <Button type="button" onClick={searchLocation} className="shrink-0">
          Search
        </Button>
        <Button type="button" variant="outline" onClick={findMyLocation} className="shrink-0">
          My Location
        </Button>
      </div>
      {!ready && (
        <p className="text-xs text-muted-foreground mt-2">Loading map…</p>
      )}
    </div>
  );
}


