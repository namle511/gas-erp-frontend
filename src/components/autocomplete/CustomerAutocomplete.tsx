'use client';

import { useState, useEffect, useRef } from 'react';
import { customersApi } from '@/lib/api';

export interface Customer {
    id: number;
    firstName?: string;
    lastName?: string;
    phone?: string;
    address?: string;
}

interface CustomerAutocompleteProps {
    value: Customer | null;
    onChange: (customer: Customer | null) => void;
    placeholder?: string;
    required?: boolean;
    disabled?: boolean;
}

export function CustomerAutocomplete({
    value,
    onChange,
    placeholder = 'Tìm kiếm khách hàng...',
    required = false,
    disabled = false,
}: CustomerAutocompleteProps) {
    const [search, setSearch] = useState('');
    const [customers, setCustomers] = useState<Customer[]>([]);
    const [showDropdown, setShowDropdown] = useState(false);
    const [loading, setLoading] = useState(false);
    const isSelectingRef = useRef(false);
    const containerRef = useRef<HTMLDivElement>(null);

    // Format display name
    const formatDisplayName = (customer: Customer): string => {
        return `${customer.lastName || ''} ${customer.firstName || ''}`.trim();
    };

    // Set initial search value from value prop
    useEffect(() => {
        if (value) {
            setSearch(formatDisplayName(value));
        } else {
            setSearch('');
        }
    }, [value]);

    // Search customers with debounce
    useEffect(() => {
        if (isSelectingRef.current) return;

        const timer = setTimeout(async () => {
            if (search.length >= 2 && !value) {
                setLoading(true);
                try {
                    const res = await customersApi.searchHgd(search);
                    if (!isSelectingRef.current) {
                        setCustomers(res.data || []);
                        setShowDropdown(true);
                    }
                } catch (error) {
                    console.error('Search failed:', error);
                } finally {
                    setLoading(false);
                }
            } else {
                setCustomers([]);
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

    const handleSelect = (customer: Customer) => {
        isSelectingRef.current = true;
        setSearch(formatDisplayName(customer));
        setCustomers([]);
        setShowDropdown(false);
        onChange(customer);
        setTimeout(() => { isSelectingRef.current = false; }, 300);
    };

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const val = e.target.value;
        setSearch(val);
        if (value) {
            onChange(null); // Clear selection when user types
        }
    };

    return (
        <div className="relative" ref={containerRef}>
            <input
                type="text"
                value={search}
                onChange={handleInputChange}
                onFocus={() => !value && customers.length > 0 && setShowDropdown(true)}
                placeholder={placeholder}
                disabled={disabled}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
            />

            {loading && (
                <div className="absolute right-3 top-2.5">
                    <div className="w-5 h-5 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
                </div>
            )}

            {showDropdown && customers.length > 0 && (
                <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-md shadow-lg max-h-60 overflow-auto">
                    {customers.map((c) => (
                        <div
                            key={c.id}
                            className="px-4 py-2 hover:bg-gray-100 cursor-pointer"
                            onClick={() => handleSelect(c)}
                        >
                            <p className="font-medium" style={{ color: '#111827' }}>
                                {c.lastName} {c.firstName}
                            </p>
                            <p className="text-sm" style={{ color: '#374151' }}>
                                📞 {c.phone || 'Chưa có SĐT'}
                            </p>
                            <p className="text-xs truncate" style={{ color: '#6b7280' }}>
                                📍 {c.address || 'Chưa có địa chỉ'}
                            </p>
                        </div>
                    ))}
                </div>
            )}

            {/* Show selected customer info */}
            {value && (
                <div className="text-xs mt-1" style={{ color: '#059669' }}>
                    {value.phone && <p>📞 {value.phone}</p>}
                    {value.address && <p className="truncate">📍 {value.address}</p>}
                </div>
            )}
        </div>
    );
}
