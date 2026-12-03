'use client';

import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { LoginResponse, Session } from '@/shared/interfaces/shared.interfaces';

const STORAGE_KEY = 'session';



const toSession = (d: any): Session => ({
    id: d.id ?? d.userId,
    username: d.username,
    name: d.name,
    email: d.email,
    roles: d.roles ?? d.role ?? [],
    token: d.token,
    orgId: d.orgId ?? null,
});

interface AuthContextType {
    session: Session | null;
    isAuthenticated: boolean;
    /** false hasta leer localStorage (evita falsos redirects al hacer F5). */
    isReady: boolean;
    login: (data: LoginResponse | Session) => void;
    logout: () => void;
    hasRole: (...allowed: string[]) => boolean;
}

export const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
    const router = useRouter();
    const [session, setSession] = useState<Session | null>(null);
    const [isReady, setIsReady] = useState(false);

    // Al montar (incluye F5) recupera la sesión guardada.
    useEffect(() => {
        try {
            const saved = localStorage.getItem(STORAGE_KEY);
            if (saved) {
                const normalized = toSession(JSON.parse(saved));
                setSession(normalized);
                // Reescribe en el formato nuevo para limpiar la sesión vieja.
                localStorage.setItem(STORAGE_KEY, JSON.stringify(normalized));
            }
        } catch {
            localStorage.removeItem(STORAGE_KEY);
        }
        setIsReady(true);
    }, []);

    const login = (data: LoginResponse | Session) => {
        const normalized = toSession(data);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(normalized));
        setSession(normalized);
        router.replace('/');
    };

    const logout = () => {
        localStorage.removeItem(STORAGE_KEY);
        setSession(null);
        router.replace('/login');
    };

    const hasRole = (...allowed: string[]) =>
        !!session?.roles?.some((r) => allowed.includes(r));

    return (
        <AuthContext.Provider
            value={{
                session,
                isAuthenticated: !!session,
                isReady,
                login,
                logout,
                hasRole,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}

/*
  // app/layout.tsx
  <body><AuthProvider>{children}</AuthProvider></body>

  // En un componente
  const { login, logout, session, isAuthenticated } = useAuth();
  const api = useApi({ getToken: () => session?.token });

  const data = await api.post<Session>('/auth/login', { username, password });
  login(data);                                   // guarda y redirige a "/"

  await api.get('/orders', { auth: true });      // usa el token

  // en AuthProvider (y se agrega al value del contexto)
const hasRole = (...allowed: string[]) =>
  !!session?.roles.some((r) => allowed.includes(r));
*/
