'use client';

import { useAuth } from '@/contexts/AuthContext';
import { usersApi, customersApi, materialsApi } from '@/lib/api';
import { Users, UserCheck, Package, TrendingUp } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useState, useCallback, useMemo } from 'react';
import {
    AreaChart,
    Area,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
} from 'recharts';

interface Stats {
    users: number;
    customers: number;
    materials: number;
}

// Generate mock revenue data from beginning of month to today
function generateMockRevenueData() {
    const data = [];
    const today = new Date();
    const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);

    for (let d = new Date(startOfMonth); d <= today; d.setDate(d.getDate() + 1)) {
        // Random revenue between 5M and 50M VND
        const revenue = Math.floor(Math.random() * 45000000) + 5000000;
        data.push({
            date: `${d.getDate()}/${d.getMonth() + 1}`,
            revenue: revenue,
            orders: Math.floor(Math.random() * 50) + 10,
        });
    }
    return data;
}

export default function DashboardPage() {
    const { user } = useAuth();
    const [stats, setStats] = useState<Stats>({
        users: 0,
        customers: 0,
        materials: 0,
    });
    const [loading, setLoading] = useState(true);

    // Generate mock data once
    const revenueData = useMemo(() => generateMockRevenueData(), []);
    const totalRevenue = useMemo(() =>
        revenueData.reduce((sum, item) => sum + item.revenue, 0),
        [revenueData]
    );

    const fetchStats = useCallback(async () => {
        try {
            const [usersRes, customersRes, materialsRes] = await Promise.all([
                usersApi.getAll({ limit: '1' }),
                customersApi.getAll({ limit: '1' }),
                materialsApi.getAll({ limit: '1' }),
            ]);

            setStats({
                users: usersRes.data?.meta?.total || usersRes.data?.total || 0,
                customers: customersRes.data?.meta?.total || customersRes.data?.total || 0,
                materials: materialsRes.data?.meta?.total || materialsRes.data?.total || 0,
            });
        } catch (error) {
            console.error('Failed to fetch stats:', error);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchStats();
    }, [fetchStats]);

    const statsConfig = [
        { title: 'Nhân sự', value: stats.users, icon: Users, color: 'from-blue-500 to-blue-600', href: '/users' },
        { title: 'Khách hàng', value: stats.customers, icon: UserCheck, color: 'from-green-500 to-green-600', href: '/customers' },
        { title: 'Vật tư', value: stats.materials, icon: Package, color: 'from-purple-500 to-purple-600', href: '/materials' },
        { title: 'Doanh thu tháng', value: totalRevenue, icon: TrendingUp, color: 'from-emerald-500 to-emerald-600', href: '/sells', isRevenue: true },
    ];

    const formatCurrency = (value: number) => {
        return value.toLocaleString('vi-VN');
    };

    return (
        <div>
            {/* Header */}
            <div className="mb-8">
                <h1 className="text-2xl font-bold text-gray-900">
                    Xin chào, {user?.fullName || user?.username || 'Bạn'}! 👋
                </h1>
                <p className="text-gray-700 mt-1">Chào mừng bạn quay trở lại hệ thống Gas ERP</p>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                {statsConfig.map((stat) => (
                    <Link
                        key={stat.title}
                        href={stat.href}
                        className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-shadow group"
                    >
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-700">{stat.title}</p>
                                <p className="text-2xl font-bold text-gray-900 mt-1">
                                    {loading ? '...' : (
                                        (stat as any).isRevenue
                                            ? formatCurrency(stat.value) + ' VNĐ'
                                            : stat.value.toLocaleString()
                                    )}
                                </p>
                            </div>
                            <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${stat.color} flex items-center justify-center group-hover:scale-110 transition-transform`}>
                                <stat.icon size={24} className="text-white" />
                            </div>
                        </div>
                    </Link>
                ))}
            </div>

            {/* Revenue Chart */}
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 mb-8">
                <div className="flex items-center justify-between mb-6">
                    <div>
                        <h2 className="text-lg font-semibold text-gray-900">Doanh thu tháng này</h2>
                        <p className="text-sm text-gray-600">Từ đầu tháng đến hiện tại (dữ liệu test)</p>
                    </div>
                    <div className="text-right">
                        <p className="text-2xl font-bold text-emerald-600">{formatCurrency(totalRevenue)} VNĐ</p>
                        <p className="text-sm text-gray-600">{revenueData.length} ngày</p>
                    </div>
                </div>
                <div className="h-72">
                    <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={revenueData}>
                            <defs>
                                <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                                    <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                                </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                            <XAxis
                                dataKey="date"
                                stroke="#9ca3af"
                                fontSize={12}
                                tickLine={false}
                            />
                            <YAxis
                                stroke="#9ca3af"
                                fontSize={12}
                                tickLine={false}
                                tickFormatter={(value) => formatCurrency(value)}
                            />
                            <Tooltip
                                formatter={(value) => [(value as number).toLocaleString() + ' VNĐ', 'Doanh thu']}
                                labelStyle={{ color: '#374151' }}
                                contentStyle={{
                                    backgroundColor: '#fff',
                                    border: '1px solid #e5e7eb',
                                    borderRadius: '8px',
                                    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                                }}
                            />
                            <Area
                                type="monotone"
                                dataKey="revenue"
                                stroke="#10b981"
                                strokeWidth={2}
                                fillOpacity={1}
                                fill="url(#colorRevenue)"
                            />
                        </AreaChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* Quick Actions */}
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Truy cập nhanh</h2>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <Link
                        href="/users"
                        className="p-4 rounded-xl border border-gray-200 hover:border-blue-500 hover:bg-blue-50 transition-colors text-center"
                    >
                        <Users className="w-6 h-6 mx-auto mb-2 text-blue-600" />
                        <p className="text-sm font-medium text-gray-900">Quản lý nhân sự</p>
                    </Link>
                    <Link
                        href="/customers"
                        className="p-4 rounded-xl border border-gray-200 hover:border-green-500 hover:bg-green-50 transition-colors text-center"
                    >
                        <UserCheck className="w-6 h-6 mx-auto mb-2 text-green-600" />
                        <p className="text-sm font-medium text-gray-900">Quản lý khách hàng</p>
                    </Link>
                    <Link
                        href="/materials"
                        className="p-4 rounded-xl border border-gray-200 hover:border-purple-500 hover:bg-purple-50 transition-colors text-center"
                    >
                        <Package className="w-6 h-6 mx-auto mb-2 text-purple-600" />
                        <p className="text-sm font-medium text-gray-900">Quản lý vật tư</p>
                    </Link>
                    <Link
                        href="/sells"
                        className="p-4 rounded-xl border border-gray-200 hover:border-emerald-500 hover:bg-emerald-50 transition-colors text-center"
                    >
                        <TrendingUp className="w-6 h-6 mx-auto mb-2 text-emerald-600" />
                        <p className="text-sm font-medium text-gray-900">Đơn hộ gia đình</p>
                    </Link>
                </div>
            </div>
        </div>
    );
}

