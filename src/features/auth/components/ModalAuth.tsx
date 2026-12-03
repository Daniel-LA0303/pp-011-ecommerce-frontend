import { useAuth } from '@/features/contexts/auth/hook/useAuth';
import Spinner from '@/shared/components/Spinner';
import { useApi } from '@/shared/hooks/useRequest';
import { X } from 'lucide-react';
import { ApiError } from 'next/dist/server/api-utils';
import React, { useState } from 'react'

interface ModalAuthProps {
    setAuthMode: (mode: "signin" | "signup") => void;
    setAuthOpen: (open: boolean) => void;
    isSignIn: boolean;
}

const ModalAuth = ({ setAuthMode, setAuthOpen, isSignIn }: ModalAuthProps) => {

    const api = useApi();
    const { login } = useAuth();

    const [loading, setLoading] = useState(false);
    const [signUser, setSignUser] = useState('');
    const [signPassword, setSignPassword] = useState('');
    const [error, setError] = useState('');


    const signIn = async (e: any) => {
        e.preventDefault();

        try {
            setLoading(true)
            const data = await api.post<any>('/auth/sign-in', {
                email: signUser,
                password: signPassword,
            });
            console.log(data);

            login(data);
            setAuthOpen(false);
            window.location.href = "/";


        } catch (err: any) {
            setLoading(false);

            console.log(err.message);

            setError(err.message ? err.message : 'There was an problem, retry later.');
        } finally {
            setLoading(false);
        }
    };


    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ter/40 p-6" role="dialog" aria-modal="true">
            <div className="flex w-full max-w-md flex-col gap-6 rounded-2xl border border-border bg-primary p-8">
                <header className="flex items-center justify-between">
                    <h2 className="text-title-lg">{isSignIn ? "Welcome back" : "Create account"}</h2>
                    <button onClick={() => setAuthOpen(false)} aria-label="Close" className="flex h-9 w-9 items-center justify-center rounded-full text-muted transition-colors duration-200 hover:bg-hover hover:text-ter">
                        <X size={20} />
                    </button>
                </header>

                {/* Sign In / Sign Up toggle */}
                <div className="grid grid-cols-2 rounded-full bg-sub p-1">
                    <button
                        onClick={() => setAuthMode("signin")}
                        className={`rounded-full py-2 text-label-lg transition-colors duration-200 ${isSignIn ? "bg-primary text-ter" : "text-muted hover:text-ter"}`}
                    >
                        Sign In
                    </button>
                    <button
                        onClick={() => setAuthMode("signup")}
                        className={`rounded-full py-2 text-label-lg transition-colors duration-200 ${!isSignIn ? "bg-primary text-ter" : "text-muted hover:text-ter"}`}
                    >
                        Sign Up
                    </button>
                </div>

                {!loading ? (
                    <>
                        {
                            isSignIn ? (
                                <form
                                    className="flex flex-col gap-4"
                                    onSubmit={signIn}
                                >
                                    {error && <p className="text-red-400" role="alert">{error}</p>}
                                    <label className="flex flex-col gap-1.5">
                                        <span className="text-label-sm text-muted">Email</span>
                                        <input
                                            type="email"
                                            placeholder="you@studio.com"
                                            value={signUser}
                                            onChange={(e) => setSignUser(e.target.value)}
                                            className="w-full rounded-2xl border border-border bg-primary px-4 py-2.5 text-body-md placeholder:text-muted focus:border-ter focus:outline-none"
                                        />
                                    </label>
                                    <label className="flex flex-col gap-1.5">
                                        <span className="text-label-sm text-muted">Password</span>
                                        <input
                                            type="password"
                                            placeholder="••••••••"
                                            value={signPassword}
                                            onChange={(e) => setSignPassword(e.target.value)}
                                            className="w-full rounded-2xl border border-border bg-primary px-4 py-2.5 text-body-md placeholder:text-muted focus:border-ter focus:outline-none"
                                        />
                                    </label>
                                    <button
                                        type="submit"
                                        className="mt-2 w-full rounded-full bg-ter py-3 text-label-lg text-primary transition-colors duration-200 hover:bg-ter/90"
                                    >
                                        {isSignIn ? "Sign In" : "Sign Up"}
                                    </button>
                                </form>
                            ) : (
                                <form
                                    className="flex flex-col gap-4"
                                    onSubmit={(e) => {
                                        e.preventDefault();
                                        setAuthOpen(false);
                                    }}
                                >
                                    <label className="flex flex-col gap-1.5">
                                        <span className="text-label-sm text-muted">Email</span>
                                        <input type="email" placeholder="you@studio.com" className="w-full rounded-2xl border border-border bg-primary px-4 py-2.5 text-body-md placeholder:text-muted focus:border-ter focus:outline-none" />
                                    </label>
                                    <label className="flex flex-col gap-1.5">
                                        <span className="text-label-sm text-muted">Password</span>
                                        <input type="password" placeholder="••••••••" className="w-full rounded-2xl border border-border bg-primary px-4 py-2.5 text-body-md placeholder:text-muted focus:border-ter focus:outline-none" />
                                    </label>
                                    <label className="flex flex-col gap-1.5">
                                        <span className="text-label-sm text-muted">Password</span>
                                        <input type="password" placeholder="••••••••" className="w-full rounded-2xl border border-border bg-primary px-4 py-2.5 text-body-md placeholder:text-muted focus:border-ter focus:outline-none" />
                                    </label>
                                    <label className="flex flex-col gap-1.5">
                                        <span className="text-label-sm text-muted">Password</span>
                                        <input type="password" placeholder="••••••••" className="w-full rounded-2xl border border-border bg-primary px-4 py-2.5 text-body-md placeholder:text-muted focus:border-ter focus:outline-none" />
                                    </label>
                                    <button type="submit" className="mt-2 w-full rounded-full bg-ter py-3 text-label-lg text-primary transition-colors duration-200 hover:bg-ter/90">
                                        {isSignIn ? "Sign In" : "Sign Up"}
                                    </button>
                                </form>
                            )
                        }
                    </>
                ) : (
                    <Spinner />
                )}

                <p className="text-center text-body-md text-muted">
                    {isSignIn ? "New to Studio Shop?" : "Already have an account?"}
                    <button onClick={() => setAuthMode(isSignIn ? "signup" : "signin")} className="ml-1 text-ter underline underline-offset-4 transition-colors duration-200 hover:text-muted">
                        {isSignIn ? "Create an account" : "Sign In"}
                    </button>
                </p>
            </div>
        </div>
    )
}

export default ModalAuth