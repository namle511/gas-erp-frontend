'use client';

import { useState, useEffect, useCallback } from 'react';
import { sellsApi, agentsApi, customersApi } from '@/lib/api';
import { formatCurrency, formatDate } from '@/lib/utils';
import { Button } from '@/components/ui/Button';
import Link from 'next/link';

interface Sell {
    id: number;
    codeNo: string;
    customerId: number;
    customerName: string;
    customerPhone?: string;
    customerAddress?: string;
    agentId: number;
    agentName: string;
    employeeMaintainName: string;
    status: number;
    statusLabel: string;
    orderType: number;
    orderTypeLabel: string;
    source: number;
    sourceLabel: string;
    paymentType: number;
    paymentTypeLabel: string;
    total: number;
    grandTotal: number;
    createdDate: string;
    createdDateOnly: string;
    materialsSummary?: string;
    creatorName?: string;
}

interface Dropdown {
    value: number;
    label: string;
}

interface Dropdowns {
    statuses: Dropdown[];
    orderTypes: Dropdown[];
    sources: Dropdown[];
    paymentTypes: Dropdown[];
}

export default function SellsPage() {
    const [sells, setSells] = useState<Sell[]>([]);
    const [loading, setLoading] = useState(true);
    const [dropdowns, setDropdowns] = useState<Dropdowns | null>(null);
    const [agents, setAgents] = useState<any[]>([]);

    // Pagination
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [total, setTotal] = useState(0);
    const limit = 20;

    // Filters
    const [filters, setFilters] = useState({
        status: '',
        orderType: '',
        source: '',
        agentId: '',
        dateFrom: '',
        dateTo: '',
        codeNo: '',
    });

    const fetchDropdowns = useCallback(async () => {
        try {
            const [dropdownsRes, agentsRes] = await Promise.all([
                sellsApi.getDropdowns(),
                agentsApi.getAll({ limit: '1000' }),
            ]);
            setDropdowns(dropdownsRes.data);
            setAgents(agentsRes.data.data || []);
        } catch (error) {
            console.error('Failed to fetch dropdowns:', error);
        }
    }, []);

    const fetchSells = useCallback(async () => {
        setLoading(true);
        try {
            const params: Record<string, any> = {
                page: page.toString(),
                limit: limit.toString(),
                sortBy: 'id',
                sortOrder: 'DESC',
            };

            if (filters.status) params.status = filters.status;
            if (filters.orderType) params.orderType = filters.orderType;
            if (filters.source) params.source = filters.source;
            if (filters.agentId) params.agentId = filters.agentId;
            if (filters.dateFrom) params.dateFrom = filters.dateFrom;
            if (filters.dateTo) params.dateTo = filters.dateTo;
            if (filters.codeNo) params.codeNo = filters.codeNo;

            const response = await sellsApi.getAll(params);
            setSells(response.data.data || []);
            setTotal(response.data.meta?.total || 0);
            setTotalPages(response.data.meta?.totalPages || 1);
        } catch (error) {
            console.error('Failed to fetch sells:', error);
        } finally {
            setLoading(false);
        }
    }, [page, filters]);

    useEffect(() => {
        fetchDropdowns();
    }, [fetchDropdowns]);

    useEffect(() => {
        fetchSells();
    }, [fetchSells]);

    const handleFilterChange = (name: string, value: string) => {
        setFilters(prev => ({ ...prev, [name]: value }));
        setPage(1);
    };

    const handleSearch = () => {
        setPage(1);
        fetchSells();
    };

    const handleReset = () => {
        setFilters({
            status: '',
            orderType: '',
            source: '',
            agentId: '',
            dateFrom: '',
            dateTo: '',
            codeNo: '',
        });
        setPage(1);
    };

    const getStatusColor = (status: number) => {
        switch (status) {
            case 1: return 'bg-blue-100 text-blue-800'; // Mới
            case 2: return 'bg-green-100 text-green-800'; // Hoàn thành
            case 3: return 'bg-red-100 text-red-800'; // Hủy
            default: return 'bg-gray-100 text-gray-800';
        }
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Đơn Hộ</h1>
                    <p className="text-gray-600">Quản lý đơn hàng bán lẻ cho khách hàng lẻ</p>
                </div>
                <div className="flex gap-2">
                    <Link href="/sells/dashboard">
                        <Button variant="outline">📈 Dashboard</Button>
                    </Link>
                    <Link href="/sells/report">
                        <Button variant="outline">📊 Báo cáo</Button>
                    </Link>
                    <Link href="/sells/create">
                        <Button>+ Tạo đơn mới</Button>
                    </Link>
                </div>
            </div>

            {/* Filters */}
            <div className="bg-white rounded-lg shadow p-4">
                <div className="grid grid-cols-1 md:grid-cols-4 lg:grid-cols-7 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Mã đơn</label>
                        <input
                            type="text"
                            value={filters.codeNo}
                            onChange={(e) => handleFilterChange('codeNo', e.target.value)}
                            placeholder="Nhập mã đơn..."
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Trạng thái</label>
                        <select
                            value={filters.status}
                            onChange={(e) => handleFilterChange('status', e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        >
                            <option value="">Tất cả</option>
                            {dropdowns?.statuses.map(s => (
                                <option key={s.value} value={s.value}>{s.label}</option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Loại đơn</label>
                        <select
                            value={filters.orderType}
                            onChange={(e) => handleFilterChange('orderType', e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        >
                            <option value="">Tất cả</option>
                            {dropdowns?.orderTypes.map(t => (
                                <option key={t.value} value={t.value}>{t.label}</option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Nguồn</label>
                        <select
                            value={filters.source}
                            onChange={(e) => handleFilterChange('source', e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        >
                            <option value="">Tất cả</option>
                            {dropdowns?.sources.map(s => (
                                <option key={s.value} value={s.value}>{s.label}</option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Đại lý</label>
                        <select
                            value={filters.agentId}
                            onChange={(e) => handleFilterChange('agentId', e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        >
                            <option value="">Tất cả</option>
                            {agents.map((a: any) => (
                                <option key={a.id} value={a.id}>{a.nameAgent || a.username}</option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Từ ngày</label>
                        <input
                            type="date"
                            value={filters.dateFrom}
                            onChange={(e) => handleFilterChange('dateFrom', e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Đến ngày</label>
                        <input
                            type="date"
                            value={filters.dateTo}
                            onChange={(e) => handleFilterChange('dateTo', e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                    </div>
                </div>

                <div className="mt-4 flex gap-2">
                    <Button onClick={handleSearch}>Tìm kiếm</Button>
                    <Button variant="outline" onClick={handleReset}>Đặt lại</Button>
                </div>
            </div>

            {/* Stats */}
            <div className="bg-white rounded-lg shadow p-4">
                <p className="text-gray-600">
                    Tổng: <span className="font-semibold text-gray-900">{total.toLocaleString()}</span> đơn hàng
                </p>
            </div>

            {/* Table */}
            <div className="bg-white rounded-lg shadow overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Mã đơn
                                </th>
                                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Khách hàng
                                </th>
                                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Đại lý
                                </th>
                                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Thông tin đơn
                                </th>
                                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Thành tiền
                                </th>
                                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Vật tư
                                </th>
                                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Trạng thái
                                </th>
                                <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Thao tác
                                </th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {loading ? (
                                <tr>
                                    <td colSpan={8} className="px-4 py-8 text-center text-gray-500">
                                        Đang tải...
                                    </td>
                                </tr>
                            ) : sells.length === 0 ? (
                                <tr>
                                    <td colSpan={8} className="px-4 py-8 text-center text-gray-500">
                                        Không có dữ liệu
                                    </td>
                                </tr>
                            ) : (
                                sells.map((sell) => (
                                    <tr key={sell.id} className="hover:bg-gray-50">
                                        <td className="px-4 py-3 whitespace-nowrap">
                                            <Link
                                                href={`/sells/${sell.id}`}
                                                className="text-blue-600 hover:text-blue-800 font-medium"
                                            >
                                                {sell.codeNo}
                                            </Link>
                                            {sell.createdDateOnly && (
                                                <div className="text-xs text-gray-600 mt-1">
                                                    <span className="font-medium">Ngày bán:</span> {new Date(sell.createdDateOnly).toLocaleDateString('vi-VN')}
                                                </div>
                                            )}
                                        </td>
                                        <td className="px-4 py-3">
                                            <div className="text-sm font-medium text-gray-900">
                                                {sell.customerName || `KH #${sell.customerId}`}
                                            </div>
                                            {sell.customerPhone && (
                                                <div className="text-xs text-gray-500">📞 {sell.customerPhone}</div>
                                            )}
                                            {sell.customerAddress && (
                                                <div className="text-xs text-gray-500 truncate max-w-xs">📍 {sell.customerAddress}</div>
                                            )}
                                        </td>
                                        <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900">
                                            {sell.agentName || `ĐL #${sell.agentId}`}
                                        </td>
                                        <td className="px-4 py-3">
                                            <div className="text-xs text-gray-600"><span className="font-medium">Loại đơn:</span> {sell.orderTypeLabel}</div>
                                            <div className="text-xs text-gray-600"><span className="font-medium">Nguồn tạo:</span> {sell.sourceLabel}</div>
                                            <div className="text-xs text-gray-600"><span className="font-medium">Ngày tạo:</span> {formatDate(sell.createdDate || sell.createdDateOnly)}</div>
                                            <div className="text-xs text-gray-600"><span className="font-medium">Người tạo:</span> {sell.creatorName || '-'}</div>
                                        </td>
                                        <td className="px-4 py-3 whitespace-nowrap text-sm text-right font-medium text-gray-900">
                                            {formatCurrency(sell.grandTotal)}
                                        </td>
                                        <td className="px-4 py-3 text-sm text-gray-600">
                                            {sell.materialsSummary || '-'}
                                        </td>
                                        <td className="px-4 py-3 whitespace-nowrap">
                                            <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(sell.status)}`}>
                                                {sell.statusLabel}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3 whitespace-nowrap text-center">
                                            <Link href={`/sells/${sell.id}`}>
                                                <Button size="sm" variant="outline">Xem</Button>
                                            </Link>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                    <div className="bg-gray-50 px-4 py-3 border-t border-gray-200 flex items-center justify-between">
                        <div className="text-sm text-gray-700">
                            Trang {page} / {totalPages}
                        </div>
                        <div className="flex gap-2">
                            <Button
                                size="sm"
                                variant="outline"
                                onClick={() => setPage(p => Math.max(1, p - 1))}
                                disabled={page === 1}
                            >
                                Trước
                            </Button>
                            <Button
                                size="sm"
                                variant="outline"
                                onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                                disabled={page === totalPages}
                            >
                                Sau
                            </Button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
