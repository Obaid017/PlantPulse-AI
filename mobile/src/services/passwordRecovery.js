import { encode } from 'base64-arraybuffer';
import { digest, getRandomValues } from 'expo-crypto';
import { recoveryAuth, discardRecoverySession } from './supabaseClient';

const REDIRECT_URL = 'plantpulse-ai://reset-password';
const INVALID_LINK = 'This reset link is invalid, expired, or already used. Request a new link and open it on this phone.';

function enablePkceCrypto() {
  // Give Supabase's PKCE implementation native randomness and SHA-256 on Android.
  globalThis.crypto ??= {};
  globalThis.crypto.getRandomValues ??= getRandomValues;
  globalThis.crypto.subtle ??= { digest };
  globalThis.btoa ??= (value) => {
    const bytes = new Uint8Array(value.length);
    for (let index = 0; index < value.length; index += 1) {
      const byte = value.charCodeAt(index);
      if (byte > 255) throw new TypeError('Expected a binary string');
      bytes[index] = byte;
    }
    return encode(bytes.buffer);
  };

  if (typeof TextEncoder !== 'function' || !globalThis.crypto.subtle.digest) {
    throw new Error('Password recovery requires SHA-256 support');
  }
}

export async function sendPasswordReset(email) {
  enablePkceCrypto();
  const { error } = await recoveryAuth.resetPasswordForEmail(email, { redirectTo: REDIRECT_URL });
  // Use the same response for unknown and ineligible addresses.
  if (error && error.code !== 'email_address_not_authorized' && error.code !== 'user_not_found') {
    throw error;
  }
}

export function getRecoveryCallback(url) {
  if (typeof url !== 'string' || url.split(/[?#]/, 1)[0] !== REDIRECT_URL) return null;

  try {
    const { searchParams, hash } = new URL(url);
    const fragment = new URLSearchParams(hash.slice(1));
    const codes = searchParams.getAll('code');
    const hasError = [searchParams, fragment].some((params) =>
      params.has('error') || params.has('error_code') || params.has('error_description')
    );
    if (!hasError && codes.length === 1 && codes[0].trim()) return { code: codes[0] };
  } catch {
    // A malformed callback gets the same message as an expired link.
  }

  return { code: null };
}

export async function verifyRecoveryLink(code) {
  if (!code) throw new Error(INVALID_LINK);
  const { data, error } = await recoveryAuth.exchangeCodeForSession(code);
  if (error) throw error;
  if (!data.session || data.redirectType !== 'recovery') {
    await discardRecoverySession();
    throw new Error(INVALID_LINK);
  }
}

export async function saveRecoveryPassword(password) {
  const { error } = await recoveryAuth.updateUser({ password });
  if (error) throw error;
  await discardRecoverySession();
}

export function recoverySessionExpired(error) {
  return error?.name === 'AuthSessionMissingError' || error?.status === 401 || [
    'bad_jwt', 'session_expired', 'session_not_found', 'refresh_token_not_found',
    'refresh_token_already_used', 'reauthentication_needed',
  ].includes(error?.code);
}

export function recoveryErrorMessage(error, step) {
  if (error?.status === 429 || ['over_request_rate_limit', 'over_email_send_rate_limit'].includes(error?.code)) {
    return step === 'verify'
      ? 'Too many attempts. Please wait before requesting a new link.'
      : 'Too many attempts. Please wait and try again later.';
  }
  if (error?.name === 'AuthRetryableFetchError' || error?.status === 0) {
    return step === 'verify'
      ? 'We could not check the link. Check your internet connection, then request a new link.'
      : 'We could not connect. Check your internet connection and try again.';
  }
  if (step === 'verify') return INVALID_LINK;
  if (step === 'request') {
    if (error?.code === 'email_address_invalid') return 'Enter a valid email address.';
    return 'We could not send a reset link. Please try again.';
  }
  if (recoverySessionExpired(error)) return 'Your reset session has expired. Request a new link.';
  if (error?.code === 'same_password') return 'Choose a password different from your old one.';
  if (error?.code === 'weak_password' || error?.name === 'AuthWeakPasswordError') {
    return 'Choose a stronger password. Try using more characters and adding a symbol.';
  }
  return 'We could not save your password. Please try again.';
}
