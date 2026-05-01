import { createContext, useContext, useState, useEffect } from 'react';
import type { ReactNode } from 'react';
import { useLocation } from 'react-router-dom';

export type AppMode = 'platform' | 'school';

interface TenantInfo {
  mode: AppMode;
  schema: string | null;
  apiBase: string;
  schoolApiBase: string;
}

const PLATFORM_ONLY_PREFIXES = ['/superadmin', '/pricing', '/register'];

function isPlatformOnlyPath(path: string) {
  return PLATFORM_ONLY_PREFIXES.some(p => path.startsWith(p));
}

function detect(): TenantInfo {
  const hostname = window.location.hostname;
  const path = window.location.pathname;
  const params = new URLSearchParams(window.location.search);

  const isReplit =
    hostname.endsWith('.replit.dev') ||
    hostname.endsWith('.replit.app') ||
    hostname.endsWith('.janeway.replit.dev');
  const isLocal = hostname === 'localhost' || hostname === '127.0.0.1';

  if (!isLocal && !isReplit) {
    const parts = hostname.split('.');
    if (parts.length >= 3) {
      const schema = parts[0];
      return { mode: 'school', schema, apiBase: '/api', schoolApiBase: '/api' };
    }
    return { mode: 'platform', schema: null, apiBase: '/api', schoolApiBase: '/api' };
  }

  // 1. Explicit ?school= param always wins.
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
    // No stored schema yet (first visit to login page before any login)
    return { mode: 'platform', schema: null, apiBase: '/api', schoolApiBase: '/api' };
  }

  // 3. Platform-only pages — clear school session.
  if (isPlatformOnlyPath(path)) {
    sessionStorage.removeItem('school_schema_session');
    return { mode: 'platform', schema: null, apiBase: '/api', schoolApiBase: '/api' };
  }

  // 4. Restore school mode from sessionStorage.
  const sessionSchema = sessionStorage.getItem('school_schema_session');
  if (sessionSchema) {
    return {
      mode: 'school',
      schema: sessionSchema,
      apiBase: '/api',
      schoolApiBase: `/api/school/${sessionSchema}`,
    };
  }

  return { mode: 'platform', schema: null, apiBase: '/api', schoolApiBase: '/api' };
}

const TenantContext = createContext<TenantInfo>(detect());

export function TenantProvider({ children }: { children: ReactNode }) {
  const location = useLocation();
  const [info, setInfo] = useState<TenantInfo>(detect);

  useEffect(() => {
    setInfo(detect());
  }, [location.pathname, location.search]);

  return (
    <TenantContext.Provider value={info}>
      {children}
    </TenantContext.Provider>
  );
}

export function useTenant() {
  return useContext(TenantContext);
}
