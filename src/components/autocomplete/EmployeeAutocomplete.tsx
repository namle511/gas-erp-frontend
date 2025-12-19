'use client';

import { useState, useEffect, useRef } from 'react';
import { usersApi } from '@/lib/api';

export interface Employee {
    id: number;
    firstName?: string;
    username?: string;
    phone?: string;
    roleName?: string;
}

interface EmployeeAutocompleteProps {
    value: Employee | null;
    onChange: (employee: Employee | null) => void;
    placeholder?: string;
    required?: boolean;
    disabled?: boolean;
}

export function EmployeeAutocomplete({
    value,
    onChange,
    placeholder = 'Tìm kiếm nhân viên...',
    required = false,
    disabled = false,
}: EmployeeAutocompleteProps) {
    const [search, setSearch] = useState('');
    const [employees, setEmployees] = useState<Employee[]>([]);
    const [showDropdown, setShowDropdown] = useState(false);
    const [loading, setLoading] = useState(false);
    const isSelectingRef = useRef(false);
    const containerRef = useRef<HTMLDivElement>(null);

    // Format display name
    const formatDisplayName = (employee: Employee): string => {
        const name = employee.firstName || employee.username || '';
        return employee.roleName ? `${name} (${employee.roleName})` : name;
    };

    // Set initial search value from value prop
    useEffect(() => {
        if (value) {
            setSearch(formatDisplayName(value));
        } else {
            setSearch('');
        }
    }, [value]);

    // Search employees with debounce
    useEffect(() => {
        if (isSelectingRef.current) return;

        const timer = setTimeout(async () => {
            if (search.length >= 2 && !value) {
                setLoading(true);
                try {
                    // Uses users API which already filters out role_id 4, 5
                    const res = await usersApi.getAll({ search, limit: '20' });
                    if (!isSelectingRef.current) {
                        setEmployees(res.data.data || []);
                        setShowDropdown(true);
                    }
                } catch (error) {
                    console.error('Search failed:', error);
                } finally {
                    setLoading(false);
                }
            } else {
                setEmployees([]);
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

    const handleSelect = (employee: Employee) => {
        isSelectingRef.current = true;
        setSearch(formatDisplayName(employee));
        setEmployees([]);
        setShowDropdown(false);
        onChange(employee);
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
                onFocus={() => !value && employees.length > 0 && setShowDropdown(true)}
                placeholder={placeholder}
                disabled={disabled}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
            />

            {loading && (
                <div className="absolute right-3 top-2.5">
                    <div className="w-5 h-5 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
                </div>
            )}

            {showDropdown && employees.length > 0 && (
                <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-md shadow-lg max-h-60 overflow-auto">
                    {employees.map((e) => (
                        <div
                            key={e.id}
                            className="px-4 py-2 hover:bg-gray-100 cursor-pointer"
                            onClick={() => handleSelect(e)}
                        >
                            <p className="font-medium" style={{ color: '#111827' }}>
                                {e.firstName || e.username}
                                {e.roleName && <span className="text-gray-500 ml-2">({e.roleName})</span>}
                            </p>
                            {e.phone && (
                                <p className="text-sm" style={{ color: '#374151' }}>
                                    📞 {e.phone}
                                </p>
                            )}
                        </div>
                    ))}
                </div>
            )}

            {/* Show selected employee info */}
            {value && value.phone && (
                <p className="text-xs mt-1" style={{ color: '#059669' }}>
                    📞 {value.phone}
                </p>
            )}
        </div>
    );
}
