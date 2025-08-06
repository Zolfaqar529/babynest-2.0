import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/components/auth/AuthProvider';

export interface UserProfile {
  id: string;
  user_name: string;
  email: string;
  share_data_for_research?: boolean;
  created_at: string;
  updated_at: string;
}

export interface Baby {
  id: string;
  user_id: string;
  baby_name: string;
  birth_date: string | null;
  due_date: string | null;
  gender: string | null;
  is_expecting: boolean;
  created_at: string;
  updated_at: string;
}

export interface DailyEntry {
  id: string;
  user_id: string;
  date: string;
  physical_feelings?: string;
  emotional_state?: string;
  notes?: string;
  energy_level?: number;
  ai_feedback?: string;
  symptoms?: string[];
  source_tab?: string;
  mood?: number;
  sleep?: number;
  weight?: string;
  exercise?: string;
  stress_level?: number;
  sleep_quality?: number;
  nausea_level?: number;
  created_at: string;
  updated_at: string;
}

export function useSupabaseData() {
  const { user } = useAuth();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [baby, setBaby] = useState<Baby | null>(null);
  const [dailyEntries, setDailyEntries] = useState<DailyEntry[]>([]);
  const [loading, setLoading] = useState(true);

  // Load user data when authenticated
  useEffect(() => {
    if (user) {
      loadUserData();
    } else {
      setProfile(null);
      setBaby(null);
      setDailyEntries([]);
      setLoading(false);
    }
  }, [user]);

  const loadUserData = async () => {
    if (!user) return;

    setLoading(true);
    try {
      // Load profile
      const { data: profileData } = await supabase
        .from('profiles')
        .select('*')
        .eq('user_id', user.id)
        .single();

      if (profileData) {
        setProfile(profileData);
      }

      // Load baby
      const { data: babyData } = await supabase
        .from('babies')
        .select('*')
        .eq('user_id', user.id)
        .single();

      if (babyData) {
        setBaby(babyData);
      }

      // Load daily entries
      const { data: entriesData } = await supabase
        .from('daily_entries')
        .select('*')
        .eq('user_id', user.id)
        .order('date', { ascending: false });

      if (entriesData) {
        setDailyEntries(entriesData);
      }
    } catch (error) {
      console.error('Error loading user data:', error);
    } finally {
      setLoading(false);
    }
  };

  const saveDailyEntry = async (data: {
    date: string;
    mood?: number;
    energy?: number;
    sleep?: number;
    symptoms?: string[];
    weight?: string;
    exercise?: string;
    notes?: string;
    physical_feelings?: string;
    emotional_state?: string;
    source_tab?: string;
    stress_level?: number;
    sleep_quality?: number;
    nausea_level?: number;
  }) => {
    if (!user) return null;

    try {
      // Check if entry exists for this date
      const { data: existingEntry } = await supabase
        .from('daily_entries')
        .select('*')
        .eq('user_id', user.id)
        .eq('date', data.date)
        .single();

      if (existingEntry) {
        // Update existing entry
        const { data: updatedEntry, error } = await supabase
          .from('daily_entries')
          .update({
            ...data,
            energy_level: data.energy,
          })
          .eq('id', existingEntry.id)
          .select()
          .single();

        if (error) throw error;

        // Update local state
        setDailyEntries(prev => 
          prev.map(entry => 
            entry.id === existingEntry.id 
              ? { ...entry, ...updatedEntry }
              : entry
          )
        );

        return updatedEntry;
      } else {
        // Create new entry
        const { data: newEntry, error } = await supabase
          .from('daily_entries')
          .insert({
            user_id: user.id,
            ...data,
            energy_level: data.energy,
          })
          .select()
          .single();

        if (error) throw error;

        // Update local state
        setDailyEntries(prev => [newEntry, ...prev]);

        return newEntry;
      }
    } catch (error) {
      console.error('Error saving daily entry:', error);
      throw error;
    }
  };

  const getTodayEntry = () => {
    const today = new Date().toISOString().split('T')[0];
    return dailyEntries.find(entry => entry.date === today);
  };

  return {
    profile,
    baby,
    dailyEntries,
    loading,
    saveDailyEntry,
    getTodayEntry,
    refreshData: loadUserData,
  };
}