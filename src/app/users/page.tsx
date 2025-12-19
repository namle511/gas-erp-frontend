'use client';

import { useState, useEffect } from 'react';
import { usersApi, provincesApi, rolesApi, districtsApi, wardsApi, userProfilesApi } from '@/lib/api';
import { Button, Input, Select } from '@/components/ui';
import { Plus, Search, Edit, Trash2, X, Save, ChevronDown, ChevronUp } from 'lucide-react';
import { STATUS_LABELS, STATUS_OPTIONS, USER_STATUS_OPTIONS } from '@/lib/utils';
import { useAuth } from '@/contexts/AuthContext';

interface User {
    id: number;
    username: string;
    email: string;
    firstName: string;
    lastName: string;
    phone: string;
    address: string;
    roleId: number;
    roleName: string;
    status: number;
    provinceId: number;
    parentId: number;
    parentName: string | null;
    dateBeginJob: string | null;
    leaveDate: string | null;
    createdByName: string | null;
}

interface Role { id: number; name: string; }
interface Province { id: number; name: string; }
interface DropdownOption { value: number; label: string; }

interface UserFormData {
    username: string;
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    phone: string;
    address: string;
    streetName: string;
    roleId: number | null;
    status: number;
    provinceId: number | null;
    districtId: number | null;
    wardId: number | null;
}

interface ProfileFormData {
    idNumber: string;
    idProvince: number | null;
    idCreatedDate: string;
    countryId: number;
    typeNation: number | null;
    typeReligion: number | null;
    typeEducation: number | null;
    statusMarital: number | null;
    dateBeginJob: string;
    contractType: number | null;
    contractBegin: string;
    contractEnd: string;
    positionWork: number | null;
    positionRoom: number | null;
    leaveDate: string;
    baseSalary: string;
    bankId: number | null;
    bankNo: string;
    bankBranch: string;
    socialInsuranceNo: string;
    taxNo: string;
    salaryMethod: number | null;
}

const defaultFormData: UserFormData = {
    username: '', email: '', password: '', firstName: '', lastName: '',
    phone: '', address: '', streetName: '', roleId: null, status: 1,
    provinceId: null, districtId: null, wardId: null,
};

const defaultProfileData: ProfileFormData = {
    idNumber: '', idProvince: null, idCreatedDate: '', countryId: 1,
    typeNation: null, typeReligion: null, typeEducation: null, statusMarital: null,
    dateBeginJob: '', contractType: null, contractBegin: '', contractEnd: '',
    positionWork: null, positionRoom: null, leaveDate: '',
    baseSalary: '', bankId: null, bankNo: '', bankBranch: '',
    socialInsuranceNo: '', taxNo: '', salaryMethod: null,
};

// Format number with commas
const formatCurrency = (value: string): string => {
    const num = value.replace(/[^0-9]/g, '');
    return num ? parseInt(num).toLocaleString('vi-VN') : '';
};
const parseCurrency = (value: string): string => value.replace(/[^0-9]/g, '');

export default function UsersPage() {
    const [users, setUsers] = useState<User[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState('1');
    const [meta, setMeta] = useState({ total: 0, page: 1, limit: 20, totalPages: 0 });
    const [roles, setRoles] = useState<Role[]>([]);
    const [provinces, setProvinces] = useState<Province[]>([]);
    const [districts, setDistricts] = useState<any[]>([]);
    const [wards, setWards] = useState<any[]>([]);

    // Profile dropdowns
    const [profileDropdowns, setProfileDropdowns] = useState<any>({});

    // Modal state
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingId, setEditingId] = useState<number | null>(null);
    const [formData, setFormData] = useState<UserFormData>(defaultFormData);
    const [profileData, setProfileData] = useState<ProfileFormData>(defaultProfileData);
    const [saving, setSaving] = useState(false);
    const [rawData, setRawData] = useState<any>(null);
    const [showRawData, setShowRawData] = useState(false);
    const { user: currentUser } = useAuth();

    useEffect(() => {
        loadUsers();
        loadRoles();
        loadProvinces();
        loadProfileDropdowns();
    }, []);

    const loadUsers = async (page = 1) => {
        setLoading(true);
        try {
            const params: Record<string, string> = { page: String(page), limit: '20' };
            if (search) params.search = search;
            if (statusFilter) params.status = statusFilter;
            const { data } = await usersApi.getAll(params);
            setUsers(data.data || []);
            setMeta(data.meta || { total: 0, page: 1, limit: 20, totalPages: 0 });
        } catch (err) { console.error('Error:', err); }
        finally { setLoading(false); }
    };

    const loadRoles = async () => {
        try {
            const { data } = await rolesApi.getAll({ status: '1' });
            const mappedRoles = (data.data || []).map((r: any) => ({ id: r.id, name: r.roleName }));
            setRoles(mappedRoles);
        } catch (err) { console.error('Error loading roles:', err); }
    };

    const loadProvinces = async () => {
        try {
            const { data } = await provincesApi.getDropdown();
            setProvinces(data || []);
        } catch (err) { console.error('Error:', err); }
    };

    const loadProfileDropdowns = async () => {
        try {
            const { data } = await userProfilesApi.getDropdowns();
            setProfileDropdowns(data || {});
        } catch (err) { console.error('Error:', err); }
    };

    const handlePageChange = (page: number) => { loadUsers(page); };

    const openCreateModal = () => {
        setEditingId(null);
        setFormData(defaultFormData);
        setProfileData(defaultProfileData);
        setDistricts([]);
        setWards([]);
        setIsModalOpen(true);
    };

    const openEditModal = async (id: number) => {
        try {
            const { data } = await usersApi.getOne(id);
            setEditingId(id);
            setRawData(data);
            setShowRawData(false);

            if (data.provinceId) {
                const distRes = await districtsApi.getByProvince(data.provinceId);
                setDistricts(distRes.data || []);
            }
            if (data.districtId) {
                const wardRes = await wardsApi.getByDistrict(data.districtId);
                setWards(wardRes.data || []);
            }

            setFormData({
                username: data.username || '', email: data.email || '', password: '',
                firstName: data.firstName || '', lastName: data.lastName || '',
                phone: data.phone || '', address: data.address || '',
                streetName: data.street?.name || '', roleId: data.roleId || null,
                status: data.status ?? 1, provinceId: data.provinceId || null,
                districtId: data.districtId || null, wardId: data.wardId || null,
            });

            // Load profile data if exists
            const p = data.profile;
            if (p) {
                setProfileData({
                    idNumber: p.idNumber || '', idProvince: p.idProvince || null,
                    idCreatedDate: p.idCreatedDate?.split('T')[0] || '', countryId: p.countryId || 1,
                    typeNation: p.typeNation || null, typeReligion: p.typeReligion || null,
                    typeEducation: p.typeEducation || null, statusMarital: p.statusMarital || null,
                    dateBeginJob: p.dateBeginJob?.split('T')[0] || '', contractType: p.contractType || null,
                    contractBegin: p.contractBegin?.split('T')[0] || '', contractEnd: p.contractEnd?.split('T')[0] || '',
                    positionWork: p.positionWork || null, positionRoom: p.positionRoom || null,
                    leaveDate: p.leaveDate?.split('T')[0] || '',
                    baseSalary: p.baseSalary ? formatCurrency(p.baseSalary.toString()) : '',
                    bankId: p.bankId || null, bankNo: p.bankNo || '', bankBranch: p.bankBranch || '',
                    socialInsuranceNo: p.socialInsuranceNo || '', taxNo: p.taxNo || '',
                    salaryMethod: p.salaryMethod || null,
                });
            } else {
                setProfileData(defaultProfileData);
            }
            setIsModalOpen(true);
        } catch (err) { console.error('Error:', err); alert('Không thể tải thông tin'); }
    };

    const handleSave = async () => {
        if (!formData.username.trim()) { alert('Vui lòng nhập tên đăng nhập'); return; }
        if (!formData.email.trim()) { alert('Vui lòng nhập email'); return; }
        if (!editingId && !formData.password.trim()) { alert('Vui lòng nhập mật khẩu'); return; }
        if (!formData.firstName.trim()) { alert('Vui lòng nhập họ tên'); return; }
        if (!formData.roleId) { alert('Vui lòng chọn vai trò'); return; }

        setSaving(true);
        try {
            // Build profile object for nested sending
            const profilePayload: any = {
                idNumber: profileData.idNumber || undefined,
                idProvince: profileData.idProvince || undefined,
                idCreatedDate: profileData.idCreatedDate || undefined,
                countryId: profileData.countryId || undefined,
                typeNation: profileData.typeNation || undefined,
                typeReligion: profileData.typeReligion || undefined,
                typeEducation: profileData.typeEducation || undefined,
                statusMarital: profileData.statusMarital || undefined,
                dateBeginJob: profileData.dateBeginJob || undefined,
                contractType: profileData.contractType || undefined,
                contractBegin: profileData.contractBegin || undefined,
                contractEnd: profileData.contractEnd || undefined,
                positionWork: profileData.positionWork || undefined,
                positionRoom: profileData.positionRoom || undefined,
                leaveDate: profileData.leaveDate || undefined,
                baseSalary: profileData.baseSalary ? parseFloat(parseCurrency(profileData.baseSalary)) : undefined,
                bankNo: profileData.bankNo || undefined,
                bankBranch: profileData.bankBranch || undefined,
                socialInsuranceNo: profileData.socialInsuranceNo || undefined,
                taxNo: profileData.taxNo || undefined,
                salaryMethod: profileData.salaryMethod || undefined,
            };

            const payload: any = {
                username: formData.username,
                email: formData.email,
                firstName: formData.firstName,
                lastName: formData.lastName,
                phone: formData.phone,
                address: formData.address,
                roleId: formData.roleId,
                status: formData.status,
                provinceId: formData.provinceId || undefined,
                districtId: formData.districtId || undefined,
                wardId: formData.wardId || undefined,
                profile: profilePayload, // Include profile data
            };
            if (formData.password) payload.password = formData.password;

            if (editingId) {
                await usersApi.update(editingId, payload);
            } else {
                await usersApi.create(payload);
            }
            setIsModalOpen(false);
            loadUsers(meta.page);
        } catch (err: any) {
            console.error('Error:', err);
            alert(err.response?.data?.message || 'Lỗi khi lưu');
        }
        finally { setSaving(false); }
    };

    const handleDelete = async (id: number) => {
        if (!confirm('Bạn có chắc chắn muốn xóa nhân sự này?')) return;
        try {
            await usersApi.delete(id);
            loadUsers(meta.page);
        } catch (err) { console.error('Error:', err); alert('Lỗi khi xóa'); }
    };

    // Helper for profile selects
    const renderProfileSelect = (label: string, value: any, onChange: (v: any) => void, options: DropdownOption[]) => (
        <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
            <select value={value ?? ''} onChange={(e) => onChange(e.target.value ? Number(e.target.value) : null)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500">
                <option value="">-- Chọn --</option>
                {options?.map(opt => (<option key={opt.value} value={opt.value}>{opt.label}</option>))}
            </select>
        </div>
    );

    return (
        <div>
            <div className="flex items-center justify-between mb-6">
                <div><h1 className="text-2xl font-bold text-gray-900">Quản lý nhân sự</h1><p className="text-gray-500 mt-1">Danh sách nhân viên trong hệ thống</p></div>
                <Button onClick={openCreateModal}><Plus size={18} className="mr-2" />Thêm nhân sự</Button>
            </div>

            <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 mb-6">
                <div className="flex gap-4">
                    <div className="flex-1">
                        <Input placeholder="Tìm kiếm theo tên, email..." value={search} onChange={(e) => setSearch(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && loadUsers(1)} />
                    </div>
                    <div className="w-48">
                        <Select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} options={STATUS_OPTIONS} placeholder="Tất cả trạng thái" />
                    </div>
                    <Button variant="outline" onClick={() => loadUsers(1)}><Search size={18} className="mr-2" />Tìm kiếm</Button>
                </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                <table className="w-full">
                    <thead className="bg-gray-50 border-b border-gray-100">
                        <tr>
                            <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">ID</th>
                            <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Họ tên</th>
                            <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Thông tin</th>
                            <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Vai trò</th>
                            <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Người tạo</th>
                            <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Trạng thái</th>
                            <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Thao tác</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                        {loading ? <tr><td colSpan={7} className="px-4 py-8 text-center text-gray-500">Đang tải...</td></tr>
                            : users.length === 0 ? <tr><td colSpan={7} className="px-4 py-8 text-center text-gray-500">Không có dữ liệu</td></tr>
                                : users.map((user) => (
                                    <tr key={user.id} className="hover:bg-gray-50">
                                        <td className="px-4 py-3 text-sm text-gray-900">{user.id}</td>
                                        <td className="px-4 py-3 text-sm font-medium text-gray-900">{user.firstName} {user.lastName}</td>
                                        <td className="px-4 py-3 text-sm text-gray-600">
                                            <div className="space-y-0.5">
                                                {user.email && <div className="text-gray-900">{user.email}</div>}
                                                {user.phone && <div className="text-gray-500">{user.phone}</div>}
                                                {user.dateBeginJob && <div className="text-xs text-green-600">📅 Vào làm: {new Date(user.dateBeginJob).toLocaleDateString('vi-VN')}</div>}
                                                {user.status === 0 && user.leaveDate && <div className="text-xs text-red-600">🚪 Nghỉ việc: {new Date(user.leaveDate).toLocaleDateString('vi-VN')}</div>}
                                                {user.parentName && <div className="text-xs text-blue-600">📍 {user.parentName}</div>}
                                            </div>
                                        </td>
                                        <td className="px-4 py-3 text-sm"><span className="px-2 py-1 rounded-full text-xs bg-blue-100 text-blue-700">{user.roleName}</span></td>
                                        <td className="px-4 py-3 text-sm text-gray-600">{user.createdByName || '-'}</td>
                                        <td className="px-4 py-3 text-sm"><span className={`px-2 py-1 rounded-full text-xs ${user.status === 1 ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>{STATUS_LABELS[user.status]}</span></td>
                                        <td className="px-4 py-3 text-sm">
                                            <div className="flex gap-2">
                                                <button onClick={() => openEditModal(user.id)} className="p-1.5 hover:bg-gray-100 rounded-lg"><Edit size={16} className="text-gray-500" /></button>
                                                <button onClick={() => handleDelete(user.id)} className="p-1.5 hover:bg-red-50 rounded-lg"><Trash2 size={16} className="text-red-500" /></button>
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

            {/* Modal Form - User + Profile Combined */}
            {isModalOpen && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-xl shadow-xl w-full max-w-3xl max-h-[90vh] overflow-hidden flex flex-col">
                        <div className="flex items-center justify-between p-4 border-b border-gray-100">
                            <h2 className="text-lg font-semibold text-gray-900">{editingId ? 'Sửa nhân sự' : 'Thêm nhân sự mới'}</h2>
                            <button onClick={() => setIsModalOpen(false)} className="p-2 hover:bg-gray-100 rounded-lg"><X size={20} /></button>
                        </div>
                        <div className="p-4 overflow-y-auto flex-1 space-y-4">
                            {/* User Info Section */}
                            <h3 className="text-base font-semibold text-gray-900 border-b pb-2">👤 Thông tin tài khoản</h3>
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
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Vai trò *</label>
                                    <select value={formData.roleId ?? ''} onChange={(e) => setFormData({ ...formData, roleId: e.target.value ? Number(e.target.value) : null })}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500">
                                        <option value="">-- Chọn vai trò --</option>
                                        {roles.map(r => (<option key={r.id} value={r.id}>{r.name}</option>))}
                                    </select>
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
                            <div className="grid grid-cols-3 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Tỉnh/Thành phố</label>
                                    <select value={formData.provinceId ?? ''} onChange={async (e) => {
                                        const pId = e.target.value ? Number(e.target.value) : null;
                                        setFormData({ ...formData, provinceId: pId, districtId: null, wardId: null });
                                        setDistricts([]); setWards([]);
                                        if (pId) {
                                            const res = await districtsApi.getByProvince(pId);
                                            setDistricts(res.data || []);
                                        }
                                    }}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500">
                                        <option value="">-- Chọn tỉnh --</option>
                                        {provinces.map(p => (<option key={p.id} value={p.id}>{p.name}</option>))}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Quận/Huyện</label>
                                    <select value={formData.districtId ?? ''} onChange={async (e) => {
                                        const dId = e.target.value ? Number(e.target.value) : null;
                                        setFormData({ ...formData, districtId: dId, wardId: null });
                                        setWards([]);
                                        if (dId) {
                                            const res = await wardsApi.getByDistrict(dId);
                                            setWards(res.data || []);
                                        }
                                    }}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500">
                                        <option value="">-- Chọn quận/huyện --</option>
                                        {districts.map((d: any) => (<option key={d.id} value={d.id}>{d.name}</option>))}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Phường/Xã</label>
                                    <select value={formData.wardId ?? ''} onChange={(e) => setFormData({ ...formData, wardId: e.target.value ? Number(e.target.value) : null })}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500">
                                        <option value="">-- Chọn phường/xã --</option>
                                        {wards.map((w: any) => (<option key={w.id} value={w.id}>{w.name}</option>))}
                                    </select>
                                </div>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Địa chỉ chi tiết</label>
                                    <Input value={formData.address} onChange={(e) => setFormData({ ...formData, address: e.target.value })} placeholder="Số nhà, tên đường..." />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Trạng thái</label>
                                    <select value={formData.status} onChange={(e) => setFormData({ ...formData, status: Number(e.target.value) })}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500">
                                        {USER_STATUS_OPTIONS.map(opt => (<option key={opt.value} value={opt.value}>{opt.label}</option>))}
                                    </select>
                                </div>
                            </div>

                            {/* Profile Section - Personal Info */}
                            <h3 className="text-base font-semibold text-blue-600 border-b border-blue-100 pb-2 mt-6">📋 Thông tin cá nhân</h3>
                            <div className="grid grid-cols-3 gap-3">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Số CMND/CCCD</label>
                                    <Input value={profileData.idNumber} onChange={(e) => setProfileData({ ...profileData, idNumber: e.target.value })} placeholder="0123456789" />
                                </div>
                                {renderProfileSelect('Nơi cấp', profileData.idProvince, (v) => setProfileData({ ...profileData, idProvince: v }), provinces.map(p => ({ value: p.id, label: p.name })))}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Ngày cấp</label>
                                    <Input type="date" value={profileData.idCreatedDate} onChange={(e) => setProfileData({ ...profileData, idCreatedDate: e.target.value })} />
                                </div>
                            </div>
                            <div className="grid grid-cols-4 gap-3">
                                {renderProfileSelect('Quốc gia', profileData.countryId, (v) => setProfileData({ ...profileData, countryId: v }), profileDropdowns.countries || [])}
                                {renderProfileSelect('Dân tộc', profileData.typeNation, (v) => setProfileData({ ...profileData, typeNation: v }), profileDropdowns.nations || [])}
                                {renderProfileSelect('Tôn giáo', profileData.typeReligion, (v) => setProfileData({ ...profileData, typeReligion: v }), profileDropdowns.religions || [])}
                                {renderProfileSelect('Học vấn', profileData.typeEducation, (v) => setProfileData({ ...profileData, typeEducation: v }), profileDropdowns.educations || [])}
                            </div>
                            <div className="grid grid-cols-4 gap-3">
                                {renderProfileSelect('Hôn nhân', profileData.statusMarital, (v) => setProfileData({ ...profileData, statusMarital: v }), profileDropdowns.maritals || [])}
                            </div>

                            {/* Profile Section - Work Info */}
                            <h3 className="text-base font-semibold text-green-600 border-b border-green-100 pb-2 mt-6">💼 Thông tin công việc</h3>
                            <div className="grid grid-cols-3 gap-3">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Ngày vào làm</label>
                                    <Input type="date" value={profileData.dateBeginJob} onChange={(e) => setProfileData({ ...profileData, dateBeginJob: e.target.value })} />
                                </div>
                                {renderProfileSelect('Loại hợp đồng', profileData.contractType, (v) => setProfileData({ ...profileData, contractType: v }), profileDropdowns.contractTypes || [])}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Ngày ký HĐ</label>
                                    <Input type="date" value={profileData.contractBegin} onChange={(e) => setProfileData({ ...profileData, contractBegin: e.target.value })} />
                                </div>
                            </div>
                            <div className="grid grid-cols-3 gap-3">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Ngày kết thúc HĐ</label>
                                    <Input type="date" value={profileData.contractEnd} onChange={(e) => setProfileData({ ...profileData, contractEnd: e.target.value })} />
                                </div>
                                {renderProfileSelect('Bộ phận làm việc', profileData.positionWork, (v) => setProfileData({ ...profileData, positionWork: v }), profileDropdowns.workRooms || [])}
                                {renderProfileSelect('Chức vụ', profileData.positionRoom, (v) => setProfileData({ ...profileData, positionRoom: v }), profileDropdowns.positionRooms || [])}
                            </div>

                            {/* Profile Section - Financial Info */}
                            <h3 className="text-base font-semibold text-orange-600 border-b border-orange-100 pb-2 mt-6">💰 Thông tin tài chính</h3>
                            <div className="grid grid-cols-3 gap-3">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Lương cơ bản</label>
                                    <Input value={profileData.baseSalary} onChange={(e) => setProfileData({ ...profileData, baseSalary: formatCurrency(e.target.value) })} placeholder="0" />
                                </div>
                                {renderProfileSelect('Hình thức trả lương', profileData.salaryMethod, (v) => setProfileData({ ...profileData, salaryMethod: v }), profileDropdowns.salaryMethods || [])}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Số TK ngân hàng</label>
                                    <Input value={profileData.bankNo} onChange={(e) => setProfileData({ ...profileData, bankNo: e.target.value })} placeholder="1234567890" />
                                </div>
                            </div>
                            <div className="grid grid-cols-3 gap-3">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Chi nhánh NH</label>
                                    <Input value={profileData.bankBranch} onChange={(e) => setProfileData({ ...profileData, bankBranch: e.target.value })} placeholder="Chi nhánh..." />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Số BHXH</label>
                                    <Input value={profileData.socialInsuranceNo} onChange={(e) => setProfileData({ ...profileData, socialInsuranceNo: e.target.value })} placeholder="BHXH..." />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Mã số thuế</label>
                                    <Input value={profileData.taxNo} onChange={(e) => setProfileData({ ...profileData, taxNo: e.target.value })} placeholder="MST..." />
                                </div>
                            </div>

                            {/* Admin Debug Panel */}
                            {currentUser?.roleId === 2 && editingId && rawData && (
                                <div className="mt-4 border border-orange-200 rounded-lg overflow-hidden">
                                    <button type="button" onClick={() => setShowRawData(!showRawData)}
                                        className="w-full px-4 py-2 bg-orange-50 text-orange-700 text-sm font-medium flex items-center justify-between hover:bg-orange-100">
                                        <span>⚠ [ADMIN] Thông tin raw từ database</span>
                                        {showRawData ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                                    </button>
                                    {showRawData && (
                                        <pre className="p-4 bg-gray-900 text-green-400 text-xs overflow-x-auto max-h-60">
                                            {JSON.stringify(rawData, null, 2)}
                                        </pre>
                                    )}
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
