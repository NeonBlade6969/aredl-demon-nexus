import { UserProfile } from '../types';

const CONSENT_COOKIE = 'aredl_nexus_consent';
const PROFILE_PREFIX = 'aredl_nexus_prof_';
const MAX_CHUNK_SIZE = 3400; // Safe limit per HTTP cookie (< 4096 bytes)
const MAX_CHUNKS = 12;

export type CookieConsentState = 'pending' | 'accepted' | 'declined';

export const DEFAULT_PROFILE: UserProfile = {
  username: 'DemonSlayer',
  hardestName: '',
  hardestAttempts: null,
  entries: {},
};

function getRawCookie(name: string): string | null {
  const prefix = `${encodeURIComponent(name)}=`;
  const parts = document.cookie.split(';');
  for (const part of parts) {
    const trimmed = part.trim();
    if (trimmed.startsWith(prefix)) {
      return decodeURIComponent(trimmed.slice(prefix.length));
    }
  }
  return null;
}

function setRawCookie(name: string, value: string, days = 365): void {
  const maxAge = days * 24 * 60 * 60;
  document.cookie = `${encodeURIComponent(name)}=${encodeURIComponent(value)}; max-age=${maxAge}; path=/; SameSite=Lax`;
}

function deleteRawCookie(name: string): void {
  document.cookie = `${encodeURIComponent(name)}=; max-age=0; path=/; SameSite=Lax`;
}

export function getCookieConsent(): CookieConsentState {
  const val = getRawCookie(CONSENT_COOKIE);
  if (val === 'accepted' || val === 'declined') return val;
  return 'pending';
}

export function setCookieConsent(state: 'accepted' | 'declined'): void {
  setRawCookie(CONSENT_COOKIE, state, 365);
  if (state === 'declined') {
    clearProfileCookies();
  }
}

export function clearProfileCookies(): void {
  for (let i = 0; i < MAX_CHUNKS; i++) {
    deleteRawCookie(`${PROFILE_PREFIX}${i}`);
  }
}

export function loadProfileFromCookies(): UserProfile {
  if (getCookieConsent() !== 'accepted') {
    return { ...DEFAULT_PROFILE, entries: {} };
  }
  try {
    let combined = '';
    for (let i = 0; i < MAX_CHUNKS; i++) {
      const chunk = getRawCookie(`${PROFILE_PREFIX}${i}`);
      if (!chunk) break;
      combined += chunk;
    }
    if (!combined) return { ...DEFAULT_PROFILE, entries: {} };
    const parsed = JSON.parse(combined) as Partial<UserProfile>;
    return {
      username: parsed.username || DEFAULT_PROFILE.username,
      hardestName: parsed.hardestName || '',
      hardestAttempts: parsed.hardestAttempts ?? null,
      entries: parsed.entries || {},
    };
  } catch {
    return { ...DEFAULT_PROFILE, entries: {} };
  }
}

export function saveProfileToCookies(profile: UserProfile): boolean {
  if (getCookieConsent() !== 'accepted') {
    return false;
  }
  try {
    const json = JSON.stringify(profile);
    clearProfileCookies();
    for (let i = 0; i < MAX_CHUNKS; i++) {
      const start = i * MAX_CHUNK_SIZE;
      if (start >= json.length) break;
      const chunk = json.slice(start, start + MAX_CHUNK_SIZE);
      setRawCookie(`${PROFILE_PREFIX}${i}`, chunk, 365);
    }
    return true;
  } catch {
    return false;
  }
}
