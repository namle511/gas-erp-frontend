'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { sellsApi } from '@/lib/api';
import { formatCurrency } from '@/lib/utils';
import { Button } from '@/components/ui/Button';
import Link from 'next/link';
import { AgentAutocomplete, CustomerAutocomplete, MaterialAutocomplete, EmployeeAutocomplete, type Agent, type Customer, type Material, type Employee } from '@/components/autocomplete';

interface Dropdown {
    value: number;
    label: string;
}

interface Dropdowns {
    orderTypes: Dropdown[];
    sources: Dropdown[];
    paymentTypes: Dropdown[];
}

interface DetailRow {
    id: string;
    material: Material | null;
    qty: number;
    price: number;
    amount: number;
}

export default function EditSellPage() {
    const params = useParams();
    const router = useRouter();
    const sellId = Number(params.id);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [dropdowns, setDropdowns] = useState<Dropdowns | null>(null);

    // Selected entities
    const [selectedAgent, setSelectedAgent] = useState<Agent | null>(null);
    const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
    const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);

    // Form data
    const [formData, setFormData] = useState({
        orderType: 1,
        source: 3,
        paymentType: 1,
        phone: '',
        address: '',
        note: '',
        amountDiscount: 0,
        createdDateOnly: '',
    });

    // Order details
    const [details, setDetails] = useState<DetailRow[]>([]);

    // Totals
    const [totals, setTotals] = useState({
        total: 0,
        grandTotal: 0,
    });

    // Fetch data
    useEffect(() => {
        const fetchData = async () => {
            try {
                const [dropdownsRes, sellRes] = await Promise.all([
                    sellsApi.getDropdowns(),
                    sellsApi.getOne(sellId),
                ]);

                setDropdowns(dropdownsRes.data);
                const sell = sellRes.data;

                // Set selected agent
                if (sell.agent) {
                    setSelectedAgent({
                        id: sell.agent.id,
                        firstName: sell.agent.firstName,
                        nameAgent: sell.agent.nameAgent,
                        username: sell.agent.username,
                        codeBusiness: sell.agent.codeBusiness,
                        address: sell.agent.address,
                    });
                }

                // Set selected customer
                if (sell.customer) {
                    setSelectedCustomer({
                        id: sell.customer.id,
                        firstName: sell.customer.firstName,
                        lastName: sell.customer.lastName,
                        phone: sell.customer.phone,
                        address: sell.customer.address,
                    });
                }

                // Set selected employee (NV giao nhận)
                if (sell.employeeMaintain) {
                    setSelectedEmployee({
                        id: sell.employeeMaintain.id,
                        firstName: sell.employeeMaintain.firstName,
                        username: sell.employeeMaintain.username,
                        phone: sell.employeeMaintain.phone,
                    });
                }

                // Populate form data
                setFormData({
                    orderType: sell.orderType || 1,
                    source: sell.source || 3,
                    paymentType: sell.paymentType || 1,
                    phone: sell.phone?.toString() || '',
                    address: sell.address || '',
                    note: sell.note || '',
                    amountDiscount: sell.amountDiscount || 0,
                    createdDateOnly: sell.createdDateOnly || '',
                });

                // Populate details
                if (sell.details && sell.details.length > 0) {
                    const mappedDetails = sell.details.map((d: any, index: number) => ({
                        id: `detail-${index}`,
                        material: d.material ? {
                            id: d.materialsId,
                            name: d.material.name,
                            price: d.price,
                            parentId: d.materialsParentId,
                            typeId: d.materialsTypeId,
                        } : null,
                        qty: Number(d.qty),
                        price: d.price,
                        amount: d.amount,
                    }));
                    setDetails(mappedDetails);
                }

                setTotals({
                    total: sell.total || 0,
                    grandTotal: sell.grandTotal || 0,
                });
            } catch (error) {
                console.error('Failed to fetch data:', error);
                alert('Không thể tải thông tin đơn hàng');
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [sellId]);

    // Calculate totals when details change
    useEffect(() => {
        const total = details.reduce((sum, d) => sum + d.amount, 0);
        const grandTotal = total - formData.amountDiscount;
        setTotals({ total, grandTotal: Math.max(0, grandTotal) });
    }, [details, formData.amountDiscount]);

    // Handle customer selection
    const handleCustomerChange = (customer: Customer | null) => {
        setSelectedCustomer(customer);
        if (customer) {
            setFormData(prev => ({
                ...prev,
                phone: customer.phone || prev.phone,
                address: customer.address || prev.address,
            }));
        }
    };

    // Detail row handlers
    const handleMaterialChange = (detailId: string, material: Material | null) => {
        setDetails(prev => prev.map(d => {
            if (d.id === detailId) {
                const price = material?.price || 0;
                const qty = d.qty || 1;
                return {
                    ...d,
                    material,
                    price,
                    amount: qty * price,
                };
            }
            return d;
        }));
    };

    const updateDetail = (id: string, field: 'qty' | 'price', value: number) => {
        setDetails(prev => prev.map(d => {
            if (d.id === id) {
                const updated = { ...d, [field]: value };
                updated.amount = (updated.qty || 0) * (updated.price || 0);
                return updated;
            }
            return d;
        }));
    };

    const addDetail = () => {
        setDetails(prev => [...prev, {
            id: `detail-${Date.now()}`,
            material: null,
            qty: 1,
            price: 0,
            amount: 0,
        }]);
    };

    const removeDetail = (id: string) => {
        setDetails(prev => prev.filter(d => d.id !== id));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!selectedCustomer) {
            alert('Vui lòng chọn khách hàng');
            return;
        }
        if (!selectedAgent) {
            alert('Vui lòng chọn đại lý');
            return;
        }
        if (details.length === 0 || !details.some(d => d.material)) {
            alert('Vui lòng thêm ít nhất 1 vật tư');
            return;
        }

        setSaving(true);
        try {
            const payload = {
                customerId: selectedCustomer.id,
                agentId: selectedAgent.id,
                employeeMaintainId: selectedEmployee?.id || null,
                orderType: formData.orderType,
                source: formData.source,
                paymentType: formData.paymentType,
                phone: formData.phone,
                address: formData.address,
                note: formData.note,
                amountDiscount: formData.amountDiscount,
                createdDateOnly: formData.createdDateOnly,
                details: details.filter(d => d.material).map(d => ({
                    materialsId: d.material!.id,
                    materialsParentId: d.material!.parentId || 0,
                    materialsTypeId: d.material!.typeId || 0,
                    qty: d.qty,
                    price: d.price,
                    amount: d.amount,
                })),
            };

            await sellsApi.update(sellId, payload);
            router.push(`/sells/${sellId}`);
        } catch (error: any) {
            console.error('Failed to update:', error);
            alert(error.response?.data?.message || 'Không thể cập nhật đơn hàng');
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <p className="text-gray-500">Đang tải...</p>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-bold" style={{ color: '#111827' }}>Sửa Đơn Hộ</h1>
                    <p className="text-gray-600">Cập nhật thông tin đơn hàng #{sellId}</p>
                </div>
                <Link href={`/sells/${sellId}`}>
                    <Button variant="outline">← Quay lại</Button>
                </Link>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
                {/* Order Info */}
                <div className="bg-white rounded-lg shadow p-6">
                    <h2 className="text-lg font-semibold mb-4" style={{ color: '#111827' }}>Thông tin đơn hàng</h2>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {/* Customer */}
                        <div>
                            <label className="block text-sm font-medium mb-1" style={{ color: '#111827' }}>
                                Khách hàng <span className="text-red-500">*</span>
                            </label>
                            <CustomerAutocomplete
                                value={selectedCustomer}
                                onChange={handleCustomerChange}
                            />
                        </div>

                        {/* Agent */}
                        <div>
                            <label className="block text-sm font-medium mb-1" style={{ color: '#111827' }}>
                                Đại lý <span className="text-red-500">*</span>
                            </label>
                            <AgentAutocomplete
                                value={selectedAgent}
                                onChange={setSelectedAgent}
                            />
                        </div>

                        {/* Employee */}
                        <div>
                            <label className="block text-sm font-medium mb-1" style={{ color: '#111827' }}>
                                NV giao nhận
                            </label>
                            <EmployeeAutocomplete
                                value={selectedEmployee}
                                onChange={setSelectedEmployee}
                                placeholder="Tìm nhân viên giao nhận..."
                            />
                        </div>

                        {/* Order Type */}
                        <div>
                            <label className="block text-sm font-medium mb-1" style={{ color: '#111827' }}>Loại đơn</label>
                            <select
                                value={formData.orderType}
                                onChange={(e) => setFormData(prev => ({ ...prev, orderType: Number(e.target.value) }))}
                                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                            >
                                {dropdowns?.orderTypes.map(opt => (
                                    <option key={opt.value} value={opt.value}>{opt.label}</option>
                                ))}
                            </select>
                        </div>

                        {/* Source */}
                        <div>
                            <label className="block text-sm font-medium mb-1" style={{ color: '#111827' }}>Nguồn</label>
                            <select
                                value={formData.source}
                                onChange={(e) => setFormData(prev => ({ ...prev, source: Number(e.target.value) }))}
                                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                            >
                                {dropdowns?.sources.map(opt => (
                                    <option key={opt.value} value={opt.value}>{opt.label}</option>
                                ))}
                            </select>
                        </div>

                        {/* Payment Type */}
                        <div>
                            <label className="block text-sm font-medium mb-1" style={{ color: '#111827' }}>Thanh toán</label>
                            <select
                                value={formData.paymentType}
                                onChange={(e) => setFormData(prev => ({ ...prev, paymentType: Number(e.target.value) }))}
                                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                            >
                                {dropdowns?.paymentTypes.map(opt => (
                                    <option key={opt.value} value={opt.value}>{opt.label}</option>
                                ))}
                            </select>
                        </div>

                        {/* Phone */}
                        <div>
                            <label className="block text-sm font-medium mb-1" style={{ color: '#111827' }}>Số điện thoại</label>
                            <input
                                type="text"
                                value={formData.phone}
                                onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
                                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                        </div>

                        {/* Sale Date */}
                        <div>
                            <label className="block text-sm font-medium mb-1" style={{ color: '#111827' }}>Ngày bán</label>
                            <input
                                type="date"
                                value={formData.createdDateOnly}
                                onChange={(e) => setFormData(prev => ({ ...prev, createdDateOnly: e.target.value }))}
                                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                        </div>

                        {/* Address */}
                        <div className="md:col-span-2">
                            <label className="block text-sm font-medium mb-1" style={{ color: '#111827' }}>Địa chỉ giao hàng</label>
                            <input
                                type="text"
                                value={formData.address}
                                onChange={(e) => setFormData(prev => ({ ...prev, address: e.target.value }))}
                                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                        </div>

                        {/* Note */}
                        <div className="md:col-span-2">
                            <label className="block text-sm font-medium mb-1" style={{ color: '#111827' }}>Ghi chú</label>
                            <textarea
                                value={formData.note}
                                onChange={(e) => setFormData(prev => ({ ...prev, note: e.target.value }))}
                                rows={2}
                                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                        </div>
                    </div>
                </div>

                {/* Order Details */}
                <div className="bg-white rounded-lg shadow p-6">
                    <div className="flex justify-between items-center mb-4">
                        <h2 className="text-lg font-semibold" style={{ color: '#111827' }}>Chi tiết đơn hàng</h2>
                        <Button type="button" onClick={addDetail} size="sm">+ Thêm vật tư</Button>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-3 py-2 text-left font-medium text-gray-700">Vật tư</th>
                                    <th className="px-3 py-2 text-right font-medium text-gray-700 w-24">SL</th>
                                    <th className="px-3 py-2 text-right font-medium text-gray-700 w-32">Đơn giá</th>
                                    <th className="px-3 py-2 text-right font-medium text-gray-700 w-32">Thành tiền</th>
                                    <th className="px-3 py-2 w-16"></th>
                                </tr>
                            </thead>
                            <tbody>
                                {details.map((detail) => (
                                    <tr key={detail.id} className="border-b">
                                        <td className="px-3 py-2">
                                            <MaterialAutocomplete
                                                value={detail.material}
                                                onChange={(m) => handleMaterialChange(detail.id, m)}
                                            />
                                        </td>
                                        <td className="px-3 py-2">
                                            <input
                                                type="number"
                                                min="0"
                                                step="0.01"
                                                value={detail.qty}
                                                onChange={(e) => updateDetail(detail.id, 'qty', parseFloat(e.target.value) || 0)}
                                                className="w-full px-2 py-1 border border-gray-300 rounded text-right text-gray-900"
                                            />
                                        </td>
                                        <td className="px-3 py-2">
                                            <input
                                                type="number"
                                                min="0"
                                                value={detail.price}
                                                onChange={(e) => updateDetail(detail.id, 'price', parseInt(e.target.value) || 0)}
                                                className="w-full px-2 py-1 border border-gray-300 rounded text-right text-gray-900"
                                            />
                                        </td>
                                        <td className="px-3 py-2 text-right font-medium text-gray-900">
                                            {formatCurrency(detail.amount)}
                                        </td>
                                        <td className="px-3 py-2 text-center">
                                            <button
                                                type="button"
                                                onClick={() => removeDetail(detail.id)}
                                                className="text-red-500 hover:text-red-700"
                                            >
                                                ✕
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                                {details.length === 0 && (
                                    <tr>
                                        <td colSpan={5} className="px-3 py-8 text-center text-gray-500">
                                            Chưa có vật tư. Bấm "Thêm vật tư" để thêm.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* Totals */}
                    <div className="mt-4 border-t pt-4">
                        <div className="flex justify-end">
                            <div className="w-64 space-y-2">
                                <div className="flex justify-between text-gray-700">
                                    <span>Tổng tiền:</span>
                                    <span className="font-medium text-gray-900">{formatCurrency(totals.total)}</span>
                                </div>
                                <div className="flex justify-between text-gray-700">
                                    <span>Giảm giá:</span>
                                    <input
                                        type="number"
                                        min="0"
                                        value={formData.amountDiscount}
                                        onChange={(e) => setFormData(prev => ({ ...prev, amountDiscount: parseInt(e.target.value) || 0 }))}
                                        className="w-32 px-2 py-1 border border-gray-300 rounded text-right text-gray-900"
                                    />
                                </div>
                                <div className="flex justify-between text-lg font-bold pt-2 border-t text-gray-900">
                                    <span>Thành tiền:</span>
                                    <span className="text-blue-600">{formatCurrency(totals.grandTotal)}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Submit Buttons */}
                <div className="flex justify-end gap-3">
                    <Link href={`/sells/${sellId}`}>
                        <Button type="button" variant="outline">Hủy</Button>
                    </Link>
                    <Button type="submit" disabled={saving}>
                        {saving ? 'Đang lưu...' : 'Lưu thay đổi'}
                    </Button>
                </div>
            </form>
        </div>
    );
}
