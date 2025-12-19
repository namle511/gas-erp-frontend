'use client';

import { useState, useEffect } from 'react';
import { materialTypesApi } from '@/lib/api';
import { Button, Input } from '@/components/ui';
import { Plus, Search, Edit, Trash2, X, Save } from 'lucide-react';
import { STATUS_LABELS, STATUS_OPTIONS } from '@/lib/utils';

interface MaterialType {
    id: number;
    name: string;
    status: number;
    groupType: number;
    suppliesAccount?: string;
    costPriceAccount?: string;
    revenueAccount?: string;
    discountAccount?: string;
    returnedAccount?: string;
}

interface MaterialTypeFormData {
    name: string;
    status: number;
    groupType: number;
    suppliesAccount: string;
    costPriceAccount: string;
    revenueAccount: string;
    discountAccount: string;
    returnedAccount: string;
}

const defaultFormData: MaterialTypeFormData = {
    name: '',
    status: 1,
    groupType: 1,
    suppliesAccount: '',
    costPriceAccount: '',
    revenueAccount: '',
    discountAccount: '',
    returnedAccount: '',
};

export default function MaterialTypesPage() {
    const [materialTypes, setMaterialTypes] = useState<MaterialType[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [status, setStatus] = useState('1');
    const [meta, setMeta] = useState({ total: 0, page: 1, limit: 20, totalPages: 0 });

    // Modal state
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingId, setEditingId] = useState<number | null>(null);
    const [formData, setFormData] = useState<MaterialTypeFormData>(defaultFormData);
    const [saving, setSaving] = useState(false);

    useEffect(() => { loadMaterialTypes(); }, []);

    const loadMaterialTypes = async (page = 1) => {
        setLoading(true);
        try {
            const params: Record<string, string> = { page: String(page), limit: '20' };
            if (search) params.search = search;
            if (status) params.status = status;
            const { data } = await materialTypesApi.getAll(params);
            setMaterialTypes(data.data || []);
            setMeta(data.meta || { total: 0, page: 1, limit: 20, totalPages: 0 });
        } catch (err) { console.error('Error:', err); }
        finally { setLoading(false); }
    };

    const handlePageChange = (page: number) => { loadMaterialTypes(page); };

    const openCreateModal = () => {
        setEditingId(null);
        setFormData(defaultFormData);
        setIsModalOpen(true);
    };

    const openEditModal = async (id: number) => {
        try {
            const { data } = await materialTypesApi.getOne(id);
            setEditingId(id);
            setFormData({
                name: data.name || '',
                status: data.status ?? 1,
                groupType: data.groupType ?? 1,
                suppliesAccount: data.suppliesAccount || '',
                costPriceAccount: data.costPriceAccount || '',
                revenueAccount: data.revenueAccount || '',
                discountAccount: data.discountAccount || '',
                returnedAccount: data.returnedAccount || '',
            });
            setIsModalOpen(true);
        } catch (err) { console.error('Error:', err); alert('Không thể tải thông tin loại vật tư'); }
    };

    const handleSave = async () => {
        if (!formData.name.trim()) { alert('Vui lòng nhập tên loại vật tư'); return; }
        setSaving(true);
        try {
            if (editingId) {
                await materialTypesApi.update(editingId, formData);
            } else {
                await materialTypesApi.create(formData);
            }
            setIsModalOpen(false);
            loadMaterialTypes(meta.page);
        } catch (err) { console.error('Error:', err); alert('Lỗi khi lưu'); }
        finally { setSaving(false); }
    };

    const handleDelete = async (id: number) => {
        if (!confirm('Bạn có chắc chắn muốn xóa loại vật tư này?')) return;
        try {
            await materialTypesApi.delete(id);
            loadMaterialTypes(meta.page);
        } catch (err) { console.error('Error:', err); alert('Lỗi khi xóa'); }
    };

    return (
        <div>
            <div className="flex items-center justify-between mb-6">
                <div><h1 className="text-2xl font-bold text-gray-900">Quản lý loại vật tư</h1><p className="text-gray-500 mt-1">Danh sách các loại vật tư trong hệ thống</p></div>
                <Button onClick={openCreateModal}><Plus size={18} className="mr-2" />Thêm loại vật tư</Button>
            </div>

            <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 mb-6">
                <div className="flex gap-4">
                    <div className="flex-1">
                        <Input placeholder="Tìm kiếm theo tên..." value={search} onChange={(e) => setSearch(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && loadMaterialTypes(1)} />
                    </div>
                    <select
                        value={status}
                        onChange={(e) => setStatus(e.target.value)}
                        className="px-3 py-2 border border-gray-300 rounded-lg text-sm text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                        <option value="">Tất cả trạng thái</option>
                        {STATUS_OPTIONS.map(opt => (
                            <option key={opt.value} value={opt.value}>{opt.label}</option>
                        ))}
                    </select>
                    <Button variant="outline" onClick={() => loadMaterialTypes(1)}><Search size={18} className="mr-2" />Tìm kiếm</Button>
                </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                <table className="w-full">
                    <thead className="bg-gray-50 border-b border-gray-100">
                        <tr>
                            <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">ID</th>
                            <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Tên loại vật tư</th>
                            <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">TK Vật tư</th>
                            <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">TK Giá vốn</th>
                            <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">TK Doanh thu</th>
                            <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Trạng thái</th>
                            <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Thao tác</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                        {loading ? <tr><td colSpan={7} className="px-4 py-8 text-center text-gray-500">Đang tải...</td></tr>
                            : materialTypes.length === 0 ? <tr><td colSpan={7} className="px-4 py-8 text-center text-gray-500">Không có dữ liệu</td></tr>
                                : materialTypes.map((mt) => (
                                    <tr key={mt.id} className="hover:bg-gray-50">
                                        <td className="px-4 py-3 text-sm text-gray-900">{mt.id}</td>
                                        <td className="px-4 py-3 text-sm font-medium text-gray-900">{mt.name}</td>
                                        <td className="px-4 py-3 text-sm text-gray-600 font-mono">{mt.suppliesAccount || '-'}</td>
                                        <td className="px-4 py-3 text-sm text-gray-600 font-mono">{mt.costPriceAccount || '-'}</td>
                                        <td className="px-4 py-3 text-sm text-gray-600 font-mono">{mt.revenueAccount || '-'}</td>
                                        <td className="px-4 py-3 text-sm"><span className={`px-2 py-1 rounded-full text-xs ${mt.status === 1 ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>{STATUS_LABELS[mt.status]}</span></td>
                                        <td className="px-4 py-3 text-sm">
                                            <div className="flex gap-2">
                                                <button onClick={() => openEditModal(mt.id)} className="p-1.5 hover:bg-gray-100 rounded-lg"><Edit size={16} className="text-gray-500" /></button>
                                                <button onClick={() => handleDelete(mt.id)} className="p-1.5 hover:bg-red-50 rounded-lg"><Trash2 size={16} className="text-red-500" /></button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                    </tbody>
                </table>

                {/* Pagination */}
                {meta.totalPages > 1 && (
                    <div className="flex items-center justify-between px-4 py-3 border-t border-gray-100">
                        <div className="text-sm text-gray-500">
                            Hiển thị {(meta.page - 1) * meta.limit + 1} - {Math.min(meta.page * meta.limit, meta.total)} / {meta.total} kết quả
                        </div>
                        <div className="flex gap-1">
                            <button onClick={() => handlePageChange(meta.page - 1)} disabled={meta.page <= 1}
                                className="px-3 py-1 text-sm text-gray-700 border border-gray-300 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50">
                                Trước
                            </button>
                            {Array.from({ length: Math.min(5, meta.totalPages) }, (_, i) => {
                                let pageNum = i + 1;
                                if (meta.totalPages > 5) {
                                    if (meta.page <= 3) pageNum = i + 1;
                                    else if (meta.page >= meta.totalPages - 2) pageNum = meta.totalPages - 4 + i;
                                    else pageNum = meta.page - 2 + i;
                                }
                                return (
                                    <button key={pageNum} onClick={() => handlePageChange(pageNum)}
                                        className={`px-3 py-1 text-sm border rounded-lg ${meta.page === pageNum ? 'bg-blue-600 text-white border-blue-600' : 'text-gray-700 border-gray-300 hover:bg-gray-50'}`}>
                                        {pageNum}
                                    </button>
                                );
                            })}
                            <button onClick={() => handlePageChange(meta.page + 1)} disabled={meta.page >= meta.totalPages}
                                className="px-3 py-1 text-sm text-gray-700 border border-gray-300 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50">
                                Sau
                            </button>
                        </div>
                    </div>
                )}
            </div>

            {/* Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
                        <div className="flex items-center justify-between p-4 border-b border-gray-100">
                            <h2 className="text-lg font-semibold text-gray-900">{editingId ? 'Sửa loại vật tư' : 'Thêm loại vật tư mới'}</h2>
                            <button onClick={() => setIsModalOpen(false)} className="p-2 hover:bg-gray-100 rounded-lg"><X size={20} /></button>
                        </div>
                        <div className="p-4 space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Tên loại vật tư *</label>
                                <Input value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} placeholder="Nhập tên loại vật tư..." />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Trạng thái</label>
                                    <select value={formData.status} onChange={(e) => setFormData({ ...formData, status: Number(e.target.value) })}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500">
                                        <option value={1}>Hoạt động</option>
                                        <option value={2}>Không hoạt động</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Nhóm loại</label>
                                    <select value={formData.groupType} onChange={(e) => setFormData({ ...formData, groupType: Number(e.target.value) })}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500">
                                        <option value={1}>Nhóm 1</option>
                                        <option value={2}>Nhóm 2</option>
                                        <option value={3}>Nhóm 3</option>
                                    </select>
                                </div>
                            </div>
                            <div className="border-t border-gray-100 pt-4">
                                <h3 className="text-sm font-medium text-gray-900 mb-3">Tài khoản kế toán</h3>
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm text-gray-600 mb-1">TK Vật tư</label>
                                        <Input value={formData.suppliesAccount} onChange={(e) => setFormData({ ...formData, suppliesAccount: e.target.value })} placeholder="VD: 152" />
                                    </div>
                                    <div>
                                        <label className="block text-sm text-gray-600 mb-1">TK Giá vốn</label>
                                        <Input value={formData.costPriceAccount} onChange={(e) => setFormData({ ...formData, costPriceAccount: e.target.value })} placeholder="VD: 632" />
                                    </div>
                                    <div>
                                        <label className="block text-sm text-gray-600 mb-1">TK Doanh thu</label>
                                        <Input value={formData.revenueAccount} onChange={(e) => setFormData({ ...formData, revenueAccount: e.target.value })} placeholder="VD: 511" />
                                    </div>
                                    <div>
                                        <label className="block text-sm text-gray-600 mb-1">TK Chiết khấu</label>
                                        <Input value={formData.discountAccount} onChange={(e) => setFormData({ ...formData, discountAccount: e.target.value })} placeholder="VD: 521" />
                                    </div>
                                    <div>
                                        <label className="block text-sm text-gray-600 mb-1">TK Hàng trả lại</label>
                                        <Input value={formData.returnedAccount} onChange={(e) => setFormData({ ...formData, returnedAccount: e.target.value })} placeholder="VD: 531" />
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="flex justify-end gap-3 p-4 border-t border-gray-100">
                            <Button variant="outline" onClick={() => setIsModalOpen(false)}>Hủy</Button>
                            <Button onClick={handleSave} disabled={saving}>
                                <Save size={18} className="mr-2" />{saving ? 'Đang lưu...' : 'Lưu'}
                            </Button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
