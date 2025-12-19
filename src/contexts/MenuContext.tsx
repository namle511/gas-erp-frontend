'use client';

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { menusApi } from '@/lib/api';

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

interface MenuContextType {
    menus: MenuItem[];
    loading: boolean;
    refreshMenus: () => Promise<void>;
}

const MenuContext = createContext<MenuContextType | undefined>(undefined);

export function MenuProvider({ children }: { children: ReactNode }) {
    const [menus, setMenus] = useState<MenuItem[]>([]);
    const [loading, setLoading] = useState(true);

    const loadMenus = async () => {
        try {
            const { data } = await menusApi.getTree();
            setMenus(data || []);
        } catch (err) {
            console.error('Error loading menus:', err);
            setMenus([]);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadMenus();
    }, []);

    const refreshMenus = async () => {
        setLoading(true);
        await loadMenus();
    };

    return (
        <MenuContext.Provider value={{ menus, loading, refreshMenus }}>
            {children}
        </MenuContext.Provider>
    );
}

export function useMenu() {
    const context = useContext(MenuContext);
    if (context === undefined) {
        throw new Error('useMenu must be used within a MenuProvider');
    }
    return context;
}
