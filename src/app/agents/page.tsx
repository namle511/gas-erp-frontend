'use client';

import { useState, useEffect } from 'react';
import { agentsApi, provincesApi } from '@/lib/api';
import { Button, Input } from '@/components/ui';
import { Plus, Search, Edit, Trash2, X, Save } from 'lucide-react';
import { STATUS_LABELS, STATUS_OPTIONS } from '@/lib/utils';

interface Agent {
    id: number;
    username: string;
    email: string;
    firstName: string;
    lastName: string;
    nameAgent: string;
    phone: string;
    address: string;
    provinceId: number;
    status: number;
    province?: { name: string };
}

interface Province { id: number; name: string; }

interface AgentFormData {
    username: string;
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    nameAgent: string;
    phone: string;
    address: string;
    provinceId: number | null;
    status: number;
}

const defaultFormData: AgentFormData = {
    username: '',
    email: '',
    password: '',
    firstName: '',
    lastName: '',
    nameAgent: '',
    phone: '',
    address: '',
    provinceId: null,
    status: 1,
};

export default function AgentsPage() {
    const [agents, setAgents] = useState<Agent[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState('1');
    const [meta, setMeta] = useState({ total: 0, page: 1, limit: 20, totalPages: 0 });
    const [provinces, setProvinces] = useState<Province[]>([]);

    // Modal state
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingId, setEditingId] = useState<number | null>(null);
    const [formData, setFormData] = useState<AgentFormData>(defaultFormData);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        loadAgents();
        loadProvinces();
    }, []);

    const loadAgents = async (page = 1) => {
        setLoading(true);
        try {
            const params: Record<string, string> = { page: String(page), limit: '20' };
            if (search) params.search = search;
            if (statusFilter) params.status = statusFilter;
            const { data } = await agentsApi.getAll(params);
            setAgents(data.data || []);
            setMeta(data.meta || { total: 0, page: 1, limit: 20, totalPages: 0 });
        } catch (err) { console.error('Error:', err); }
        finally { setLoading(false); }
    };

    const loadProvinces = async () => {
        try {
            const { data } = await provincesApi.getDropdown();
            setProvinces(data || []);
        } catch (err) { console.error('Error:', err); }
    };

    const handlePageChange = (page: number) => { loadAgents(page); };

    const openCreateModal = () => {
        setEditingId(null);
        setFormData(defaultFormData);
        setIsModalOpen(true);
    };

    const openEditModal = async (id: number) => {
        try {
            const { data } = await agentsApi.getOne(id);
            setEditingId(id);
            setFormData({
                username: data.username || '',
                email: data.email || '',
                password: '',
                firstName: data.firstName || '',
                lastName: data.lastName || '',
                nameAgent: data.nameAgent || '',
                phone: data.phone || '',
                address: data.address || '',
                provinceId: data.provinceId || null,
                status: data.status ?? 1,
            });
            setIsModalOpen(true);
        } catch (err) { console.error('Error:', err); alert('Không thể tải thông tin'); }
    };

    const handleSave = async () => {
        if (!formData.username.trim()) { alert('Vui lòng nhập tên đăng nhập'); return; }
        if (!formData.email.trim()) { alert('Vui lòng nhập email'); return; }
        if (!editingId && !formData.password.trim()) { alert('Vui lòng nhập mật khẩu'); return; }
        if (!formData.firstName.trim()) { alert('Vui lòng nhập họ tên'); return; }

        setSaving(true);
        try {
            const payload: any = {
                username: formData.username,
                email: formData.email,
                firstName: formData.firstName,
                lastName: formData.lastName,
                nameAgent: formData.nameAgent,
                phone: formData.phone,
                address: formData.address,
                provinceId: formData.provinceId || undefined,
                status: formData.status,
            };
            if (formData.password) payload.password = formData.password;

            if (editingId) {
                await agentsApi.update(editingId, payload);
            } else {
                await agentsApi.create(payload);
            }
            setIsModalOpen(false);
            loadAgents(meta.page);
        } catch (err: any) {
            console.error('Error:', err);
            alert(err.response?.data?.message || 'Lỗi khi lưu');
        }
        finally { setSaving(false); }
    };

    const handleDelete = async (id: number) => {
        if (!confirm('Bạn có chắc chắn muốn xóa đại lý này?')) return;
        try {
            await agentsApi.delete(id);
            loadAgents(meta.page);
        } catch (err) { console.error('Error:', err); alert('Lỗi khi xóa'); }
    };

    return (
        <div>
            <div className="flex items-center justify-between mb-6">
                <div><h1 className="text-2xl font-bold text-gray-900">Quản lý đại lý</h1><p className="text-gray-500 mt-1">Danh sách đại lý trong hệ thống</p></div>
                <Button onClick={openCreateModal}><Plus size={18} className="mr-2" />Thêm đại lý</Button>
            </div>

            <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 mb-6">
                <div className="flex gap-4">
                    <div className="flex-1">
                        <Input placeholder="Tìm kiếm theo tên, SĐT..." value={search} onChange={(e) => setSearch(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && loadAgents(1)} />
                    </div>
                    <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}
                        className="px-3 py-2 border border-gray-300 rounded-lg text-sm text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500">
                        <option value="">Tất cả trạng thái</option>
                        {STATUS_OPTIONS.map(opt => (<option key={opt.value} value={opt.value}>{opt.label}</option>))}
                    </select>
                    <Button variant="outline" onClick={() => loadAgents(1)}><Search size={18} className="mr-2" />Tìm kiếm</Button>
                </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                <table className="w-full">
                    <thead className="bg-gray-50 border-b border-gray-100">
                        <tr>
                            <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">ID</th>
                            <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Tên đại lý</th>
                            <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Họ tên</th>
                            <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">SĐT</th>
                            <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Tỉnh/TP</th>
                            <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Trạng thái</th>
                            <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Thao tác</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                        {loading ? <tr><td colSpan={7} className="px-4 py-8 text-center text-gray-500">Đang tải...</td></tr>
                            : agents.length === 0 ? <tr><td colSpan={7} className="px-4 py-8 text-center text-gray-500">Không có dữ liệu</td></tr>
                                : agents.map((a) => (
                                    <tr key={a.id} className="hover:bg-gray-50">
                                        <td className="px-4 py-3 text-sm text-gray-900">{a.id}</td>
                                        <td className="px-4 py-3 text-sm font-medium text-blue-600">{a.nameAgent || '-'}</td>
                                        <td className="px-4 py-3 text-sm text-gray-900">{a.firstName} {a.lastName}</td>
                                        <td className="px-4 py-3 text-sm text-gray-600">{a.phone || '-'}</td>
                                        <td className="px-4 py-3 text-sm text-gray-600">{a.province?.name || '-'}</td>
                                        <td className="px-4 py-3 text-sm"><span className={`px-2 py-1 rounded-full text-xs ${a.status === 1 ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>{STATUS_LABELS[a.status]}</span></td>
                                        <td className="px-4 py-3 text-sm">
                                            <div className="flex gap-2">
                                                <button onClick={() => openEditModal(a.id)} className="p-1.5 hover:bg-gray-100 rounded-lg"><Edit size={16} className="text-gray-500" /></button>
                                                <button onClick={() => handleDelete(a.id)} className="p-1.5 hover:bg-red-50 rounded-lg"><Trash2 size={16} className="text-red-500" /></button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                    </tbody>
                </table>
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
                    <div className="bg-white rounded-xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col">
                        <div className="flex items-center justify-between p-4 border-b border-gray-100">
                            <h2 className="text-lg font-semibold text-gray-900">{editingId ? 'Sửa đại lý' : 'Thêm đại lý mới'}</h2>
                            <button onClick={() => setIsModalOpen(false)} className="p-2 hover:bg-gray-100 rounded-lg"><X size={20} /></button>
                        </div>
                        <div className="p-4 overflow-y-auto flex-1 space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Tên đăng nhập *</label>
                                    <Input value={formData.username} onChange={(e) => setFormData({ ...formData, username: e.target.value })} placeholder="username" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Email *</label>
                                    <Input type="email" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} placeholder="email@example.com" />
                                </div>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">{editingId ? 'Mật khẩu (để trống nếu không đổi)' : 'Mật khẩu *'}</label>
                                    <Input type="password" value={formData.password} onChange={(e) => setFormData({ ...formData, password: e.target.value })} placeholder="******" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Tên đại lý</label>
                                    <Input value={formData.nameAgent} onChange={(e) => setFormData({ ...formData, nameAgent: e.target.value })} placeholder="VD: Đại lý Minh Khang" />
                                </div>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Họ và tên *</label>
                                    <Input value={formData.firstName} onChange={(e) => setFormData({ ...formData, firstName: e.target.value })} placeholder="Nguyễn Văn A" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Số điện thoại</label>
                                    <Input value={formData.phone} onChange={(e) => setFormData({ ...formData, phone: e.target.value })} placeholder="0912345678" />
                                </div>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Tỉnh/Thành phố</label>
                                    <select value={formData.provinceId ?? ''} onChange={(e) => setFormData({ ...formData, provinceId: e.target.value ? Number(e.target.value) : null })}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500">
                                        <option value="">-- Chọn tỉnh --</option>
                                        {provinces.map(p => (<option key={p.id} value={p.id}>{p.name}</option>))}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Trạng thái</label>
                                    <select value={formData.status} onChange={(e) => setFormData({ ...formData, status: Number(e.target.value) })}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500">
                                        {STATUS_OPTIONS.map(opt => (<option key={opt.value} value={opt.value}>{opt.label}</option>))}
                                    </select>
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Địa chỉ</label>
                                <Input value={formData.address} onChange={(e) => setFormData({ ...formData, address: e.target.value })} placeholder="Số nhà, đường, phường..." />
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
