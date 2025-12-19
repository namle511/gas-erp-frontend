'use client';

import { useState, useEffect, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { sellsApi } from '@/lib/api';
import { formatCurrency, formatDate, formatDateTime } from '@/lib/utils';
import { Button } from '@/components/ui/Button';
import Link from 'next/link';

interface SellDetail {
    id: number;
    materialsId: number;
    materialsParentId: number;
    materialsTypeId: number;
    qty: number;
    price: number;
    amount: number;
    amountDiscount: number;
    promotionAmount: number;
}

interface Sell {
    id: number;
    codeNo: string;
    customerId: number;
    customerName: string;
    agentId: number;
    agentName: string;
    employeeMaintainId: number;
    employeeMaintainName: string;
    saleId: number;
    status: number;
    statusLabel: string;
    orderType: number;
    orderTypeLabel: string;
    source: number;
    sourceLabel: string;
    paymentType: number;
    paymentTypeLabel: string;
    phone: number;
    address: string;
    note: string;
    total: number;
    grandTotal: number;
    amountDiscount: number;
    promotionAmount: number;
    createdDate: string;
    createdDateOnly: string;
    completeTime: string;
    details: SellDetail[];
    customer?: {
        id: number;
        firstName: string;
        lastName: string;
        phone: string;
    };
    agent?: {
        id: number;
        nameAgent: string;
        username: string;
    };
}

export default function SellDetailPage() {
    const params = useParams();
    const router = useRouter();
    const id = Number(params.id);

    const [sell, setSell] = useState<Sell | null>(null);
    const [loading, setLoading] = useState(true);
    const [updating, setUpdating] = useState(false);

    const fetchSell = useCallback(async () => {
        try {
            const response = await sellsApi.getOne(id);
            setSell(response.data);
        } catch (error) {
            console.error('Failed to fetch sell:', error);
        } finally {
            setLoading(false);
        }
    }, [id]);

    useEffect(() => {
        if (id) {
            fetchSell();
        }
    }, [id, fetchSell]);

    const handleStatusChange = async (newStatus: number) => {
        if (!confirm(`Bạn có chắc muốn đổi trạng thái đơn hàng?`)) return;

        setUpdating(true);
        try {
            await sellsApi.updateStatus(id, newStatus);
            await fetchSell();
        } catch (error) {
            console.error('Failed to update status:', error);
            alert('Không thể cập nhật trạng thái');
        } finally {
            setUpdating(false);
        }
    };

    const handleDelete = async () => {
        if (!confirm('Bạn có chắc muốn xóa đơn hàng này?')) return;

        try {
            await sellsApi.delete(id);
            router.push('/sells');
        } catch (error) {
            console.error('Failed to delete sell:', error);
            alert('Không thể xóa đơn hàng');
        }
    };

    const getStatusColor = (status: number) => {
        switch (status) {
            case 1: return 'bg-blue-100 text-blue-800 border-blue-200';
            case 2: return 'bg-green-100 text-green-800 border-green-200';
            case 3: return 'bg-red-100 text-red-800 border-red-200';
            default: return 'bg-gray-100 text-gray-800 border-gray-200';
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <p className="text-gray-500">Đang tải...</p>
            </div>
        );
    }

    if (!sell) {
        return (
            <div className="flex flex-col items-center justify-center h-64 gap-4">
                <p className="text-gray-500">Không tìm thấy đơn hàng</p>
                <Link href="/sells">
                    <Button>Quay lại danh sách</Button>
                </Link>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex justify-between items-start">
                <div>
                    <div className="flex items-center gap-3 mb-2">
                        <h1 className="text-2xl font-bold text-gray-900">Đơn hàng #{sell.codeNo}</h1>
                        <span className={`inline-flex px-3 py-1 text-sm font-semibold rounded-full border ${getStatusColor(sell.status)}`}>
                            {sell.statusLabel}
                        </span>
                    </div>
                    <p className="text-gray-600">
                        {sell.orderTypeLabel} • {sell.sourceLabel} • {sell.paymentTypeLabel}
                    </p>
                </div>
                <div className="flex gap-2">
                    <Link href="/sells">
                        <Button variant="outline">← Quay lại</Button>
                    </Link>
                    {sell.status === 1 && (
                        <Link href={`/sells/${sell.id}/edit`}>
                            <Button variant="outline" className="text-blue-600 border-blue-300 hover:bg-blue-50">
                                ✎ Sửa đơn
                            </Button>
                        </Link>
                    )}
                    {sell.status === 1 && (
                        <>
                            <Button
                                onClick={() => handleStatusChange(2)}
                                disabled={updating}
                                className="bg-green-600 hover:bg-green-700"
                            >
                                ✓ Hoàn thành
                            </Button>
                            <Button
                                onClick={() => handleStatusChange(3)}
                                disabled={updating}
                                variant="outline"
                                className="text-red-600 border-red-300 hover:bg-red-50"
                            >
                                ✗ Hủy đơn
                            </Button>
                        </>
                    )}
                    <Button
                        variant="outline"
                        onClick={handleDelete}
                        className="text-red-600 border-red-300 hover:bg-red-50"
                    >
                        Xóa
                    </Button>
                </div>
            </div>

            {/* Info Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {/* Customer Info */}
                <div className="bg-white rounded-lg shadow p-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4 border-b pb-2">
                        Thông tin khách hàng
                    </h3>
                    <div className="space-y-3">
                        <div>
                            <span className="text-gray-500 text-sm">Tên khách hàng:</span>
                            <p className="font-medium text-gray-900">{sell.customerName || `KH #${sell.customerId}`}</p>
                        </div>
                        <div>
                            <span className="text-gray-500 text-sm">Điện thoại:</span>
                            <p className="font-medium text-gray-900">{sell.phone ? `0${sell.phone}` : 'N/A'}</p>
                        </div>
                        <div>
                            <span className="text-gray-500 text-sm">Địa chỉ giao:</span>
                            <p className="font-medium text-gray-900">{sell.address || 'N/A'}</p>
                        </div>
                    </div>
                </div>

                {/* Agent Info */}
                <div className="bg-white rounded-lg shadow p-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4 border-b pb-2">
                        Thông tin giao hàng
                    </h3>
                    <div className="space-y-3">
                        <div>
                            <span className="text-gray-500 text-sm">Đại lý:</span>
                            <p className="font-medium text-gray-900">{sell.agentName || `ĐL #${sell.agentId}`}</p>
                        </div>
                        <div>
                            <span className="text-gray-500 text-sm">NV Giao hàng:</span>
                            <p className="font-medium text-gray-900">{sell.employeeMaintainName || 'Chưa phân công'}</p>
                        </div>
                        <div>
                            <span className="text-gray-500 text-sm">Ghi chú:</span>
                            <p className="font-medium text-gray-900">{sell.note || 'Không có'}</p>
                        </div>
                    </div>
                </div>

                {/* Order Info */}
                <div className="bg-white rounded-lg shadow p-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4 border-b pb-2">
                        Thông tin đơn hàng
                    </h3>
                    <div className="space-y-3">
                        <div>
                            <span className="text-gray-500 text-sm">Ngày tạo:</span>
                            <p className="font-medium text-gray-900">{formatDateTime(sell.createdDate)}</p>
                        </div>
                        {sell.completeTime && (
                            <div>
                                <span className="text-gray-500 text-sm">Ngày hoàn thành:</span>
                                <p className="font-medium text-gray-900">{formatDateTime(sell.completeTime)}</p>
                            </div>
                        )}
                        <div>
                            <span className="text-gray-500 text-sm">Loại thanh toán:</span>
                            <p className="font-medium text-gray-900">{sell.paymentTypeLabel}</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Order Details Table */}
            <div className="bg-white rounded-lg shadow overflow-hidden">
                <div className="px-6 py-4 border-b">
                    <h3 className="text-lg font-semibold text-gray-900">Chi tiết đơn hàng</h3>
                </div>
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">#</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Mã VT</th>
                                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">SL</th>
                                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Đơn giá</th>
                                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">CK</th>
                                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Thành tiền</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {sell.details && sell.details.length > 0 ? (
                                sell.details.map((detail, index) => (
                                    <tr key={detail.id}>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                            {index + 1}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                            VT #{detail.materialsId}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 text-right">
                                            {detail.qty}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 text-right">
                                            {formatCurrency(detail.price)}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-red-600 text-right">
                                            {detail.amountDiscount > 0 ? `-${formatCurrency(detail.amountDiscount)}` : '-'}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 text-right">
                                            {formatCurrency(detail.amount)}
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan={6} className="px-6 py-8 text-center text-gray-500">
                                        Không có chi tiết
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Totals */}
                <div className="bg-gray-50 px-6 py-4 border-t">
                    <div className="flex justify-end">
                        <div className="w-64 space-y-2">
                            <div className="flex justify-between text-sm">
                                <span className="text-gray-700">Tổng tiền hàng:</span>
                                <span className="font-medium text-gray-900">{formatCurrency(sell.total)}</span>
                            </div>
                            {sell.amountDiscount > 0 && (
                                <div className="flex justify-between text-sm">
                                    <span className="text-gray-600">Chiết khấu:</span>
                                    <span className="font-medium text-red-600">-{formatCurrency(sell.amountDiscount)}</span>
                                </div>
                            )}
                            {sell.promotionAmount > 0 && (
                                <div className="flex justify-between text-sm">
                                    <span className="text-gray-600">Khuyến mãi:</span>
                                    <span className="font-medium text-red-600">-{formatCurrency(sell.promotionAmount)}</span>
                                </div>
                            )}
                            <div className="flex justify-between text-lg font-bold border-t pt-2">
                                <span className="text-gray-900">Tổng thanh toán:</span>
                                <span className="text-blue-600">{formatCurrency(sell.grandTotal)}</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
