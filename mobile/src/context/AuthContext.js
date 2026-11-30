import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import { Linking } from 'react-native';
import { supabase, discardRecoverySession } from '../services/supabaseClient';
import {
  getRecoveryCallback,
  recoveryErrorMessage,
  recoverySessionExpired,
  saveRecoveryPassword,
  verifyRecoveryLink,
} from '../services/passwordRecovery';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [sessionLoading, setSessionLoading] = useState(true);
  const [initialLinkLoading, setInitialLinkLoading] = useState(true);
  const [recovery, setRecovery] = useState(null);
  const [returnToSignIn, setReturnToSignIn] = useState(false);
  const handlingRecoveryLink = useRef(false);

  useEffect(() => {
    if (!supabase) {
      setSessionLoading(false);
      setInitialLinkLoading(false);
      return;
    }

    let active = true;
    let lastReceivedUrl;

    async function openRecoveryLink(url) {
      const callback = getRecoveryCallback(url);
      if (!active || !callback || handlingRecoveryLink.current) return;

      handlingRecoveryLink.current = true;
      setRecovery({ status: 'verifying' });
      try {
        await verifyRecoveryLink(callback.code);
        if (active) setRecovery({ status: 'ready' });
      } catch (error) {
        handlingRecoveryLink.current = false;
        if (active) setRecovery({ status: 'failed', message: recoveryErrorMessage(error, 'verify') });
      }
    }

    const linkSubscription = Linking.addEventListener('url', ({ url }) => {
      lastReceivedUrl = url;
      openRecoveryLink(url);
    });
    Linking.getInitialURL().then((url) => {
      if (url !== lastReceivedUrl) openRecoveryLink(url);
    }).catch(() => {
      // Regular sign-in stays available if the system cannot read its launch URL.
    }).finally(() => {
      if (active) setInitialLinkLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, newSession) => {
      if (!active) return;
      setSession(newSession);
      if (event === 'INITIAL_SESSION') setSessionLoading(false);
      if (newSession) setReturnToSignIn(false);
    });

    return () => {
      active = false;
      linkSubscription.remove();
      subscription.unsubscribe();
    };
  }, []);

  async function signIn(email, password) {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
  }

  async function signUp(name, email, password) {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { full_name: name } },
    });
    if (error) throw error;
    return data;
  }

  async function signOut() {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
  }

  async function resetPassword(password) {
    try {
      await saveRecoveryPassword(password);
      setRecovery({ status: 'complete' });
    } catch (error) {
      if (!recoverySessionExpired(error)) throw error;
      await discardRecoverySession();
      handlingRecoveryLink.current = false;
      setRecovery({ status: 'failed', message: recoveryErrorMessage(error, 'save') });
    }
  }

  async function leaveRecovery() {
    if (recovery?.status === 'ready') await discardRecoverySession();
    setReturnToSignIn(!session);
    setRecovery(null);
    handlingRecoveryLink.current = false;
  }

  return (
    <AuthContext.Provider value={{
      session,
      loading: sessionLoading || initialLinkLoading,
      signIn,
      signUp,
      signOut,
      recovery,
      returnToSignIn,
      requestNewRecoveryLink: () => setRecovery({ status: 'request' }),
      resetPassword,
      leaveRecovery,
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
