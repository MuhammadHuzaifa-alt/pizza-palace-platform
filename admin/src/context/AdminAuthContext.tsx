import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import {
  adminLogin,
  adminLogout,
  getAdminMe,
  refreshAdminToken,
  type AdminUser,
} from "../api/adminApi";

interface AdminAuthContextValue {
  admin: AdminUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (
    email: string,
    password: string
  ) => Promise<boolean>;
  logout: () => Promise<void>;
}

const AdminAuthContext =
  createContext<AdminAuthContextValue | undefined>(
    undefined
  );

const ACCESS_TOKEN_KEY =
  "pizza_palace_admin_access_token";

const REFRESH_TOKEN_KEY =
  "pizza_palace_admin_refresh_token";

function AdminAuthProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [admin, setAdmin] =
    useState<AdminUser | null>(null);

  const [isLoading, setIsLoading] =
    useState(true);

  const clearAuthentication = useCallback(() => {
    localStorage.removeItem(
      ACCESS_TOKEN_KEY
    );

    localStorage.removeItem(
      REFRESH_TOKEN_KEY
    );

    setAdmin(null);
  }, []);

  useEffect(() => {
    let mounted = true;

    async function restoreSession() {
      const accessToken =
        localStorage.getItem(
          ACCESS_TOKEN_KEY
        );

      const refreshToken =
        localStorage.getItem(
          REFRESH_TOKEN_KEY
        );

      if (!accessToken) {
        if (mounted) {
          setIsLoading(false);
        }

        return;
      }

      try {
        const response =
          await getAdminMe(accessToken);

        if (mounted) {
          setAdmin(response.admin);
        }
      } catch {
        if (!refreshToken) {
          clearAuthentication();

          if (mounted) {
            setIsLoading(false);
          }

          return;
        }

        try {
          const refreshed =
            await refreshAdminToken(
              refreshToken
            );

          localStorage.setItem(
            ACCESS_TOKEN_KEY,
            refreshed.access
          );

          const response =
            await getAdminMe(
              refreshed.access
            );

          if (mounted) {
            setAdmin(response.admin);
          }
        } catch {
          clearAuthentication();
        }
      } finally {
        if (mounted) {
          setIsLoading(false);
        }
      }
    }

    restoreSession();

    return () => {
      mounted = false;
    };
  }, [clearAuthentication]);

  const login = useCallback(
    async (
      email: string,
      password: string
    ): Promise<boolean> => {
      try {
        const response =
          await adminLogin(
            email.trim().toLowerCase(),
            password
          );

        localStorage.setItem(
          ACCESS_TOKEN_KEY,
          response.access
        );

        localStorage.setItem(
          REFRESH_TOKEN_KEY,
          response.refresh
        );

        setAdmin(response.admin);

        return true;
      } catch {
        clearAuthentication();

        return false;
      }
    },
    [clearAuthentication]
  );

  const logout = useCallback(
    async () => {
      const accessToken =
        localStorage.getItem(
          ACCESS_TOKEN_KEY
        );

      try {
        if (accessToken) {
          await adminLogout(
            accessToken
          );
        }
      } catch {
        // The backend logout request can fail
        // if the token has already expired.
      } finally {
        clearAuthentication();
      }
    },
    [clearAuthentication]
  );

  const value = useMemo(
    () => ({
      admin,
      isAuthenticated:
        Boolean(admin),
      isLoading,
      login,
      logout,
    }),
    [
      admin,
      isLoading,
      login,
      logout,
    ]
  );

  return (
    <AdminAuthContext.Provider
      value={value}
    >
      {children}
    </AdminAuthContext.Provider>
  );
}

export function useAdminAuth() {
  const context = useContext(
    AdminAuthContext
  );

  if (!context) {
    throw new Error(
      "useAdminAuth must be used inside AdminAuthProvider"
    );
  }

  return context;
}

export default AdminAuthProvider;