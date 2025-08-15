import { useEffect, useState, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';

export interface ProfileData {
  first_name: string;
  last_name: string;
  avatar_url?: string | null;
  phone?: string | null;
  address?: string | null;
  city?: string | null;
  postal_code?: string | null;
  country?: string | null;
}

export function useProfile() {
  const { user } = useAuth();
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  const fetchProfile = useCallback(async () => {
    if (!user) {
      setProfile(null);
      setLoading(false);
      return;
    }
    setLoading(true);
    const { data, error } = await supabase
      .from('profiles')
      .select('first_name, last_name, avatar_url, phone, address, city, postal_code, country')
      .eq('user_id', user.id)
      .maybeSingle();

    if (error) {
      // Silently fail; caller can show toasts
      setProfile(null);
    } else if (!data) {
      // Create a blank profile row for the user if it does not exist
      await supabase.from('profiles').insert({ user_id: user.id });
      setProfile({
        first_name: '',
        last_name: '',
        avatar_url: null,
        phone: null,
        address: null,
        city: null,
        postal_code: null,
        country: null,
      });
    } else {
      setProfile(data as ProfileData);
    }
    setLoading(false);
  }, [user]);

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  const updateProfile = async (updates: Partial<ProfileData>) => {
    if (!user) return { error: new Error('Not authenticated') };
    const { error } = await supabase
      .from('profiles')
      .update({ ...updates })
      .eq('user_id', user.id);
    if (!error) {
      setProfile(prev => ({ ...(prev || {} as ProfileData), ...updates } as ProfileData));
    }
    return { error };
  };

  return { profile, loading, updateProfile, refresh: fetchProfile };
}


