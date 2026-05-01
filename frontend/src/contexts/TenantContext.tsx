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

/**
 * Decode the payload of a JWT without verifying the signature.
 * Returns null on any error (malformed token, bad base64, etc.).
 */
function decodeJwtPayload(token: string): Record<string, unknown> | null {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    // base64url → base64 → decode
    const b64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const json = atob(b64);
    return JSON.parse(json);
  } catch {
    return null;
  }
}

/**
 * Read the school schema from the stored JWT access token.
 * The backend embeds `schema` as a custom claim at login time so each
 * browser tab can independently know which school it belongs to —
 * without conflicting via a single shared localStorage key.
 */
function schemaFromJwt(): string | null {
  const token = localStorage.getItem('school_access_token');
  if (!token) return null;
  const payload = decodeJwtPayload(token);
  if (!payload) return null;
  const s = payload['schema'];
  return typeof s === 'string' && s ? s : null;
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

  // 1. Explicit ?school= param always wins (sets sessionStorage for same-tab navigation).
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

  // 2. On school-admin pages: pick the schema by priority:
  //    a) ?schema= URL param (used by superadmin impersonation — most explicit)
  //    b) JWT claim (per-session, no cross-tab conflict)
  //    c) Legacy localStorage key (fallback for old tokens or pre-JWT logins)
  if (path.startsWith('/school-admin')) {
    const urlSchema = params.get('schema');
    if (urlSchema) {
      localStorage.setItem('school_schema', urlSchema);
      sessionStorage.setItem('school_admin_schema', urlSchema);
      return {
        mode: 'school',
        schema: urlSchema,
        apiBase: '/api',
        schoolApiBase: `/api/school/${urlSchema}`,
      };
    }

    // Persist the schema across school-admin navigations (loses the ?schema= param)
    const persistedAdminSchema = sessionStorage.getItem('school_admin_schema');
    if (persistedAdminSchema) {
      return {
        mode: 'school',
        schema: persistedAdminSchema,
        apiBase: '/api',
        schoolApiBase: `/api/school/${persistedAdminSchema}`,
      };
    }

    const jwtSchema = schemaFromJwt();
    if (jwtSchema) {
      sessionStorage.setItem('school_admin_schema', jwtSchema);
      localStorage.setItem('school_schema', jwtSchema);
      return {
        mode: 'school',
        schema: jwtSchema,
        apiBase: '/api',
        schoolApiBase: `/api/school/${jwtSchema}`,
      };
    }

    // Fallback: legacy localStorage (set by older login code or impersonation)
    const stored = localStorage.getItem('school_schema');
    if (stored) {
      sessionStorage.setItem('school_admin_schema', stored);
      return {
        mode: 'school',
        schema: stored,
        apiBase: '/api',
        schoolApiBase: `/api/school/${stored}`,
      };
    }
    return { mode: 'platform', schema: null, apiBase: '/api', schoolApiBase: '/api' };
  }

  // 3. Platform-only pages — clear school session state.
  if (isPlatformOnlyPath(path)) {
    sessionStorage.removeItem('school_schema_session');
    sessionStorage.removeItem('school_admin_schema');
    return { mode: 'platform', schema: null, apiBase: '/api', schoolApiBase: '/api' };
  }

  // 4. Restore school mode from sessionStorage (set when ?school= was first seen).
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
