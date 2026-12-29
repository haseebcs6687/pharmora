import React, { createContext, useContext, useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';

const AuthContext = createContext();

async function fetchRole(userId) {
  const { data, error } = await supabase.from('users').select('role').eq('id', userId).single();
  if (error) {
    console.error('Could not load the account role:', error.message);
    return null;
  }
  return data.role;
}

export function AuthProvider({ children }) {
  // undefined means "not known yet", null means "signed out".
  const [user, setUser] = useState(undefined);
  const [profile, setProfile] = useState(null);
  const userId = user?.id;

  useEffect(() => {
    // Do not call supabase inside this callback: the client holds a lock while it runs.
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });
    return () => data.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!userId) return undefined;
    let active = true;
    fetchRole(userId).then((role) => {
      if (active) setProfile({ userId, role });
    });
    return () => {
      active = false;
    };
  }, [userId]);

  const profileReady = profile?.userId === userId;
  const value = {
    user: user ?? null,
    role: user && profileReady ? profile.role : null,
    loading: user === undefined || (Boolean(user) && !profileReady),

    /** Signs in and returns the role, so that the caller knows where to go next. */
    async login(email, password) {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw error;
      return fetchRole(data.user.id);
    },

    /** Every new account is a patient. The database creates the profile row. */
    async register(email, password) {
      const { data, error } = await supabase.auth.signUp({ email, password });
      if (error) throw error;
      return { needsEmailConfirmation: !data.session };
    },

    async logout() {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
    },
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
