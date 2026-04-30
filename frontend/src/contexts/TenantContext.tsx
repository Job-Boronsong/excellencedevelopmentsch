import { createContext, useContext } from 'react';
import type { ReactNode } from 'react';

export type AppMode = 'platform' | 'school';

interface TenantInfo {
  mode: AppMode;
  schema: string | null;
  apiBase: string;
  schoolApiBase: string;
}

// Routes that are always platform-only — never restore a school session here.
const PLATFORM_ONLY_PREFIXES = ['/superadmin', '/school-admin', '/pricing', '/register'];

function isPlatformOnlyPath(path: string) {
  return PLATFORM_ONLY_PREFIXES.some(p => path.startsWith(p));
}

function detect(): TenantInfo {
  const hostname = window.location.hostname;
  const path = window.location.pathname;
  const params = new URLSearchParams(window.location.search);

  // ── Production / named-subdomain routing ────────────────────────
  const isReplit =
    hostname.endsWith('.replit.dev') ||
    hostname.endsWith('.replit.app') ||
    hostname.endsWith('.janeway.replit.dev');
  const isLocal = hostname === 'localhost' || hostname === '127.0.0.1';

  if (!isLocal && !isReplit) {
    // Real subdomain: e.g. torrentialacademy.edubase.com
    const parts = hostname.split('.');
    if (parts.length >= 3) {
      const schema = parts[0];
      return { mode: 'school', schema, apiBase: '/api', schoolApiBase: '/api' };
    }
    return { mode: 'platform', schema: null, apiBase: '/api', schoolApiBase: '/api' };
  }

  // ── Single-domain dev / Replit ───────────────────────────────────

  // 1. Explicit ?school= param always wins and refreshes the stored session.
  const paramSchema = params.get('school');
  if (paramSchema) {
    sessionStorage.setItem('school_schema_session', paramSchema);
    return {
      mode: 'school',
      schema: paramSchema,
      apiBase: '/api',
      schoolApiBase: `/api/school/${paramSchema}`,
    };
  }

  // 2. On school-admin pages restore from localStorage (set at JWT login).
  if (path.startsWith('/school-admin')) {
    const stored = localStorage.getItem('school_schema');
    if (stored) {
      return {
        mode: 'school',
        schema: stored,
        apiBase: '/api',
        schoolApiBase: `/api/school/${stored}`,
      };
    }
  }

  // 3. On platform-only pages, clear the session and show platform UI.
  if (isPlatformOnlyPath(path)) {
    sessionStorage.removeItem('school_schema_session');
    return { mode: 'platform', schema: null, apiBase: '/api', schoolApiBase: '/api' };
  }

  // 4. Restore school mode from sessionStorage (survives refresh & client-side nav).
  const sessionSchema = sessionStorage.getItem('school_schema_session');
  if (sessionSchema) {
    return {
      mode: 'school',
      schema: sessionSchema,
      apiBase: '/api',
      schoolApiBase: `/api/school/${sessionSchema}`,
    };
  }

  // 5. Default: platform mode.
  return { mode: 'platform', schema: null, apiBase: '/api', schoolApiBase: '/api' };
}

const TenantContext = createContext<TenantInfo>(detect());

export function TenantProvider({ children }: { children: ReactNode }) {
  return (
    <TenantContext.Provider value={detect()}>
      {children}
    </TenantContext.Provider>
  );
}

export function useTenant() {
  return useContext(TenantContext);
}
