'use client';

import { useState, useEffect, useRef } from 'react';
import { materialsApi } from '@/lib/api';
import { formatCurrency } from '@/lib/utils';

export interface Material {
    id: number;
    materialsNo?: string;
    name: string;
    parentId?: number;
    typeId?: number;
    price: number;
}

interface MaterialAutocompleteProps {
    value: Material | null;
    onChange: (material: Material | null) => void;
    placeholder?: string;
    disabled?: boolean;
}

export function MaterialAutocomplete({
    value,
    onChange,
    placeholder = 'Tìm vật tư...',
    disabled = false,
}: MaterialAutocompleteProps) {
    const [search, setSearch] = useState('');
    const [materials, setMaterials] = useState<Material[]>([]);
    const [showDropdown, setShowDropdown] = useState(false);
    const [loading, setLoading] = useState(false);
    const isSelectingRef = useRef(false);
    const containerRef = useRef<HTMLDivElement>(null);

    // Set initial search value from value prop
    useEffect(() => {
        if (value) {
            setSearch(value.name);
        } else {
            setSearch('');
        }
    }, [value]);

    // Search materials with debounce
    useEffect(() => {
        if (isSelectingRef.current) return;

        const timer = setTimeout(async () => {
            if (search.length >= 2 && !value) {
                setLoading(true);
                try {
                    const res = await materialsApi.getAll({ search, limit: '20', status: '1' });
                    if (!isSelectingRef.current) {
                        setMaterials(res.data.data || []);
                        setShowDropdown(true);
                    }
                } catch (error) {
                    console.error('Search failed:', error);
                } finally {
                    setLoading(false);
                }
            } else {
                setMaterials([]);
            }
        }, 300);

        return () => clearTimeout(timer);
    }, [search, value]);

    // Click outside to close
    useEffect(() => {
        const handleClickOutside = (e: MouseEvent) => {
            if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
                setShowDropdown(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleSelect = (material: Material) => {
        isSelectingRef.current = true;
        setSearch(material.name);
        setMaterials([]);
        setShowDropdown(false);
        onChange(material);
        setTimeout(() => { isSelectingRef.current = false; }, 300);
    };

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const val = e.target.value;
        setSearch(val);
        if (value) {
            onChange(null);
        }
    };

    return (
        <div className="relative" ref={containerRef}>
            <input
                type="text"
                value={search}
                onChange={handleInputChange}
                onFocus={() => !value && materials.length > 0 && setShowDropdown(true)}
                placeholder={placeholder}
                disabled={disabled}
                className="w-full px-2 py-1 border border-gray-300 rounded text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
            />

            {loading && (
                <div className="absolute right-2 top-1.5">
                    <div className="w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
                </div>
            )}

            {showDropdown && materials.length > 0 && (
                <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-md shadow-lg max-h-40 overflow-auto">
                    {materials.map((m) => (
                        <div
                            key={m.id}
                            className="px-3 py-2 hover:bg-gray-100 cursor-pointer text-gray-900"
                            onClick={() => handleSelect(m)}
                        >
                            <span className="font-medium">{m.name}</span>
                            <span className="text-gray-500 ml-2">- {formatCurrency(m.price)}</span>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
