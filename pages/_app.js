import { useEffect } from 'react';
import { useRouter } from 'next/router';
import { QueryClient, QueryClientProvider } from 'react-query';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from '../contexts/AuthContext';
// import { AcademicYearProvider } from '../utils/academicYear'; // Commented - GSWM doesn't need academic year
import '../styles/globals.css';
import { SessionProvider } from 'next-auth/react';
import SessionSync from '../components/auth/SessionSync';

const queryClient = new QueryClient({
    defaultOptions: {
        queries: {
            refetchOnWindowFocus: false,
            retry: 1,
            staleTime: 5 * 60 * 1000, // 5 minutes
        },
    },
});

// Pages that don't need authentication
const PUBLIC_PAGES = ['/login', '/register', '/forgot-password', '/reset-password', '/'];

function MyApp({ Component, pageProps }) {
    const router = useRouter();
    const isPublicPage = PUBLIC_PAGES.includes(router.pathname);

    return (
        <SessionProvider>
            <QueryClientProvider client={queryClient}>
                <AuthProvider>
                    <SessionSync />
                    {isPublicPage ? (
                        <>
                            <Component {...pageProps} />
                            <Toaster
                                position="top-right"
                                toastOptions={{
                                    duration: 4000,
                                    style: {
                                        background: '#363636',
                                        color: '#fff',
                                    },
                                    success: {
                                        duration: 3000,
                                        iconTheme: {
                                            primary: '#4ade80',
                                            secondary: '#fff',
                                        },
                                    },
                                    error: {
                                        duration: 5000,
                                        iconTheme: {
                                            primary: '#ef4444',
                                            secondary: '#fff',
                                        },
                                    },
                                }}
                            />
                        </>
                    ) : (
                        <>
                            <SessionSync />
                            <Component {...pageProps} />
                            <Toaster
                                position="top-right"
                                toastOptions={{
                                    duration: 4000,
                                    style: {
                                        background: '#363636',
                                        color: '#fff',
                                    },
                                    success: {
                                        duration: 3000,
                                        iconTheme: {
                                            primary: '#4ade80',
                                            secondary: '#fff',
                                        },
                                    },
                                    error: {
                                        duration: 5000,
                                        iconTheme: {
                                            primary: '#ef4444',
                                            secondary: '#fff',
                                        },
                                    },
                                }}
                            />
                        </>
                    )}
                </AuthProvider>
            </QueryClientProvider>
        </SessionProvider>
    );
}

export default MyApp;