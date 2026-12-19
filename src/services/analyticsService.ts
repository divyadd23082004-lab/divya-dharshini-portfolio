import { isSupabaseConfigured, requireSupabase, supabase } from '../lib/supabase';
import type { DeviceType, PortfolioVisit } from '../types/portfolio';

const VISITOR_STORAGE_KEY = 'dd_portfolio_visitor_id';
const SESSION_STORAGE_KEY = 'dd_portfolio_session_id';
const TRACKED_PATH_KEY = 'dd_portfolio_tracked_paths';

function generateId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}_${crypto.randomUUID()}`;
  }
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
}

function getOrCreateStorageId(storage: Storage, key: string, prefix: string): string {
  try {
    const existing = storage.getItem(key);
    if (existing && existing.length >= 8) return existing;
    const created = generateId(prefix);
    storage.setItem(key, created);
    return created;
  } catch {
    return generateId(prefix);
  }
}

function detectDeviceType(width: number): DeviceType {
  if (width < 768) return 'Mobile';
  if (width < 1024) return 'Tablet';
  return 'Desktop';
}

function detectBrowser(ua: string): string {
  if (ua.includes('Edg/')) return 'Edge';
  if (ua.includes('OPR/') || ua.includes('Opera')) return 'Opera';
  if (ua.includes('Firefox/')) return 'Firefox';
  if (ua.includes('Chrome/') && !ua.includes('Edg/')) return 'Chrome';
  if (ua.includes('Safari/') && !ua.includes('Chrome/')) return 'Safari';
  return 'Other';
}

function parseReferrer(rawReferrer: string): string | null {
  if (!rawReferrer) return null;
  try {
    const url = new URL(rawReferrer);
    if (url.hostname === window.location.hostname) return null;
    return url.hostname;
  } catch {
    return null;
  }
}

/**
 * Records a privacy-friendly public portfolio visit in Supabase.
 * Deduplicated per session + page path to avoid inflating counts on React StrictMode double-renders.
 */
export async function trackPortfolioVisit(pagePath = '/'): Promise<void> {
  if (!isSupabaseConfigured || !supabase || typeof window === 'undefined') {
    return;
  }

  try {
    const rawTracked = window.sessionStorage.getItem(TRACKED_PATH_KEY);
    const trackedPaths: string[] = rawTracked ? (JSON.parse(rawTracked) as string[]) : [];
    if (trackedPaths.includes(pagePath)) {
      return;
    }
    trackedPaths.push(pagePath);
    window.sessionStorage.setItem(TRACKED_PATH_KEY, JSON.stringify(trackedPaths));

    const visitorId = getOrCreateStorageId(window.localStorage, VISITOR_STORAGE_KEY, 'vis');
    const sessionId = getOrCreateStorageId(window.sessionStorage, SESSION_STORAGE_KEY, 'ses');
    const screenWidth = window.innerWidth || null;
    const deviceType = detectDeviceType(window.innerWidth || 1280);
    const browser = detectBrowser(navigator.userAgent || '');
    const referrer = parseReferrer(document.referrer || '');

    await supabase.from('portfolio_visits').insert({
      visitor_id: visitorId,
      session_id: sessionId,
      page_path: pagePath.slice(0, 255),
      referrer,
      device_type: deviceType,
      browser,
      screen_width: screenWidth,
    });
  } catch {
    // Analytics should never block or break the public portfolio experience
  }
}

export async function fetchPortfolioVisits(limit = 500): Promise<PortfolioVisit[]> {
  const client = requireSupabase();
  const { data, error } = await client
    .from('portfolio_visits')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(limit);
  if (error) throw new Error(error.message);
  return (data as PortfolioVisit[] | null) ?? [];
}

export async function clearPortfolioVisits(): Promise<void> {
  const client = requireSupabase();
  const { error } = await client
    .from('portfolio_visits')
    .delete()
    .neq('id', '00000000-0000-0000-0000-000000000000');
  if (error) throw new Error(error.message);
}
