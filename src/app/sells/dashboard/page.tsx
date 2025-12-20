'use client';

import { useState, useEffect, useCallback } from 'react';
import { sellsApi } from '@/lib/api';
import { formatCurrency } from '@/lib/utils';
import { Button } from '@/components/ui/Button';
import Link from 'next/link';
import {
    PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts';
import { X, Filter, RefreshCw } from 'lucide-react';

interface ChartItem {
    id: number;
    name: string;
    orderCount: number;
    quantity: number;
    revenue: number;
    [key: string]: string | number; // Index signature for Recharts compatibility
}

interface DashboardData {
    byProvince: ChartItem[];
    byAgent: ChartItem[];
    byMaterial: ChartItem[];
    totals: {
        totalOrders: number;
        totalQuantity: number;
        totalRevenue: number;
    };
    filters: {
        dateFrom: string | null;
        dateTo: string | null;
        provinceId: number | null;
        agentId: number | null;
        materialId: number | null;
        status: number | null;
    };
}

interface ActiveFilter {
    type: 'province' | 'agent' | 'material';
    id: number;
    name: string;
}

// Colors for charts
const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8', '#82CA9D', '#FFC658', '#8DD1E1', '#A4DE6C', '#D0ED57'];

export default function SellsDashboardPage() {
    const [loading, setLoading] = useState(false);
    const [data, setData] = useState<DashboardData | null>(null);
    const [activeFilters, setActiveFilters] = useState<ActiveFilter[]>([]);

    // Date range
    const now = new Date();
    const firstDayOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const [dateFrom, setDateFrom] = useState(firstDayOfMonth.toISOString().split('T')[0]);
    const [dateTo, setDateTo] = useState(now.toISOString().split('T')[0]);

    const fetchDashboard = useCallback(async () => {
        setLoading(true);
        try {
            const params: Record<string, any> = {
                dateFrom,
                dateTo,
            };

            // Apply active filters
            activeFilters.forEach(f => {
                if (f.type === 'province') params.provinceId = f.id;
                if (f.type === 'agent') params.agentId = f.id;
                if (f.type === 'material') params.materialId = f.id;
            });

            const res = await sellsApi.getDashboard(params);
            setData(res.data);
        } catch (error) {
            console.error('Failed to fetch dashboard:', error);
        } finally {
            setLoading(false);
        }
    }, [dateFrom, dateTo, activeFilters]);

    useEffect(() => {
        fetchDashboard();
    }, [fetchDashboard]);

    const handleChartClick = (type: 'province' | 'agent' | 'material', item: ChartItem) => {
        // Check if already filtered
        const exists = activeFilters.find(f => f.type === type && f.id === item.id);
        if (exists) {
            // Remove filter
            setActiveFilters(prev => prev.filter(f => !(f.type === type && f.id === item.id)));
        } else {
            // Replace filter of same type or add new
            setActiveFilters(prev => [
                ...prev.filter(f => f.type !== type),
                { type, id: item.id, name: item.name }
            ]);
        }
    };

    const removeFilter = (type: string, id: number) => {
        setActiveFilters(prev => prev.filter(f => !(f.type === type && f.id === id)));
    };

    const clearAllFilters = () => {
        setActiveFilters([]);
    };

    const isFiltered = (type: string, id: number) => {
        return activeFilters.some(f => f.type === type && f.id === id);
    };

    // Check if any filter of a specific type is active
    const hasActiveFilter = (type: string) => {
        return activeFilters.some(f => f.type === type);
    };

    // Get opacity: if no filter active -> full opacity, if filter active -> highlight selected, fade others
    const getOpacity = (type: string, id: number) => {
        if (!hasActiveFilter(type)) return 1;
        return isFiltered(type, id) ? 1 : 0.3;
    };

    // Custom tooltip formatter - handles undefined values from Recharts
    const formatTooltip = (value: number | undefined, name: string | undefined) => {
        if (value === undefined) return '';
        if (name === 'revenue' || name === 'Doanh thu') return formatCurrency(value);
        return value.toLocaleString();
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-bold" style={{ color: '#111827' }}>Dashboard Bán Hàng</h1>
                    <p className="text-gray-600">Thống kê tương tác - Click vào biểu đồ để filter</p>
                </div>
                <div className="flex gap-2">
                    <Link href="/sells/report">
                        <Button variant="outline">📊 Báo cáo chi tiết</Button>
                    </Link>
                    <Link href="/sells">
                        <Button variant="outline">← Danh sách đơn</Button>
                    </Link>
                </div>
            </div>

            {/* Date Filter */}
            <div className="bg-white rounded-lg shadow p-4">
                <div className="flex gap-4 items-end flex-wrap">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Từ ngày</label>
                        <input
                            type="date"
                            value={dateFrom}
                            onChange={(e) => setDateFrom(e.target.value)}
                            className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Đến ngày</label>
                        <input
                            type="date"
                            value={dateTo}
                            onChange={(e) => setDateTo(e.target.value)}
                            className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                    </div>
                    <Button onClick={fetchDashboard} disabled={loading}>
                        <RefreshCw size={16} className={`mr-2 ${loading ? 'animate-spin' : ''}`} />
                        Cập nhật
                    </Button>
                </div>
            </div>

            {/* Active Filters */}
            {activeFilters.length > 0 && (
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 flex items-center gap-2 flex-wrap">
                    <Filter size={16} style={{ color: '#2563eb' }} />
                    <span className="text-sm font-medium" style={{ color: '#1d4ed8' }}>Đang lọc:</span>
                    {activeFilters.map(f => (
                        <span
                            key={`${f.type}-${f.id}`}
                            className="inline-flex items-center gap-1 px-2 py-1 bg-blue-600 rounded-full text-sm"
                            style={{ color: '#ffffff' }}
                        >
                            {f.type === 'province' && '📍'}
                            {f.type === 'agent' && '🏪'}
                            {f.type === 'material' && '📦'}
                            {f.name}
                            <button
                                onClick={() => removeFilter(f.type, f.id)}
                                className="hover:bg-blue-700 rounded-full p-0.5"
                                style={{ color: '#ffffff' }}
                            >
                                <X size={14} />
                            </button>
                        </span>
                    ))}
                    <button
                        onClick={clearAllFilters}
                        className="text-sm hover:underline ml-2"
                        style={{ color: '#dc2626' }}
                    >
                        Xóa tất cả
                    </button>
                </div>
            )}

            {/* Summary Cards */}
            {data && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="bg-gradient-to-r from-blue-500 to-blue-600 rounded-lg p-4 text-white">
                        <p className="text-sm opacity-90">Tổng số đơn</p>
                        <p className="text-3xl font-bold">{data.totals.totalOrders.toLocaleString()}</p>
                    </div>
                    <div className="bg-gradient-to-r from-green-500 to-green-600 rounded-lg p-4 text-white">
                        <p className="text-sm opacity-90">Tổng số lượng</p>
                        <p className="text-3xl font-bold">{data.totals.totalQuantity.toLocaleString()}</p>
                    </div>
                    <div className="bg-gradient-to-r from-orange-500 to-orange-600 rounded-lg p-4 text-white">
                        <p className="text-sm opacity-90">Tổng doanh thu</p>
                        <p className="text-3xl font-bold">{formatCurrency(data.totals.totalRevenue)}</p>
                    </div>
                </div>
            )}

            {/* Charts Row */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Province Pie Chart */}
                <div className="bg-white rounded-lg shadow p-4">
                    <h3 className="text-lg font-semibold mb-4" style={{ color: '#111827' }}>
                        🥧 Doanh thu theo Tỉnh/TP
                    </h3>
                    <p className="text-sm text-gray-500 mb-2">Click vào phần để filter</p>
                    {data && data.byProvince.length > 0 ? (
                        <ResponsiveContainer width="100%" height={350}>
                            <PieChart margin={{ top: 20, right: 80, bottom: 20, left: 80 }}>
                                <Pie
                                    data={data.byProvince.slice(0, 10)}
                                    dataKey="revenue"
                                    nameKey="name"
                                    cx="50%"
                                    cy="50%"
                                    outerRadius={80}
                                    label={({ name, percent }) => {
                                        const displayName = name || '';
                                        const shortName = displayName.length > 12 ? displayName.substring(0, 12) + '...' : displayName;
                                        return `${shortName} (${((percent ?? 0) * 100).toFixed(0)}%)`;
                                    }}
                                    labelLine={true}
                                    onClick={(entry: any) => {
                                        if (entry && entry.id !== undefined) {
                                            handleChartClick('province', entry as ChartItem);
                                        }
                                    }}
                                    style={{ cursor: 'pointer' }}
                                >
                                    {data.byProvince.slice(0, 10).map((entry, index) => (
                                        <Cell
                                            key={`cell-${index}`}
                                            fill={COLORS[index % COLORS.length]}
                                            opacity={getOpacity('province', entry.id)}
                                            stroke={isFiltered('province', entry.id) ? '#000' : 'none'}
                                            strokeWidth={isFiltered('province', entry.id) ? 2 : 0}
                                        />
                                    ))}
                                </Pie>
                                <Tooltip formatter={(value: number | undefined) => value !== undefined ? formatCurrency(value) : ''} />
                            </PieChart>
                        </ResponsiveContainer>
                    ) : (
                        <div className="h-[300px] flex items-center justify-center text-gray-400">
                            {loading ? 'Đang tải...' : 'Không có dữ liệu'}
                        </div>
                    )}
                </div>

                {/* Material Bar Chart */}
                <div className="bg-white rounded-lg shadow p-4">
                    <h3 className="text-lg font-semibold mb-4" style={{ color: '#111827' }}>
                        📊 Doanh số theo Vật tư (Top 10)
                    </h3>
                    <p className="text-sm text-gray-500 mb-2">Click vào cột để filter</p>
                    {data && data.byMaterial.filter(m => m.revenue > 0).length > 0 ? (
                        <ResponsiveContainer width="100%" height={300}>
                            <BarChart
                                data={data.byMaterial.filter(m => m.revenue > 0).slice(0, 10)}
                                layout="vertical"
                                margin={{ left: 100 }}
                            >
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis
                                    type="number"
                                    tickFormatter={(value) => {
                                        if (value >= 1000000000) return `${(value / 1000000000).toFixed(1)}B`;
                                        if (value >= 1000000) return `${(value / 1000000).toFixed(1)}M`;
                                        if (value >= 1000) return `${(value / 1000).toFixed(0)}K`;
                                        return value.toString();
                                    }}
                                />
                                <YAxis
                                    type="category"
                                    dataKey="name"
                                    width={100}
                                    tick={{ fontSize: 12 }}
                                />
                                <Tooltip formatter={(value: number | undefined) => value !== undefined ? formatCurrency(value) : ''} />
                                <Bar
                                    dataKey="revenue"
                                    fill="#8884d8"
                                    name="Doanh số"
                                    onClick={(entry: any) => {
                                        if (entry && entry.id !== undefined) {
                                            handleChartClick('material', entry as ChartItem);
                                        }
                                    }}
                                    style={{ cursor: 'pointer' }}
                                >
                                    {data.byMaterial.filter(m => m.revenue > 0).slice(0, 10).map((entry, index) => (
                                        <Cell
                                            key={`cell-material-${index}`}
                                            fill={isFiltered('material', entry.id) ? '#0088FE' : '#8884d8'}
                                            opacity={getOpacity('material', entry.id)}
                                            stroke={isFiltered('material', entry.id) ? '#000' : 'none'}
                                            strokeWidth={isFiltered('material', entry.id) ? 2 : 0}
                                        />
                                    ))}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    ) : (
                        <div className="h-[300px] flex items-center justify-center text-gray-400">
                            {loading ? 'Đang tải...' : 'Không có dữ liệu'}
                        </div>
                    )}
                </div>
            </div>

            {/* Agent Bar Chart */}
            <div className="bg-white rounded-lg shadow p-4">
                <h3 className="text-lg font-semibold mb-4" style={{ color: '#111827' }}>
                    🏪 Doanh thu theo Đại lý (Top 15)
                </h3>
                <p className="text-sm text-gray-500 mb-2">Click vào cột để filter</p>
                {data && data.byAgent.length > 0 ? (
                    <ResponsiveContainer width="100%" height={400}>
                        <BarChart
                            data={data.byAgent.slice(0, 15)}
                            margin={{ left: 20, right: 20, bottom: 80 }}
                        >
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis
                                dataKey="name"
                                angle={-45}
                                textAnchor="end"
                                height={80}
                                tick={{ fontSize: 11 }}
                                interval={0}
                            />
                            <YAxis
                                tickFormatter={(value) => {
                                    if (value >= 1000000000) return `${(value / 1000000000).toFixed(1)}B`;
                                    if (value >= 1000000) return `${(value / 1000000).toFixed(1)}M`;
                                    if (value >= 1000) return `${(value / 1000).toFixed(0)}K`;
                                    return value.toString();
                                }}
                            />
                            <Tooltip
                                formatter={(value: number | undefined) => value !== undefined ? formatCurrency(value) : ''}
                                labelStyle={{ color: '#111827' }}
                            />
                            <Legend />
                            <Bar
                                dataKey="revenue"
                                fill="#00C49F"
                                name="Doanh thu"
                                onClick={(entry: any) => {
                                    if (entry && entry.id !== undefined) {
                                        handleChartClick('agent', entry as ChartItem);
                                    }
                                }}
                                style={{ cursor: 'pointer' }}
                            >
                                {data.byAgent.slice(0, 15).map((entry, index) => (
                                    <Cell
                                        key={`cell-agent-${index}`}
                                        fill={isFiltered('agent', entry.id) ? '#0088FE' : '#00C49F'}
                                        opacity={getOpacity('agent', entry.id)}
                                        stroke={isFiltered('agent', entry.id) ? '#000' : 'none'}
                                        strokeWidth={isFiltered('agent', entry.id) ? 2 : 0}
                                    />
                                ))}
                            </Bar>
                        </BarChart>
                    </ResponsiveContainer>
                ) : (
                    <div className="h-[400px] flex items-center justify-center text-gray-400">
                        {loading ? 'Đang tải...' : 'Không có dữ liệu'}
                    </div>
                )}
            </div>
        </div>
    );
}
