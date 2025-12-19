'use client';

import { useState, useEffect, useCallback } from 'react';
import { sellsApi } from '@/lib/api';
import { formatCurrency } from '@/lib/utils';
import { Button } from '@/components/ui/Button';
import Link from 'next/link';

interface ReportRow {
    groupId: number;
    groupName: string;
    totalOrders: number;
    totalQty: number;
    totalRevenue: number;
}

interface ReportData {
    data: ReportRow[];
    summary: {
        totalOrders: number;
        totalQty: number;
        totalRevenue: number;
    };
    meta: {
        groupBy: string;
        dateFrom: string | null;
        dateTo: string | null;
        status: number | null;
    };
}

const GROUP_BY_OPTIONS = [
    { value: 'agent', label: 'Đại lý' },
    { value: 'material', label: 'Vật tư' },
    { value: 'creator', label: 'Người tạo đơn' },
    { value: 'province', label: 'Tỉnh/TP' },
];

const STATUS_OPTIONS = [
    { value: '', label: 'Tất cả' },
    { value: '1', label: 'Mới' },
    { value: '2', label: 'Hoàn thành' },
    { value: '3', label: 'Hủy' },
];

export default function SellsReportPage() {
    const [loading, setLoading] = useState(false);
    const [report, setReport] = useState<ReportData | null>(null);
    const [filters, setFilters] = useState({
        groupBy: 'agent',
        dateFrom: '',
        dateTo: '',
        status: '',
    });

    const fetchReport = useCallback(async () => {
        setLoading(true);
        try {
            const params: Record<string, any> = {
                groupBy: filters.groupBy,
            };
            if (filters.dateFrom) params.dateFrom = filters.dateFrom;
            if (filters.dateTo) params.dateTo = filters.dateTo;
            if (filters.status) params.status = filters.status;

            const res = await sellsApi.getReport(params);
            setReport(res.data);
        } catch (error) {
            console.error('Failed to fetch report:', error);
        } finally {
            setLoading(false);
        }
    }, [filters]);

    useEffect(() => {
        fetchReport();
    }, [fetchReport]);

    const handleFilterChange = (key: string, value: string) => {
        setFilters(prev => ({ ...prev, [key]: value }));
    };

    const handleExport = () => {
        if (!report || report.data.length === 0) return;

        const groupLabel = GROUP_BY_OPTIONS.find(o => o.value === filters.groupBy)?.label || filters.groupBy;

        // Build CSV content
        const headers = [groupLabel, 'Số đơn', 'Số lượng', 'Doanh thu'];
        const rows = report.data.map(row => [
            row.groupName,
            row.totalOrders.toString(),
            row.totalQty.toString(),
            row.totalRevenue.toString(),
        ]);

        // Add summary row
        rows.push([
            'TỔNG CỘNG',
            report.summary.totalOrders.toString(),
            report.summary.totalQty.toString(),
            report.summary.totalRevenue.toString(),
        ]);

        const csvContent = [
            headers.join(','),
            ...rows.map(row => row.map(cell => `"${cell}"`).join(',')),
        ].join('\n');

        // Add BOM for UTF-8
        const bom = '\uFEFF';
        const blob = new Blob([bom + csvContent], { type: 'text/csv;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `bao-cao-don-ho-${filters.groupBy}-${new Date().toISOString().split('T')[0]}.csv`;
        link.click();
        URL.revokeObjectURL(url);
    };

    const groupLabel = GROUP_BY_OPTIONS.find(o => o.value === filters.groupBy)?.label || 'Nhóm';

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-bold" style={{ color: '#111827' }}>Báo Cáo Đơn Hộ</h1>
                    <p className="text-gray-600">Thống kê doanh thu đơn hàng lẻ theo các tiêu chí</p>
                </div>
                <Link href="/sells">
                    <Button variant="outline">← Danh sách đơn</Button>
                </Link>
            </div>

            {/* Filters */}
            <div className="bg-white rounded-lg shadow p-6">
                <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                    {/* Group By */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Nhóm theo</label>
                        <select
                            value={filters.groupBy}
                            onChange={(e) => handleFilterChange('groupBy', e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        >
                            {GROUP_BY_OPTIONS.map(opt => (
                                <option key={opt.value} value={opt.value}>{opt.label}</option>
                            ))}
                        </select>
                    </div>

                    {/* Date From */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Từ ngày</label>
                        <input
                            type="date"
                            value={filters.dateFrom}
                            onChange={(e) => handleFilterChange('dateFrom', e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                    </div>

                    {/* Date To */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Đến ngày</label>
                        <input
                            type="date"
                            value={filters.dateTo}
                            onChange={(e) => handleFilterChange('dateTo', e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                    </div>

                    {/* Status */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Trạng thái</label>
                        <select
                            value={filters.status}
                            onChange={(e) => handleFilterChange('status', e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        >
                            {STATUS_OPTIONS.map(opt => (
                                <option key={opt.value} value={opt.value}>{opt.label}</option>
                            ))}
                        </select>
                    </div>

                    {/* Export Button */}
                    <div className="flex items-end">
                        <Button onClick={handleExport} variant="outline" disabled={!report || report.data.length === 0}>
                            📥 Xuất Excel
                        </Button>
                    </div>
                </div>
            </div>

            {/* Summary Cards */}
            {report && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="bg-white rounded-lg shadow p-4">
                        <p className="text-gray-600 text-sm">Tổng số đơn</p>
                        <p className="text-2xl font-bold text-blue-600">{report.summary.totalOrders.toLocaleString()}</p>
                    </div>
                    <div className="bg-white rounded-lg shadow p-4">
                        <p className="text-gray-600 text-sm">Tổng số lượng</p>
                        <p className="text-2xl font-bold text-green-600">{report.summary.totalQty.toLocaleString()}</p>
                    </div>
                    <div className="bg-white rounded-lg shadow p-4">
                        <p className="text-gray-600 text-sm">Tổng doanh thu</p>
                        <p className="text-2xl font-bold text-orange-600">{formatCurrency(report.summary.totalRevenue)}</p>
                    </div>
                </div>
            )}

            {/* Data Table */}
            <div className="bg-white rounded-lg shadow overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    {groupLabel}
                                </th>
                                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Số đơn
                                </th>
                                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Số lượng
                                </th>
                                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Doanh thu
                                </th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {loading ? (
                                <tr>
                                    <td colSpan={4} className="px-4 py-8 text-center text-gray-500">
                                        Đang tải...
                                    </td>
                                </tr>
                            ) : !report || report.data.length === 0 ? (
                                <tr>
                                    <td colSpan={4} className="px-4 py-8 text-center text-gray-500">
                                        Không có dữ liệu
                                    </td>
                                </tr>
                            ) : (
                                report.data.map((row) => (
                                    <tr key={row.groupId} className="hover:bg-gray-50">
                                        <td className="px-4 py-3 text-sm font-medium text-gray-900">
                                            {row.groupName}
                                        </td>
                                        <td className="px-4 py-3 text-sm text-right text-gray-700">
                                            {row.totalOrders.toLocaleString()}
                                        </td>
                                        <td className="px-4 py-3 text-sm text-right text-gray-700">
                                            {row.totalQty.toLocaleString()}
                                        </td>
                                        <td className="px-4 py-3 text-sm text-right font-medium text-gray-900">
                                            {formatCurrency(row.totalRevenue)}
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                        {report && report.data.length > 0 && (
                            <tfoot className="bg-gray-100">
                                <tr>
                                    <td className="px-4 py-3 text-sm font-bold text-gray-900">
                                        TỔNG CỘNG
                                    </td>
                                    <td className="px-4 py-3 text-sm text-right font-bold text-gray-900">
                                        {report.summary.totalOrders.toLocaleString()}
                                    </td>
                                    <td className="px-4 py-3 text-sm text-right font-bold text-gray-900">
                                        {report.summary.totalQty.toLocaleString()}
                                    </td>
                                    <td className="px-4 py-3 text-sm text-right font-bold text-blue-600">
                                        {formatCurrency(report.summary.totalRevenue)}
                                    </td>
                                </tr>
                            </tfoot>
                        )}
                    </table>
                </div>
            </div>
        </div>
    );
}
