/* eslint-disable react-refresh/only-export-components */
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
  accessToken: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (
    email: string,
    password: string
  ) => Promise<boolean>;
  logout: () => Promise<void>;
}

const AdminAuthContext =
  createContext<
    AdminAuthContextValue | undefined
  >(undefined);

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

  const [accessToken, setAccessToken] =
    useState<string | null>(null);

  const [isLoading, setIsLoading] =
    useState(true);

  const clearAuthentication =
    useCallback(() => {
      localStorage.removeItem(
        ACCESS_TOKEN_KEY
      );

      localStorage.removeItem(
        REFRESH_TOKEN_KEY
      );

      setAdmin(null);
      setAccessToken(null);
    }, []);

  useEffect(() => {
    let mounted = true;

    async function restoreSession() {
      const storedAccessToken =
        localStorage.getItem(
          ACCESS_TOKEN_KEY
        );

      const storedRefreshToken =
        localStorage.getItem(
          REFRESH_TOKEN_KEY
        );

      if (!storedAccessToken) {
        if (mounted) {
          setIsLoading(false);
        }

        return;
      }

      if (mounted) {
        setAccessToken(
          storedAccessToken
        );
      }

      try {
        const response =
          await getAdminMe(
            storedAccessToken
          );

        if (mounted) {
          setAdmin(response.admin);
        }
      } catch {
        if (!storedRefreshToken) {
          clearAuthentication();

          if (mounted) {
            setIsLoading(false);
          }

          return;
        }

        try {
          const refreshed =
            await refreshAdminToken(
              storedRefreshToken
            );

          if (!mounted) {
            return;
          }

          localStorage.setItem(
            ACCESS_TOKEN_KEY,
            refreshed.access
          );

          setAccessToken(
            refreshed.access
          );

          const response =
            await getAdminMe(
              refreshed.access
            );

          if (mounted) {
            setAdmin(
              response.admin
            );
          }
        } catch {
          if (mounted) {
            clearAuthentication();
          }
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
            email
              .trim()
              .toLowerCase(),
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

        setAccessToken(
          response.access
        );

        setAdmin(
          response.admin
        );

        return true;
      } catch (error) {
        clearAuthentication();

        console.error(
          "Admin login error:",
          error
        );

        return false;
      }
    },
    [clearAuthentication]
  );

  const logout = useCallback(
    async () => {
      /*
       * Use the access token already held
       * in React state instead of reading it
       * from localStorage again.
       */
      const currentAccessToken =
        accessToken;

      try {
        if (currentAccessToken) {
          await adminLogout(
            currentAccessToken
          );
        }
      } catch {
        /*
         * Logout should still complete
         * locally if the token has already
         * expired or the backend is unavailable.
         */
      } finally {
        clearAuthentication();
      }
    },
    [
      accessToken,
      clearAuthentication,
    ]
  );

  const value = useMemo(
    () => ({
      admin,
      accessToken,
      isAuthenticated:
        Boolean(admin),
      isLoading,
      login,
      logout,
    }),
    [
      admin,
      accessToken,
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