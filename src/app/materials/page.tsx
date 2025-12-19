'use client';

import { useState, useEffect } from 'react';
import { materialsApi, materialTypesApi } from '@/lib/api';
import { Button, Input } from '@/components/ui';
import { Plus, Search, Edit, Trash2, X, Save } from 'lucide-react';
import { STATUS_LABELS, STATUS_OPTIONS } from '@/lib/utils';

interface Material {
    id: number;
    materialsNo: string;
    name: string;
    unit: string;
    price: number;
    status: number;
    materialsTypeId: number;
    description: string;
    weight: number;
    isTax: number;
    nameStoreCard: string;
    nameInvoice: string;
    displayOrder: number;
    suppliesAccount: string;
    costPriceAccount: string;
    revenueAccount: string;
    discountAccount: string;
    materialType?: { id: number; name: string };
}

interface MaterialType {
    id: number;
    name: string;
}

interface MaterialFormData {
    materialsNo: string;
    name: string;
    unit: string;
    materialsTypeId: number | null;
    price: number | null;
    status: number;
    description: string;
    weight: number;
    isTax: number;
    nameStoreCard: string;
    nameInvoice: string;
    displayOrder: number;
    suppliesAccount: string;
    costPriceAccount: string;
    revenueAccount: string;
    discountAccount: string;
}

const defaultFormData: MaterialFormData = {
    materialsNo: '',
    name: '',
    unit: '',
    materialsTypeId: null,
    price: null,
    status: 1,
    description: '',
    weight: 0,
    isTax: 2,
    nameStoreCard: '',
    nameInvoice: '',
    displayOrder: 50,
    suppliesAccount: '',
    costPriceAccount: '',
    revenueAccount: '',
    discountAccount: '',
};

const UNIT_OPTIONS = ['Bình', 'Cái', 'Bộ', 'Kg', 'Mét', 'Lít', 'Cuộn', 'Hộp', 'Gói', 'Chai'];

export default function MaterialsPage() {
    const [materials, setMaterials] = useState<Material[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [status, setStatus] = useState('1');
    const [meta, setMeta] = useState({ total: 0, page: 1, limit: 20, totalPages: 0 });
    const [materialTypes, setMaterialTypes] = useState<MaterialType[]>([]);

    // Modal state
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingId, setEditingId] = useState<number | null>(null);
    const [formData, setFormData] = useState<MaterialFormData>(defaultFormData);
    const [saving, setSaving] = useState(false);
    const [activeTab, setActiveTab] = useState<'basic' | 'accounting'>('basic');

    useEffect(() => {
        loadMaterials();
        loadMaterialTypes();
    }, []);

    const loadMaterials = async (page = 1) => {
        setLoading(true);
        try {
            const params: Record<string, string> = { page: String(page), limit: '20' };
            if (search) params.search = search;
            if (status) params.status = status;
            const { data } = await materialsApi.getAll(params);
            setMaterials(data.data || []);
            setMeta(data.meta || { total: 0, page: 1, limit: 20, totalPages: 0 });
        } catch (err) { console.error('Error:', err); }
        finally { setLoading(false); }
    };

    const loadMaterialTypes = async () => {
        try {
            const { data } = await materialTypesApi.getDropdown();
            setMaterialTypes(data || []);
        } catch (err) { console.error('Error:', err); }
    };

    const handlePageChange = (page: number) => { loadMaterials(page); };

    const formatPrice = (price: number) => new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price);

    const openCreateModal = () => {
        setEditingId(null);
        setFormData(defaultFormData);
        setActiveTab('basic');
        setIsModalOpen(true);
    };

    const openEditModal = async (id: number) => {
        try {
            const { data } = await materialsApi.getOne(id);
            setEditingId(id);
            setFormData({
                materialsNo: data.materialsNo || '',
                name: data.name || '',
                unit: data.unit || '',
                materialsTypeId: data.materialsTypeId || null,
                price: data.price || null,
                status: data.status ?? 1,
                description: data.description || '',
                weight: data.weight ?? 0,
                isTax: data.isTax ?? 2,
                nameStoreCard: data.nameStoreCard || '',
                nameInvoice: data.nameInvoice || '',
                displayOrder: data.displayOrder ?? 50,
                suppliesAccount: data.suppliesAccount || '',
                costPriceAccount: data.costPriceAccount || '',
                revenueAccount: data.revenueAccount || '',
                discountAccount: data.discountAccount || '',
            });
            setActiveTab('basic');
            setIsModalOpen(true);
        } catch (err) { console.error('Error:', err); alert('Không thể tải thông tin vật tư'); }
    };

    const handleSave = async () => {
        if (!formData.materialsNo.trim()) { alert('Vui lòng nhập mã vật tư'); return; }
        if (!formData.name.trim()) { alert('Vui lòng nhập tên vật tư'); return; }
        setSaving(true);
        try {
            const payload = {
                ...formData,
                materialsTypeId: formData.materialsTypeId || undefined,
                price: formData.price || undefined,
            };
            if (editingId) {
                await materialsApi.update(editingId, payload);
            } else {
                await materialsApi.create(payload);
            }
            setIsModalOpen(false);
            loadMaterials(meta.page);
        } catch (err: any) {
            console.error('Error:', err);
            alert(err.response?.data?.message || 'Lỗi khi lưu');
        }
        finally { setSaving(false); }
    };

    const handleDelete = async (id: number) => {
        if (!confirm('Bạn có chắc chắn muốn xóa vật tư này?')) return;
        try {
            await materialsApi.delete(id);
            loadMaterials(meta.page);
        } catch (err) { console.error('Error:', err); alert('Lỗi khi xóa'); }
    };

    return (
        <div>
            <div className="flex items-center justify-between mb-6">
                <div><h1 className="text-2xl font-bold text-gray-900">Quản lý vật tư</h1><p className="text-gray-500 mt-1">Danh sách vật tư trong hệ thống</p></div>
                <Button onClick={openCreateModal}><Plus size={18} className="mr-2" />Thêm vật tư</Button>
            </div>

            <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 mb-6">
                <div className="flex gap-4">
                    <div className="flex-1">
                        <Input placeholder="Tìm kiếm theo mã, tên..." value={search} onChange={(e) => setSearch(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && loadMaterials(1)} />
                    </div>
                    <select value={status} onChange={(e) => setStatus(e.target.value)}
                        className="px-3 py-2 border border-gray-300 rounded-lg text-sm text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent">
                        <option value="">Tất cả trạng thái</option>
                        {STATUS_OPTIONS.map(opt => (<option key={opt.value} value={opt.value}>{opt.label}</option>))}
                    </select>
                    <Button variant="outline" onClick={() => loadMaterials(1)}><Search size={18} className="mr-2" />Tìm kiếm</Button>
                </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                <table className="w-full">
                    <thead className="bg-gray-50 border-b border-gray-100">
                        <tr>
                            <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">ID</th>
                            <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Mã VT</th>
                            <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Tên</th>
                            <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Loại</th>
                            <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">ĐVT</th>
                            <th className="px-4 py-3 text-right text-sm font-medium text-gray-600">Giá</th>
                            <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Trạng thái</th>
                            <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Thao tác</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                        {loading ? <tr><td colSpan={8} className="px-4 py-8 text-center text-gray-500">Đang tải...</td></tr>
                            : materials.length === 0 ? <tr><td colSpan={8} className="px-4 py-8 text-center text-gray-500">Không có dữ liệu</td></tr>
                                : materials.map((m) => (
                                    <tr key={m.id} className="hover:bg-gray-50">
                                        <td className="px-4 py-3 text-sm text-gray-900">{m.id}</td>
                                        <td className="px-4 py-3 text-sm font-mono text-blue-600">{m.materialsNo}</td>
                                        <td className="px-4 py-3 text-sm font-medium text-gray-900">{m.name}</td>
                                        <td className="px-4 py-3 text-sm text-gray-600">{m.materialType?.name || '-'}</td>
                                        <td className="px-4 py-3 text-sm text-gray-600">{m.unit || '-'}</td>
                                        <td className="px-4 py-3 text-sm text-right font-medium text-gray-900">{m.price ? formatPrice(m.price) : '-'}</td>
                                        <td className="px-4 py-3 text-sm"><span className={`px-2 py-1 rounded-full text-xs ${m.status === 1 ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>{STATUS_LABELS[m.status]}</span></td>
                                        <td className="px-4 py-3 text-sm">
                                            <div className="flex gap-2">
                                                <button onClick={() => openEditModal(m.id)} className="p-1.5 hover:bg-gray-100 rounded-lg"><Edit size={16} className="text-gray-500" /></button>
                                                <button onClick={() => handleDelete(m.id)} className="p-1.5 hover:bg-red-50 rounded-lg"><Trash2 size={16} className="text-red-500" /></button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                    </tbody>
                </table>
                {/* Pagination */}
                {meta.totalPages > 1 && (
                    <div className="flex items-center justify-between px-4 py-3 border-t border-gray-100">
                        <div className="text-sm text-gray-500">Hiển thị {(meta.page - 1) * meta.limit + 1} - {Math.min(meta.page * meta.limit, meta.total)} / {meta.total}</div>
                        <div className="flex gap-1">
                            <button onClick={() => handlePageChange(meta.page - 1)} disabled={meta.page <= 1} className="px-3 py-1 text-sm text-gray-700 border border-gray-300 rounded-lg disabled:opacity-50 hover:bg-gray-50">Trước</button>
                            {Array.from({ length: Math.min(5, meta.totalPages) }, (_, i) => {
                                let pageNum = i + 1;
                                if (meta.totalPages > 5) {
                                    if (meta.page <= 3) pageNum = i + 1;
                                    else if (meta.page >= meta.totalPages - 2) pageNum = meta.totalPages - 4 + i;
                                    else pageNum = meta.page - 2 + i;
                                }
                                return (<button key={pageNum} onClick={() => handlePageChange(pageNum)} className={`px-3 py-1 text-sm border rounded-lg ${meta.page === pageNum ? 'bg-blue-600 text-white border-blue-600' : 'text-gray-700 border-gray-300 hover:bg-gray-50'}`}>{pageNum}</button>);
                            })}
                            <button onClick={() => handlePageChange(meta.page + 1)} disabled={meta.page >= meta.totalPages} className="px-3 py-1 text-sm text-gray-700 border border-gray-300 rounded-lg disabled:opacity-50 hover:bg-gray-50">Sau</button>
                        </div>
                    </div>
                )}
            </div>

            {/* Modal Form */}
            {isModalOpen && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-xl shadow-xl w-full max-w-3xl max-h-[90vh] overflow-hidden flex flex-col">
                        <div className="flex items-center justify-between p-4 border-b border-gray-100">
                            <h2 className="text-lg font-semibold text-gray-900">{editingId ? 'Sửa vật tư' : 'Thêm vật tư mới'}</h2>
                            <button onClick={() => setIsModalOpen(false)} className="p-2 hover:bg-gray-100 rounded-lg"><X size={20} /></button>
                        </div>

                        {/* Tabs */}
                        <div className="flex border-b border-gray-200">
                            <button onClick={() => setActiveTab('basic')} className={`px-6 py-3 text-sm font-medium ${activeTab === 'basic' ? 'text-blue-600 border-b-2 border-blue-600' : 'text-gray-500 hover:text-gray-700'}`}>Thông tin cơ bản</button>
                            <button onClick={() => setActiveTab('accounting')} className={`px-6 py-3 text-sm font-medium ${activeTab === 'accounting' ? 'text-blue-600 border-b-2 border-blue-600' : 'text-gray-500 hover:text-gray-700'}`}>Tài khoản kế toán</button>
                        </div>

                        <div className="p-4 overflow-y-auto flex-1">
                            {activeTab === 'basic' && (
                                <div className="space-y-4">
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">Mã vật tư *</label>
                                            <Input value={formData.materialsNo} onChange={(e) => setFormData({ ...formData, materialsNo: e.target.value })} placeholder="VD: VT001" />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">Loại vật tư</label>
                                            <select value={formData.materialsTypeId ?? ''} onChange={(e) => setFormData({ ...formData, materialsTypeId: e.target.value ? Number(e.target.value) : null })}
                                                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500">
                                                <option value="">-- Chọn loại --</option>
                                                {materialTypes.map(t => (<option key={t.id} value={t.id}>{t.name}</option>))}
                                            </select>
                                        </div>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Tên vật tư *</label>
                                        <Input value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} placeholder="Nhập tên vật tư..." />
                                    </div>
                                    <div className="grid grid-cols-3 gap-4">
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">Đơn vị tính</label>
                                            <select value={formData.unit} onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
                                                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500">
                                                <option value="">-- Chọn --</option>
                                                {UNIT_OPTIONS.map(u => (<option key={u} value={u}>{u}</option>))}
                                            </select>
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">Giá bán</label>
                                            <input
                                                type="text"
                                                value={formData.price ? new Intl.NumberFormat('vi-VN').format(formData.price) : ''}
                                                onChange={(e) => {
                                                    const rawValue = e.target.value.replace(/\D/g, '');
                                                    setFormData({ ...formData, price: rawValue ? Number(rawValue) : null });
                                                }}
                                                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                                                placeholder="0"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">Trọng lượng (kg)</label>
                                            <Input type="number" step="0.01" value={formData.weight} onChange={(e) => setFormData({ ...formData, weight: Number(e.target.value) })} placeholder="0" />
                                        </div>
                                    </div>
                                    <div className="grid grid-cols-3 gap-4">
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">Trạng thái</label>
                                            <select value={formData.status} onChange={(e) => setFormData({ ...formData, status: Number(e.target.value) })}
                                                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500">
                                                <option value={1}>Hoạt động</option>
                                                <option value={2}>Không hoạt động</option>
                                            </select>
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">Có thuế</label>
                                            <select value={formData.isTax} onChange={(e) => setFormData({ ...formData, isTax: Number(e.target.value) })}
                                                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500">
                                                <option value={1}>Có</option>
                                                <option value={2}>Không</option>
                                            </select>
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">Thứ tự hiển thị</label>
                                            <Input type="number" value={formData.displayOrder} onChange={(e) => setFormData({ ...formData, displayOrder: Number(e.target.value) })} />
                                        </div>
                                    </div>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">Tên trên thẻ kho</label>
                                            <Input value={formData.nameStoreCard} onChange={(e) => setFormData({ ...formData, nameStoreCard: e.target.value })} placeholder="Tên hiển thị trên thẻ kho" />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">Tên trên hóa đơn</label>
                                            <Input value={formData.nameInvoice} onChange={(e) => setFormData({ ...formData, nameInvoice: e.target.value })} placeholder="Tên hiển thị trên hóa đơn" />
                                        </div>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Mô tả</label>
                                        <textarea value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 min-h-[80px]"
                                            placeholder="Mô tả chi tiết về vật tư..." />
                                    </div>
                                </div>
                            )}

                            {activeTab === 'accounting' && (
                                <div className="space-y-4">
                                    <p className="text-sm text-gray-500 mb-4">Cấu hình tài khoản kế toán cho vật tư. Nếu để trống sẽ lấy từ loại vật tư.</p>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">TK Vật tư (152)</label>
                                            <Input value={formData.suppliesAccount} onChange={(e) => setFormData({ ...formData, suppliesAccount: e.target.value })} placeholder="VD: 1521" />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">TK Giá vốn (632)</label>
                                            <Input value={formData.costPriceAccount} onChange={(e) => setFormData({ ...formData, costPriceAccount: e.target.value })} placeholder="VD: 6321" />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">TK Doanh thu (511)</label>
                                            <Input value={formData.revenueAccount} onChange={(e) => setFormData({ ...formData, revenueAccount: e.target.value })} placeholder="VD: 5111" />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">TK Chiết khấu (521)</label>
                                            <Input value={formData.discountAccount} onChange={(e) => setFormData({ ...formData, discountAccount: e.target.value })} placeholder="VD: 5211" />
                                        </div>
                                    </div>
                                </div>
                            )}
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
