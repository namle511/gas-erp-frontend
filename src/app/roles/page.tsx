'use client';

import { useState, useEffect } from 'react';
import { rolesApi } from '@/lib/api';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Plus, Search, Edit, Trash2, X } from 'lucide-react';
import { STATUS_LABELS, STATUS_OPTIONS } from '@/lib/utils';

interface Role {
    id: number;
    roleName: string;
    roleShortName: string;
    applicationId: number;
    status: number;
}

interface RoleFormData {
    roleName: string;
    roleShortName: string;
    applicationId: number;
    status: number;
}

const defaultFormData: RoleFormData = {
    roleName: '',
    roleShortName: '',
    applicationId: 1,
    status: 1,
};

export default function RolesPage() {
    const [roles, setRoles] = useState<Role[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState('1');
    const [meta, setMeta] = useState({ total: 0, page: 1, limit: 50, totalPages: 0 });

    // Modal state
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingId, setEditingId] = useState<number | null>(null);
    const [formData, setFormData] = useState<RoleFormData>(defaultFormData);
    const [saving, setSaving] = useState(false);

    const loadRoles = async (page = 1) => {
        setLoading(true);
        try {
            const params: Record<string, string> = { page: String(page), limit: String(meta.limit) };
            if (search) params.search = search;
            if (statusFilter) params.status = statusFilter;
            const { data } = await rolesApi.getAll(params);
            setRoles(data.data || []);
            setMeta(data.meta || { total: 0, page: 1, limit: 50, totalPages: 0 });
        } catch (err) { console.error('Error:', err); }
        finally { setLoading(false); }
    };

    useEffect(() => { loadRoles(); }, []);

    const handlePageChange = (page: number) => { loadRoles(page); };

    const openCreateModal = () => {
        setEditingId(null);
        setFormData(defaultFormData);
        setIsModalOpen(true);
    };

    const openEditModal = async (id: number) => {
        try {
            const { data } = await rolesApi.getOne(id);
            setEditingId(id);
            setFormData({
                roleName: data.roleName || '',
                roleShortName: data.roleShortName || '',
                applicationId: data.applicationId ?? 1,
                status: data.status ?? 1,
            });
            setIsModalOpen(true);
        } catch (err) {
            console.error('Error:', err);
            alert('Không thể tải thông tin vai trò');
        }
    };

    const handleSave = async () => {
        if (!formData.roleName.trim()) { alert('Vui lòng nhập tên vai trò'); return; }
        setSaving(true);
        try {
            if (editingId) {
                await rolesApi.update(editingId, formData);
            } else {
                await rolesApi.create(formData);
            }
            setIsModalOpen(false);
            loadRoles(meta.page);
        } catch (err: any) {
            console.error('Error:', err);
            alert(err.response?.data?.message || 'Lỗi khi lưu');
        }
        finally { setSaving(false); }
    };

    const handleDelete = async (id: number) => {
        if (!confirm('Bạn có chắc muốn vô hiệu hóa vai trò này?')) return;
        try {
            await rolesApi.delete(id);
            loadRoles(meta.page);
        } catch (err) {
            console.error('Error:', err);
            alert('Lỗi khi xóa');
        }
    };

    return (
        <div>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                <div>
                    <h1 className="text-xl sm:text-2xl font-bold text-gray-900">Quản lý Loại tài khoản</h1>
                    <p className="text-gray-500 mt-1 text-sm">Danh sách vai trò trong hệ thống</p>
                </div>
                <Button onClick={openCreateModal} className="w-full sm:w-auto">
                    <Plus size={18} className="mr-2" />Thêm vai trò
                </Button>
            </div>

            <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 mb-6">
                <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
                    <div className="flex-1">
                        <Input placeholder="Tìm kiếm theo tên..." value={search} onChange={(e) => setSearch(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && loadRoles(1)} />
                    </div>
                    <div className="flex gap-2 sm:gap-4">
                        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}
                            className="flex-1 sm:flex-none px-3 py-2 border border-gray-300 rounded-lg text-sm text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500">
                            <option value="">Tất cả trạng thái</option>
                            {STATUS_OPTIONS.map(opt => (<option key={opt.value} value={opt.value}>{opt.label}</option>))}
                        </select>
                        <Button variant="outline" onClick={() => loadRoles(1)} className="whitespace-nowrap">
                            <Search size={18} className="mr-2 hidden sm:inline" />Tìm
                        </Button>
                    </div>
                </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full min-w-[600px]">
                        <thead className="bg-gray-50 border-b border-gray-100">
                            <tr>
                                <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">ID</th>
                                <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Tên vai trò</th>
                                <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Tên ngắn</th>
                                <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Trạng thái</th>
                                <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Thao tác</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {loading ? <tr><td colSpan={5} className="px-4 py-8 text-center text-gray-500">Đang tải...</td></tr>
                                : roles.length === 0 ? <tr><td colSpan={5} className="px-4 py-8 text-center text-gray-500">Không có dữ liệu</td></tr>
                                    : roles.map((r) => (
                                        <tr key={r.id} className="hover:bg-gray-50">
                                            <td className="px-4 py-3 text-sm text-gray-900">{r.id}</td>
                                            <td className="px-4 py-3 text-sm font-medium text-gray-900">{r.roleName}</td>
                                            <td className="px-4 py-3 text-sm text-gray-600">{r.roleShortName || '-'}</td>
                                            <td className="px-4 py-3 text-sm"><span className={`px-2 py-1 rounded-full text-xs whitespace-nowrap ${r.status === 1 ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>{STATUS_LABELS[r.status]}</span></td>
                                            <td className="px-4 py-3 text-sm">
                                                <div className="flex gap-2">
                                                    <button onClick={() => openEditModal(r.id)} className="p-1.5 hover:bg-gray-100 rounded-lg"><Edit size={16} className="text-gray-500" /></button>
                                                    <button onClick={() => handleDelete(r.id)} className="p-1.5 hover:bg-red-50 rounded-lg"><Trash2 size={16} className="text-red-500" /></button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                        </tbody>
                    </table>
                </div>
                {meta.totalPages > 1 && (
                    <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-4 py-3 border-t border-gray-100">
                        <div className="text-sm text-gray-500 whitespace-nowrap">
                            Trang {meta.page}/{meta.totalPages} ({meta.total} kết quả)
                        </div>
                        <div className="flex gap-1 flex-wrap justify-center">
                            <button onClick={() => handlePageChange(meta.page - 1)} disabled={meta.page <= 1} className="px-3 py-1.5 text-sm text-gray-700 border border-gray-300 rounded-lg disabled:opacity-50 hover:bg-gray-50">←</button>
                            {Array.from({ length: Math.min(5, meta.totalPages) }, (_, i) => {
                                let pageNum = i + 1;
                                if (meta.totalPages > 5) {
                                    if (meta.page <= 3) pageNum = i + 1;
                                    else if (meta.page >= meta.totalPages - 2) pageNum = meta.totalPages - 4 + i;
                                    else pageNum = meta.page - 2 + i;
                                }
                                return (<button key={pageNum} onClick={() => handlePageChange(pageNum)} className={`px-3 py-1.5 text-sm border rounded-lg min-w-[40px] ${meta.page === pageNum ? 'bg-blue-600 text-white border-blue-600' : 'text-gray-700 border-gray-300 hover:bg-gray-50'}`}>{pageNum}</button>);
                            })}
                            <button onClick={() => handlePageChange(meta.page + 1)} disabled={meta.page >= meta.totalPages} className="px-3 py-1.5 text-sm text-gray-700 border border-gray-300 rounded-lg disabled:opacity-50 hover:bg-gray-50">→</button>
                        </div>
                    </div>
                )}
            </div>

            {/* Modal Form */}
            {isModalOpen && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-0 sm:p-4">
                    <div className="bg-white sm:rounded-xl shadow-xl w-full sm:max-w-lg h-full sm:h-auto sm:max-h-[90vh] overflow-hidden flex flex-col">
                        <div className="flex items-center justify-between p-4 border-b border-gray-100">
                            <h2 className="text-lg font-semibold text-gray-900">{editingId ? 'Sửa vai trò' : 'Thêm vai trò mới'}</h2>
                            <button onClick={() => setIsModalOpen(false)} className="p-2 hover:bg-gray-100 rounded-lg"><X size={20} /></button>
                        </div>
                        <div className="p-4 overflow-y-auto flex-1 space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Tên vai trò *</label>
                                <Input value={formData.roleName} onChange={(e) => setFormData({ ...formData, roleName: e.target.value })} placeholder="Ví dụ: Quản trị viên" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Tên ngắn</label>
                                <Input value={formData.roleShortName} onChange={(e) => setFormData({ ...formData, roleShortName: e.target.value })} placeholder="Ví dụ: admin" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Trạng thái</label>
                                <select value={formData.status} onChange={(e) => setFormData({ ...formData, status: Number(e.target.value) })}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500">
                                    {STATUS_OPTIONS.map(opt => (<option key={opt.value} value={opt.value}>{opt.label}</option>))}
                                </select>
                            </div>
                        </div>
                        <div className="flex justify-end gap-3 p-4 border-t border-gray-100">
                            <Button variant="outline" onClick={() => setIsModalOpen(false)}>Hủy</Button>
                            <Button onClick={handleSave} disabled={saving}>{saving ? 'Đang lưu...' : 'Lưu'}</Button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
