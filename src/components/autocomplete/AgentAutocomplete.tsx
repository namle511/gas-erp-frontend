'use client';

import { useState, useEffect, useRef } from 'react';
import { agentsApi } from '@/lib/api';

export interface Agent {
    id: number;
    firstName?: string;
    nameAgent?: string;
    username?: string;
    codeBusiness?: string;
    codeAccount?: string;
    address?: string;
    phone?: string;
}

interface AgentAutocompleteProps {
    value: Agent | null;
    onChange: (agent: Agent | null) => void;
    placeholder?: string;
    required?: boolean;
    disabled?: boolean;
}

export function AgentAutocomplete({
    value,
    onChange,
    placeholder = 'Tìm kiếm đại lý...',
    required = false,
    disabled = false,
}: AgentAutocompleteProps) {
    const [search, setSearch] = useState('');
    const [agents, setAgents] = useState<Agent[]>([]);
    const [showDropdown, setShowDropdown] = useState(false);
    const [loading, setLoading] = useState(false);
    const isSelectingRef = useRef(false);
    const containerRef = useRef<HTMLDivElement>(null);

    // Format display name
    const formatDisplayName = (agent: Agent): string => {
        const name = agent.firstName || agent.nameAgent || '';
        return agent.username ? `${name} - ${agent.username}` : name;
    };

    // Set initial search value from value prop
    useEffect(() => {
        if (value) {
            setSearch(formatDisplayName(value));
        } else {
            setSearch('');
        }
    }, [value]);

    // Search agents with debounce
    useEffect(() => {
        if (isSelectingRef.current) return;

        const timer = setTimeout(async () => {
            if (search.length >= 2 && !value) {
                setLoading(true);
                try {
                    const res = await agentsApi.getAll({ search, limit: '20' });
                    if (!isSelectingRef.current) {
                        setAgents(res.data.data || []);
                        setShowDropdown(true);
                    }
                } catch (error) {
                    console.error('Search failed:', error);
                } finally {
                    setLoading(false);
                }
            } else {
                setAgents([]);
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

    const handleSelect = (agent: Agent) => {
        isSelectingRef.current = true;
        setSearch(formatDisplayName(agent));
        setAgents([]);
        setShowDropdown(false);
        onChange(agent);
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
                onFocus={() => !value && agents.length > 0 && setShowDropdown(true)}
                placeholder={placeholder}
                disabled={disabled}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
            />

            {loading && (
                <div className="absolute right-3 top-2.5">
                    <div className="w-5 h-5 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
                </div>
            )}

            {showDropdown && agents.length > 0 && (
                <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-md shadow-lg max-h-60 overflow-auto">
                    {agents.map((a) => (
                        <div
                            key={a.id}
                            className="px-4 py-2 hover:bg-gray-100 cursor-pointer"
                            onClick={() => handleSelect(a)}
                        >
                            <p className="font-medium" style={{ color: '#111827' }}>
                                {a.firstName || a.nameAgent || ''} {a.username ? `- ${a.username}` : ''}
                            </p>
                            <p className="text-sm" style={{ color: '#374151' }}>
                                {a.address || 'Chưa có địa chỉ'}
                            </p>
                        </div>
                    ))}
                </div>
            )}

            {/* Show selected agent info */}
            {value && value.address && (
                <p className="text-xs mt-1" style={{ color: '#059669' }}>
                    📍 {value.address}
                </p>
            )}
        </div>
    );
}
