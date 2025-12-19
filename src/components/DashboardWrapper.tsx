'use client';

import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { MenuProvider } from '@/contexts/MenuContext';
import { Sidebar } from '@/components/Sidebar';
import { Menu, ChevronLeft, ChevronRight } from 'lucide-react';

export function DashboardWrapper({ children }: { children: React.ReactNode }) {
    const { isAuthenticated, loading } = useAuth();
    const router = useRouter();
    const pathname = usePathname();
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

    // Load collapsed state from localStorage
    useEffect(() => {
        const saved = localStorage.getItem('sidebarCollapsed');
        if (saved === 'true') {
            setSidebarCollapsed(true);
        }
    }, []);

    // Save collapsed state to localStorage
    const toggleSidebarCollapsed = () => {
        const newState = !sidebarCollapsed;
        setSidebarCollapsed(newState);
        localStorage.setItem('sidebarCollapsed', String(newState));
    };

    useEffect(() => {
        if (!loading && !isAuthenticated && pathname !== '/login') {
            router.push('/login');
        }
    }, [isAuthenticated, loading, router, pathname]);

    // Close sidebar on route change
    useEffect(() => {
        setSidebarOpen(false);
    }, [pathname]);

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <div className="text-center">
                    <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
                    <p className="text-gray-500">Đang tải...</p>
                </div>
            </div>
        );
    }

    // Không hiển thị sidebar cho trang login
    if (pathname === '/login') {
        return <>{children}</>;
    }

    if (!isAuthenticated) {
        return null;
    }

    return (
        <MenuProvider>
            <div className="min-h-screen bg-gray-50">
                {/* Mobile header */}
                <div className="lg:hidden fixed top-0 left-0 right-0 z-30 bg-white border-b border-gray-200 px-4 py-3 flex items-center justify-between">
                    <button
                        onClick={() => setSidebarOpen(true)}
                        className="p-2 hover:bg-gray-100 rounded-lg"
                    >
                        <Menu size={24} className="text-gray-700" />
                    </button>
                    <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center">
                            <span className="font-bold text-white text-sm">G</span>
                        </div>
                        <span className="font-semibold text-gray-900">Gas ERP</span>
                    </div>
                    <div className="w-10" /> {/* Spacer for centering */}
                </div>

                <Sidebar
                    isOpen={sidebarOpen}
                    onClose={() => setSidebarOpen(false)}
                    collapsed={sidebarCollapsed}
                    onToggle={toggleSidebarCollapsed}
                />

                {/* Desktop expand button - only show when sidebar is collapsed */}
                {sidebarCollapsed && (
                    <button
                        onClick={toggleSidebarCollapsed}
                        className="hidden lg:flex fixed top-4 left-4 z-40 bg-gray-900 text-white rounded-lg p-2 shadow-lg hover:bg-gray-800 transition-all duration-300"
                        title="Mở rộng menu"
                    >
                        <ChevronRight size={20} />
                    </button>
                )}

                {/* Main content - responsive padding */}
                <main className={`p-4 lg:p-6 pt-20 lg:pt-6 transition-all duration-300 ${sidebarCollapsed ? 'lg:ml-0' : 'lg:ml-64'
                    }`}>
                    {children}
                </main>
            </div>
        </MenuProvider>
    );
}
