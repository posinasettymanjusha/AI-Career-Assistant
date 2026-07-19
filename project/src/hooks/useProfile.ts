import { useEffect, useState, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { profileService } from '../services/dataService';
import type { Profile } from '../types';

export function useProfile() {
  const { user } = useAuth();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  const loadProfile = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      let data = await profileService.getProfile(user.id);
      if (!data) {
        data = await profileService.createProfile(user.id, user.email ?? null, {
          full_name: (user.user_metadata?.full_name as string) ?? '',
        });
      }
      setProfile(data);
    } catch (err) {
      console.error('Failed to load profile:', err);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  return { profile, setProfile, loading, reload: loadProfile };
}
