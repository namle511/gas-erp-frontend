'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import {
    LayoutDashboard,
    Users,
    UserCheck,
    Store,
    Package,
    MapPin,
    LogOut,
    ChevronDown,
    ChevronLeft,
    Settings,
    FileText,
    ShoppingCart,
    CreditCard,
    BarChart,
    Calendar,
    Mail,
    Bell,
    Menu as MenuIcon,
    X,
    LucideIcon,
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useMenu } from '@/contexts/MenuContext';
import { useState, useEffect } from 'react';

// Map icon names from database to Lucide components
const iconMap: Record<string, LucideIcon> = {
    LayoutDashboard,
    Users,
    UserCheck,
    Store,
    Package,
    MapPin,
    Settings,
    FileText,
    ShoppingCart,
    CreditCard,
    BarChart,
    Calendar,
    Mail,
    Bell,
};

interface MenuItem {
    id: number;
    menuName: string;
    menuLink: string;
    icon: string;
    displayOrder: number;
    showInMenu: number;
    parentId: number;
    children?: MenuItem[];
}

interface SidebarProps {
    isOpen?: boolean;
    onClose?: () => void;
    collapsed?: boolean;
    onToggle?: () => void;
}

export function Sidebar({ isOpen = true, onClose, collapsed = false, onToggle }: SidebarProps) {
    const pathname = usePathname();
    const { user, logout } = useAuth();
    const { menus, loading } = useMenu();
    const [expandedMenus, setExpandedMenus] = useState<string[]>([]);

    // Auto-expand menus that have active children
    useEffect(() => {
        if (menus.length > 0) {
            const menusToExpand: string[] = [];
            menus.forEach((menu) => {
                if (menu.children && menu.children.length > 0) {
                    const hasActiveChild = menu.children.some(
                        (child) => pathname === child.menuLink
                    );
                    if (hasActiveChild) {
                        menusToExpand.push(menu.menuName);
                    }
                }
            });
            if (menusToExpand.length > 0) {
                setExpandedMenus((prev) => [...new Set([...prev, ...menusToExpand])]);
            }
        }
    }, [menus, pathname]);

    // Close sidebar on route change (mobile)
    useEffect(() => {
        if (onClose) {
            onClose();
        }
    }, [pathname]);

    const toggleMenu = (title: string) => {
        setExpandedMenus((prev) =>
            prev.includes(title) ? prev.filter((t) => t !== title) : [...prev, title]
        );
    };

    const isActive = (href: string) => {
        return pathname === href;
    };

    const getIcon = (iconName: string): LucideIcon => {
        return iconMap[iconName] || MenuIcon;
    };

    const renderMenuItem = (item: MenuItem) => {
        const hasChildren = item.children && item.children.length > 0;
        const IconComponent = getIcon(item.icon);

        if (hasChildren) {
            return (
                <div key={item.id}>
                    <button
                        onClick={() => toggleMenu(item.menuName)}
                        className={cn(
                            'sidebar-menu-button',
                            expandedMenus.includes(item.menuName) && 'expanded'
                        )}
                    >
                        <div className="flex items-center gap-3">
                            <IconComponent size={20} className="menu-icon" />
                            <span>{item.menuName}</span>
                        </div>
                        <ChevronDown
                            size={16}
                            className={cn(
                                'transition-transform',
                                expandedMenus.includes(item.menuName) && 'rotate-180'
                            )}
                        />
                    </button>
                    {expandedMenus.includes(item.menuName) && (
                        <div className="ml-9 mt-1 space-y-1">
                            {item.children!.map((child) => (
                                <Link
                                    key={child.id}
                                    href={child.menuLink}
                                    className={cn(
                                        'sidebar-submenu-item',
                                        isActive(child.menuLink) && 'active'
                                    )}
                                >
                                    {child.menuName}
                                </Link>
                            ))}
                        </div>
                    )}
                </div>
            );
        }

        return (
            <Link
                key={item.id}
                href={item.menuLink}
                className={cn(
                    'sidebar-menu-item',
                    isActive(item.menuLink) && 'active'
                )}
            >
                <IconComponent size={20} className="menu-icon" />
                <span>{item.menuName}</span>
            </Link>
        );
    };

    return (
        <>
            {/* Mobile overlay */}
            {isOpen && (
                <div
                    className="fixed inset-0 bg-black/50 z-40 lg:hidden"
                    onClick={onClose}
                />
            )}

            {/* Sidebar */}
            <div className={cn(
                "w-64 bg-gray-900 text-white flex flex-col h-screen fixed left-0 top-0 z-50 transition-transform duration-300",
                collapsed ? "lg:-translate-x-full" : "lg:translate-x-0",
                isOpen ? "translate-x-0" : "-translate-x-full"
            )}>
                {/* Logo */}
                <div className="p-4 border-b border-gray-800 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center">
                            <span className="font-bold text-lg">G</span>
                        </div>
                        <div>
                            <h1 className="font-bold text-lg">Gas ERP</h1>
                            <p className="sidebar-header-subtitle">Quản lý doanh nghiệp</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-1">
                        {/* Collapse button - desktop only */}
                        {onToggle && (
                            <button
                                onClick={onToggle}
                                className="hidden lg:block p-2 hover:bg-gray-800 rounded-lg"
                                title="Thu gọn menu"
                            >
                                <ChevronLeft size={20} className="sidebar-header-icon" />
                            </button>
                        )}
                        {/* Close button - mobile only */}
                        <button
                            onClick={onClose}
                            className="lg:hidden p-2 hover:bg-gray-800 rounded-lg"
                        >
                            <X size={20} />
                        </button>
                    </div>
                </div>

                {/* Navigation */}
                <nav className="flex-1 p-4 space-y-1 overflow-y-auto dark-scrollbar" style={{
                    scrollbarWidth: 'thin',
                    scrollbarColor: '#4b5563 #1f2937'
                }}>
                    {loading ? (
                        <div className="text-gray-500 text-sm text-center py-4">Đang tải menu...</div>
                    ) : menus.length === 0 ? (
                        <div className="text-gray-500 text-sm text-center py-4">Không có menu</div>
                    ) : (
                        menus.map((item) => renderMenuItem(item))
                    )}
                </nav>

                {/* User Info */}
                <div className="p-4 border-t border-gray-800">
                    <div className="flex items-center gap-3 mb-3">
                        <div className="w-10 h-10 rounded-full bg-gray-700 flex items-center justify-center">
                            <span className="font-medium" style={{ color: '#fff' }}>
                                {user?.firstName?.charAt(0) || 'U'}
                            </span>
                        </div>
                        <div className="flex-1 min-w-0">
                            <p className="sidebar-user-name truncate">{user?.fullName || user?.username}</p>
                            <p className="sidebar-user-email truncate">{user?.email}</p>
                        </div>
                    </div>
                    <button
                        onClick={logout}
                        className="sidebar-logout w-full"
                    >
                        <LogOut size={18} />
                        <span>Đăng xuất</span>
                    </button>
                </div>
            </div>
        </>
    );
}
