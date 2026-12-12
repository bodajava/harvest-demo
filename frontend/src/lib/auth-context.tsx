'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';
import api, {
  apiPost,
  clearAuthStorage,
  getStoredCompanyId,
  getStoredTenantId,
  getItem,
  removeItem,
  setItem,
  setStoredToken,
  STORAGE_KEYS,
} from './api';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------
import { Company } from '@/types/api';
import { IS_DEMO_MODE } from './demo-mode';
import { getDemoSeedSnapshot } from './demo/harvest-mock-adapter';

export interface AuthUser {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  tenantId: string;
  role: string;
}

interface LoginCredentials {
  email: string;
  password: string;
}

interface BackendUser {
  id: string | number | bigint;
  tenantId: string | number | bigint;
  name: string;
  email: string;
  status: string;
  role?: {
    id: string | number | bigint;
    name: string;
  } | null;
}

interface BackendLoginResponse {
  accessToken: string;
  refreshToken: string;
  user: BackendUser;
}

export interface TenantPlan {
  id: string;
  name: string;
  code: string;
}

export interface Tenant {
  id: string;
  name: string;
  plan: TenantPlan | null;
}

interface AuthContextValue {
  user: AuthUser | null;
  tenant: Tenant | null;
  activeCompanyId: string | null;
  availableCompanies: Company[];
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (credentials: LoginCredentials) => Promise<void>;
  logout: () => void;
  setActiveCompany: (companyId: string) => void;
  refreshUser: () => Promise<void>;
}

// ---------------------------------------------------------------------------
// Context
// ---------------------------------------------------------------------------
const AuthContext = createContext<AuthContextValue | null>(null);

// ---------------------------------------------------------------------------
// Provider
// ---------------------------------------------------------------------------
export function AuthProvider({ children }: { children: React.ReactNode }) {
  const demoSeed = IS_DEMO_MODE ? getDemoSeedSnapshot() : null;
  const [user, setUser] = useState<AuthUser | null>(demoSeed ? demoSeed.authUser : null);
  const [tenant, setTenant] = useState<Tenant | null>(demoSeed ? demoSeed.authTenant : null);
  const [activeCompanyId, setActiveCompanyId] = useState<string | null>(
    demoSeed ? demoSeed.companies[0]?.id ?? '1' : null,
  );
  const [availableCompanies, setAvailableCompanies] = useState<Company[]>(
    demoSeed ? demoSeed.companies : [],
  );
  const [isLoading, setIsLoading] = useState(!IS_DEMO_MODE);

  // Fetch tenant details
  const fetchTenant = useCallback(async () => {
    try {
      const data = await api.get<Tenant>('/tenants/current').then((r) => r.data);
      setTenant(data);
    } catch {
      setTenant(null);
    }
  }, []);

  // Fetch the current user's profile from localStorage (fallback since /auth/me is not implemented in backend)
  const fetchUser = useCallback(async () => {
    try {
      const stored = getItem(STORAGE_KEYS.USER);
      if (stored) {
        const profile = JSON.parse(stored) as AuthUser;
        setUser(profile);
      } else {
        setUser(null);
      }
    } catch {
      setUser(null);
    }
  }, []);

  // Fetch companies belonging to the authenticated tenant
  const fetchCompanies = useCallback(async () => {
    try {
      const companies = await api
        .get<Company[]>('/companies')
        .then((r) => r.data);
      const list = Array.isArray(companies) ? companies : [];
      setAvailableCompanies(list);

      const stored = getStoredCompanyId();
      const isValid = stored && list.some((c) => c.id === stored);
      if (!isValid && list.length > 0) {
        const defaultId = list[0].id;
        setItem(STORAGE_KEYS.COMPANY_ID, defaultId);
        setActiveCompanyId(defaultId);
      } else if (!stored) {
        setActiveCompanyId(null);
      }
    } catch {
      setAvailableCompanies([]);
    }
  }, []);

  // Listen for auth:expired events dispatched by the API 401 interceptor
  useEffect(() => {
    if (IS_DEMO_MODE) return;
    function handleAuthExpired() {
      setUser(null);
      setAvailableCompanies([]);
      setActiveCompanyId(null);
      if (typeof window !== 'undefined' && window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }
    if (typeof window !== 'undefined') {
      window.addEventListener('auth:expired', handleAuthExpired);
      return () => window.removeEventListener('auth:expired', handleAuthExpired);
    }
  }, []);

  // Initialise from cookie-based session on mount
  useEffect(() => {
    if (IS_DEMO_MODE) {
      const seed = getDemoSeedSnapshot();
      setStoredToken('demo-access-token');
      setItem(STORAGE_KEYS.TENANT_ID, seed.authUser.tenantId);
      setItem(STORAGE_KEYS.USER, JSON.stringify(seed.authUser));
      const storedComp = getStoredCompanyId();
      const validComp = storedComp && seed.companies.some((c) => c.id === storedComp)
        ? storedComp
        : (seed.companies[0]?.id ?? '1');
      setItem(STORAGE_KEYS.COMPANY_ID, validComp);
      setUser(seed.authUser);
      setTenant(seed.authTenant);
      setAvailableCompanies(seed.companies);
      setActiveCompanyId(validComp);
      setIsLoading(false);
      return;
    }

    const companyId = getStoredCompanyId();

    async function init() {
      try {
        await fetchUser();
        const storedUser = getItem(STORAGE_KEYS.USER);
        if (storedUser) {
          await Promise.all([fetchCompanies(), fetchTenant()]);
        }
      } catch {
        // No active session or network error — user will need to log in
      }
      if (companyId) {
        setActiveCompanyId(companyId);
      }
      setIsLoading(false);
    }

    void init();
  }, [fetchUser, fetchCompanies, fetchTenant]);

  // ------------------------------------------------------------------
  const login = useCallback(
    async (credentials: LoginCredentials): Promise<void> => {
      const { email, password } = credentials;
      // Tenant is resolved automatically from email - no x-tenant-id needed
      const response = await apiPost<BackendLoginResponse>(
        '/auth/login',
        { email, password },
      );

      // Token is stored in HttpOnly cookie by the server — also keep in
      // localStorage as a fallback for the Bearer Authorization header.
      setStoredToken(response.accessToken);
      setItem(STORAGE_KEYS.TENANT_ID, String(response.user.tenantId));

      const fullName = response.user.name ?? '';
      const [fName = '', lName = ''] = fullName.split(' ');
      const mappedUser: AuthUser = {
        id: String(response.user.id),
        email: response.user.email,
        firstName: fName || response.user.name || 'User',
        lastName: lName,
        tenantId: String(response.user.tenantId),
        role: response.user.role?.name ?? 'User',
      };

      setItem(STORAGE_KEYS.USER, JSON.stringify(mappedUser));
      setUser(mappedUser);

      // Fetch companies and auto-select first
      try {
        const companies = await api
          .get<Company[]>('/companies')
          .then((r) => r.data);
        const list = Array.isArray(companies) ? companies : [];
        setAvailableCompanies(list);

        const stored = getStoredCompanyId();
        const defaultId =
          (stored && list.some((c) => c.id === stored) ? stored : null) ??
          list[0]?.id ??
          null;

        if (defaultId) {
          setItem(STORAGE_KEYS.COMPANY_ID, defaultId);
          setActiveCompanyId(defaultId);
        }
      } catch {
        /* non-fatal */
      }

      try {
        const tenantData = await api.get<Tenant>('/tenants/current').then((r) => r.data);
        setTenant(tenantData);
      } catch {
        setTenant(null);
      }
    },
    [],
  );

  const logout = useCallback(async () => {
    if (IS_DEMO_MODE) return;
    try {
      await apiPost('/auth/logout');
    } catch {
      // Cookie will be cleared server-side; proceed anyway
    }
    clearAuthStorage();
    setUser(null);
    setAvailableCompanies([]);
    setActiveCompanyId(null);
    if (typeof window !== 'undefined') {
      window.location.href = '/login';
    }
  }, []);

  const setActiveCompany = useCallback((companyId: string) => {
    if (companyId) {
      setItem(STORAGE_KEYS.COMPANY_ID, companyId);
      setActiveCompanyId(companyId);
    } else {
      removeItem(STORAGE_KEYS.COMPANY_ID);
      setActiveCompanyId(null);
    }
  }, []);

  const refreshUser = useCallback(async () => {
    await Promise.all([
      fetchUser(),
      fetchTenant(),
      fetchCompanies(),
    ]).catch(() => {
      /* handle silently */
    });
  }, [fetchUser, fetchTenant, fetchCompanies]);

  // ------------------------------------------------------------------
  const value: AuthContextValue = {
    user,
    tenant,
    activeCompanyId,
    availableCompanies,
    isAuthenticated: user !== null,
    isLoading,
    login,
    logout,
    setActiveCompany,
    refreshUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// ---------------------------------------------------------------------------
// Hook
// ---------------------------------------------------------------------------
export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an <AuthProvider>');
  }
  return ctx;
}

// Re-export tenantId helper for convenience
export function getActiveTenantId(): string | null {
  return getStoredTenantId();
}
