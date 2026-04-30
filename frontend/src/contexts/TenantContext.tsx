import { createContext, useContext } from 'react';
import type { ReactNode } from 'react';

export type AppMode = 'platform' | 'school';

interface TenantInfo {
  mode: AppMode;
  schema: string | null;
  apiBase: string;
  schoolApiBase: string;
}

function detect(): TenantInfo {
  const hostname = window.location.hostname;
  const platformHosts = ['localhost', '127.0.0.1'];
  const isReplit = hostname.endsWith('.replit.dev') || hostname.endsWith('.replit.app') || hostname.endsWith('.janeway.replit.dev');

  if (platformHosts.includes(hostname) || isReplit) {
    const params = new URLSearchParams(window.location.search);
    const schema = params.get('school');
    if (schema) {
      return {
        mode: 'school',
        schema,
        apiBase: '/api',
        schoolApiBase: `/api/school/${schema}`,
      };
    }
    // On school-admin pages, restore schema persisted after login
    const storedSchema = localStorage.getItem('school_schema');
    if (storedSchema && window.location.pathname.startsWith('/school-admin')) {
      return {
        mode: 'school',
        schema: storedSchema,
        apiBase: '/api',
        schoolApiBase: `/api/school/${storedSchema}`,
      };
    }
    return { mode: 'platform', schema: null, apiBase: '/api', schoolApiBase: '/api' };
  }

  const parts = hostname.split('.');
  if (parts.length >= 3) {
    const schema = parts[0];
    return { mode: 'school', schema, apiBase: '/api', schoolApiBase: '/api' };
  }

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
