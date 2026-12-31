import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = supabaseUrl && supabaseAnonKey
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;

export type UserProfile = {
  id: string;
  email: string;
  created_at: string;
  plan: 'free' | 'paid';
  ai_calls_used: number;
  ai_call_cap: number;
};

export type Submission = {
  id: string;
  user_id: string;
  asset_tag: string;
  language: string;
  answer: string;
  verdict: 'PASS' | 'BLOCKED';
  points: number;
  max_points: number;
  gates: any;
  criteria: any;
  tags: string[];
  created_at: string;
};
