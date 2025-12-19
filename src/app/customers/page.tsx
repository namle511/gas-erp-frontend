'use client';

import { useState, useEffect } from 'react';
import { customersApi, provincesApi, districtsApi, wardsApi, streetsApi, agentsApi } from '@/lib/api';
import { Button, Input } from '@/components/ui';
import { Plus, Search, Edit, Trash2, X, Save, ChevronDown, ChevronUp } from 'lucide-react';
import { CUSTOMER_TYPE_LABELS, CUSTOMER_TYPE_OPTIONS, STATUS_LABELS, STATUS_OPTIONS } from '@/lib/utils';
import { useAuth } from '@/contexts/AuthContext';

const ROLE_ADMIN = 2;

interface Customer {
    id: number;
    firstName: string;
    lastName: string;
    codeBusiness: string;
    phone: string;
    email: string;
    address: string;
    houseNumbers: string;
    isMaintain: number;
    status: number;
    provinceId: number;
    districtId: number;
    wardId: number;
    streetId: number;
    agentId: number;
    saleId: number;
    paymentDay: number;
    province?: { name: string };
    agent?: { firstName: string; nameAgent: string };
    sale?: { firstName: string };
}

interface Province { id: number; name: string; }
interface District { id: number; name: string; }
interface Ward { id: number; name: string; }
interface Street { id: number; name: string; }
interface Agent { id: number; firstName: string; nameAgent: string; }

interface CustomerFormData {
    firstName: string;
    lastName: string;
    phone: string;
    email: string;
    houseNumbers: string;
    isMaintain: number;
    status: number;
    provinceId: number | null;
    districtId: number | null;
    wardId: number | null;
    streetId: number | null;
    agentId: number | null;
    paymentDay: number | null;
}

const defaultFormData: CustomerFormData = {
    firstName: '',
    lastName: '',
    phone: '',
    email: '',
    houseNumbers: '',
    isMaintain: 1,
    status: 1,
    provinceId: null,
    districtId: null,
    wardId: null,
    streetId: null,
    agentId: null,
    paymentDay: null,
};

export default function CustomersPage() {
    const { user } = useAuth();
    const isAdmin = user?.roleId === ROLE_ADMIN;

    const [customers, setCustomers] = useState<Customer[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState('1');
    const [meta, setMeta] = useState({ total: 0, page: 1, limit: 20, totalPages: 0 });

    // Address dropdowns
    const [provinces, setProvinces] = useState<Province[]>([]);
    const [districts, setDistricts] = useState<District[]>([]);
    const [wards, setWards] = useState<Ward[]>([]);
    const [streets, setStreets] = useState<Street[]>([]);
    const [agents, setAgents] = useState<Agent[]>([]);

    // Modal state
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingId, setEditingId] = useState<number | null>(null);
    const [formData, setFormData] = useState<CustomerFormData>(defaultFormData);
    const [saving, setSaving] = useState(false);
    const [rawData, setRawData] = useState<any>(null);
    const [showRawData, setShowRawData] = useState(false);

    useEffect(() => {
        loadCustomers();
        loadProvinces();
        loadAgents();
    }, []);

    // Load districts when province changes
    useEffect(() => {
        if (formData.provinceId) {
            loadDistricts(formData.provinceId);
        } else {
            setDistricts([]);
            setFormData(prev => ({ ...prev, districtId: null, wardId: null, streetId: null }));
        }
    }, [formData.provinceId]);

    // Load wards when district changes
    useEffect(() => {
        if (formData.districtId) {
            loadWards(formData.districtId);
            loadStreets(formData.districtId);
        } else {
            setWards([]);
            setStreets([]);
            setFormData(prev => ({ ...prev, wardId: null, streetId: null }));
        }
    }, [formData.districtId]);

    const loadCustomers = async (page = 1) => {
        setLoading(true);
        try {
            const params: Record<string, string> = { page: String(page), limit: '20' };
            if (search) params.search = search;
            if (statusFilter) params.status = statusFilter;
            const { data } = await customersApi.getAll(params);
            setCustomers(data.data || []);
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

    const loadDistricts = async (provinceId: number) => {
        try {
            const { data } = await districtsApi.getByProvince(provinceId);
            setDistricts(data || []);
        } catch (err) { console.error('Error:', err); setDistricts([]); }
    };

    const loadWards = async (districtId: number) => {
        try {
            const { data } = await wardsApi.getByDistrict(districtId);
            setWards(data || []);
        } catch (err) { console.error('Error:', err); setWards([]); }
    };

    const loadStreets = async (districtId: number) => {
        try {
            const { data } = await streetsApi.getAll({ districtId: String(districtId), limit: '500' });
            setStreets(data.data || []);
        } catch (err) { console.error('Error:', err); setStreets([]); }
    };

    const loadAgents = async () => {
        try {
            const { data } = await agentsApi.getAll({ limit: '500', status: '1' });
            setAgents(data.data || []);
        } catch (err) { console.error('Error:', err); }
    };

    const handlePageChange = (page: number) => { loadCustomers(page); };

    const openCreateModal = () => {
        setEditingId(null);
        setFormData(defaultFormData);
        setDistricts([]);
        setWards([]);
        setStreets([]);
        setRawData(null);
        setShowRawData(false);
        setIsModalOpen(true);
    };

    const openEditModal = async (id: number) => {
        try {
            const { data } = await customersApi.getOne(id);

            // Load cascading data if needed
            if (data.provinceId) {
                await loadDistricts(data.provinceId);
            }
            if (data.districtId) {
                await loadWards(data.districtId);
                await loadStreets(data.districtId);
            }

            // Store raw data for admin view
            if (isAdmin) {
                setRawData(data);
            }

            setEditingId(id);
            setFormData({
                firstName: data.firstName || '',
                lastName: data.lastName || '',
                phone: data.phone || '',
                email: data.email || '',
                houseNumbers: data.houseNumbers || '',
                isMaintain: data.isMaintain ?? 1,
                status: data.status ?? 1,
                provinceId: data.provinceId || null,
                districtId: data.districtId || null,
                wardId: data.wardId || null,
                streetId: data.streetId || null,
                agentId: data.agentId || null,
                paymentDay: data.paymentDay || null,
            });
            setIsModalOpen(true);
        } catch (err) { console.error('Error:', err); alert('Không thể tải thông tin'); }
    };

    const handleProvinceChange = (provinceId: number | null) => {
        setFormData(prev => ({
            ...prev,
            provinceId,
            districtId: null,
            wardId: null,
            streetId: null,
        }));
    };

    const handleDistrictChange = (districtId: number | null) => {
        setFormData(prev => ({
            ...prev,
            districtId,
            wardId: null,
            streetId: null,
        }));
    };

    const handleSave = async () => {
        if (!formData.firstName.trim()) { alert('Vui lòng nhập tên khách hàng'); return; }
        setSaving(true);
        try {
            const payload = {
                ...formData,
                provinceId: formData.provinceId || undefined,
                districtId: formData.districtId || undefined,
                wardId: formData.wardId || undefined,
                streetId: formData.streetId || undefined,
                agentId: formData.agentId || undefined,
                paymentDay: formData.paymentDay || undefined,
            };
            if (editingId) {
                await customersApi.update(editingId, payload);
            } else {
                await customersApi.create(payload);
            }
            setIsModalOpen(false);
            loadCustomers(meta.page);
        } catch (err: any) {
            console.error('Error:', err);
            alert(err.response?.data?.message || 'Lỗi khi lưu');
        }
        finally { setSaving(false); }
    };

    const handleDelete = async (id: number) => {
        if (!confirm('Bạn có chắc chắn muốn xóa khách hàng này?')) return;
        try {
            await customersApi.delete(id);
            loadCustomers(meta.page);
        } catch (err) { console.error('Error:', err); alert('Lỗi khi xóa'); }
    };

    return (
        <div>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                <div>
                    <h1 className="text-xl sm:text-2xl font-bold text-gray-900">Quản lý khách hàng</h1>
                    <p className="text-gray-500 mt-1 text-sm">Danh sách khách hàng trong hệ thống</p>
                </div>
                <Button onClick={openCreateModal} className="w-full sm:w-auto">
                    <Plus size={18} className="mr-2" />Thêm khách hàng
                </Button>
            </div>

            <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 mb-6">
                <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
                    <div className="flex-1">
                        <Input placeholder="Tìm kiếm theo tên, SĐT..." value={search} onChange={(e) => setSearch(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && loadCustomers(1)} />
                    </div>
                    <div className="flex gap-2 sm:gap-4">
                        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}
                            className="flex-1 sm:flex-none px-3 py-2 border border-gray-300 rounded-lg text-sm text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500">
                            <option value="">Tất cả trạng thái</option>
                            {STATUS_OPTIONS.map(opt => (<option key={opt.value} value={opt.value}>{opt.label}</option>))}
                        </select>
                        <Button variant="outline" onClick={() => loadCustomers(1)} className="whitespace-nowrap">
                            <Search size={18} className="mr-2 hidden sm:inline" />Tìm
                        </Button>
                    </div>
                </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full min-w-[700px]">
                        <thead className="bg-gray-50 border-b border-gray-100">
                            <tr>
                                <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">ID</th>
                                <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Tên</th>
                                <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">SĐT</th>
                                <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Đại lý</th>
                                <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Sale</th>
                                <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Loại</th>
                                <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Trạng thái</th>
                                <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Thao tác</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {loading ? <tr><td colSpan={8} className="px-4 py-8 text-center text-gray-500">Đang tải...</td></tr>
                                : customers.length === 0 ? <tr><td colSpan={8} className="px-4 py-8 text-center text-gray-500">Không có dữ liệu</td></tr>
                                    : customers.map((c) => (
                                        <tr key={c.id} className="hover:bg-gray-50">
                                            <td className="px-4 py-3 text-sm text-gray-900">{c.id}</td>
                                            <td className="px-4 py-3 text-sm font-medium text-gray-900">
                                                {c.codeBusiness && <div className="text-xs text-gray-500">{c.codeBusiness}</div>}
                                                <div>{c.firstName}</div>
                                            </td>
                                            <td className="px-4 py-3 text-sm text-gray-600">{c.phone || '-'}</td>
                                            <td className="px-4 py-3 text-sm text-gray-600">{c.agent?.firstName || c.agent?.nameAgent || '-'}</td>
                                            <td className="px-4 py-3 text-sm text-gray-600">{c.sale?.firstName || '-'}</td>
                                            <td className="px-4 py-3 text-sm"><span className="px-2 py-1 rounded-full text-xs bg-purple-100 text-purple-700 whitespace-nowrap">{CUSTOMER_TYPE_LABELS[c.isMaintain] || 'Chưa phân loại'}</span></td>
                                            <td className="px-4 py-3 text-sm"><span className={`px-2 py-1 rounded-full text-xs whitespace-nowrap ${c.status === 1 ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>{STATUS_LABELS[c.status]}</span></td>
                                            <td className="px-4 py-3 text-sm">
                                                <div className="flex gap-2">
                                                    <button onClick={() => openEditModal(c.id)} className="p-1.5 hover:bg-gray-100 rounded-lg"><Edit size={16} className="text-gray-500" /></button>
                                                    <button onClick={() => handleDelete(c.id)} className="p-1.5 hover:bg-red-50 rounded-lg"><Trash2 size={16} className="text-red-500" /></button>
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
                    <div className="bg-white sm:rounded-xl shadow-xl w-full sm:max-w-3xl h-full sm:h-auto sm:max-h-[90vh] overflow-hidden flex flex-col">
                        <div className="flex items-center justify-between p-4 border-b border-gray-100">
                            <h2 className="text-lg font-semibold text-gray-900">{editingId ? 'Sửa khách hàng' : 'Thêm khách hàng mới'}</h2>
                            <button onClick={() => setIsModalOpen(false)} className="p-2 hover:bg-gray-100 rounded-lg"><X size={20} /></button>
                        </div>
                        <div className="p-4 overflow-y-auto flex-1 space-y-4">
                            {/* Thông tin cơ bản */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Tên khách hàng *</label>
                                    <Input value={formData.firstName} onChange={(e) => setFormData({ ...formData, firstName: e.target.value })} placeholder="Nguyễn Văn A" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Số điện thoại</label>
                                    <Input value={formData.phone} onChange={(e) => setFormData({ ...formData, phone: e.target.value })} placeholder="0912345678" />
                                </div>
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                                    <Input type="email" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} placeholder="email@example.com" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Loại khách hàng</label>
                                    <select value={formData.isMaintain} onChange={(e) => setFormData({ ...formData, isMaintain: Number(e.target.value) })}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500">
                                        {CUSTOMER_TYPE_OPTIONS.map(opt => (<option key={opt.value} value={opt.value}>{opt.label}</option>))}
                                    </select>
                                </div>
                            </div>

                            {/* Địa chỉ */}
                            <div className="border-t border-gray-200 pt-4">
                                <h3 className="text-sm font-semibold text-gray-700 mb-3">Địa chỉ</h3>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Tỉnh/Thành phố</label>
                                        <select value={formData.provinceId ?? ''} onChange={(e) => handleProvinceChange(e.target.value ? Number(e.target.value) : null)}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500">
                                            <option value="">-- Chọn tỉnh --</option>
                                            {provinces.map(p => (<option key={p.id} value={p.id}>{p.name}</option>))}
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Quận/Huyện</label>
                                        <select value={formData.districtId ?? ''} onChange={(e) => handleDistrictChange(e.target.value ? Number(e.target.value) : null)}
                                            disabled={!formData.provinceId}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100 disabled:cursor-not-allowed">
                                            <option value="">-- Chọn quận/huyện --</option>
                                            {districts.map(d => (<option key={d.id} value={d.id}>{d.name}</option>))}
                                        </select>
                                    </div>
                                </div>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Phường/Xã</label>
                                        <select value={formData.wardId ?? ''} onChange={(e) => setFormData({ ...formData, wardId: e.target.value ? Number(e.target.value) : null })}
                                            disabled={!formData.districtId}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100 disabled:cursor-not-allowed">
                                            <option value="">-- Chọn phường/xã --</option>
                                            {wards.map(w => (<option key={w.id} value={w.id}>{w.name}</option>))}
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Đường</label>
                                        <select value={formData.streetId ?? ''} onChange={(e) => setFormData({ ...formData, streetId: e.target.value ? Number(e.target.value) : null })}
                                            disabled={!formData.districtId}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100 disabled:cursor-not-allowed">
                                            <option value="">-- Chọn đường --</option>
                                            {streets.map(s => (<option key={s.id} value={s.id}>{s.name}</option>))}
                                        </select>
                                    </div>
                                </div>
                                <div className="mt-4">
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Số nhà</label>
                                    <Input value={formData.houseNumbers} onChange={(e) => setFormData({ ...formData, houseNumbers: e.target.value })} placeholder="VD: 123, 45A, ..." />
                                </div>
                            </div>

                            {/* Thông tin bổ sung */}
                            <div className="border-t border-gray-200 pt-4">
                                <h3 className="text-sm font-semibold text-gray-700 mb-3">Thông tin bổ sung</h3>
                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Đại lý phụ trách</label>
                                        <select value={formData.agentId ?? ''} onChange={(e) => setFormData({ ...formData, agentId: e.target.value ? Number(e.target.value) : null })}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500">
                                            <option value="">-- Chọn đại lý --</option>
                                            {agents.map(a => (<option key={a.id} value={a.id}>{a.nameAgent || a.firstName}</option>))}
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Ngày thanh toán</label>
                                        <Input type="number" min="1" max="31" value={formData.paymentDay ?? ''} onChange={(e) => setFormData({ ...formData, paymentDay: e.target.value ? Number(e.target.value) : null })} placeholder="1-31" />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Trạng thái</label>
                                        <select value={formData.status} onChange={(e) => setFormData({ ...formData, status: Number(e.target.value) })}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500">
                                            {STATUS_OPTIONS.map(opt => (<option key={opt.value} value={opt.value}>{opt.label}</option>))}
                                        </select>
                                    </div>
                                </div>
                            </div>

                            {/* Admin Raw Data Panel */}
                            {isAdmin && editingId && rawData && (
                                <div className="border-t border-gray-200 pt-4">
                                    <button
                                        type="button"
                                        onClick={() => setShowRawData(!showRawData)}
                                        className="flex items-center gap-2 text-sm font-semibold text-orange-600 hover:text-orange-700"
                                    >
                                        {showRawData ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                                        [ADMIN] Thông tin raw từ database
                                    </button>
                                    {showRawData && (
                                        <div className="mt-3 bg-gray-900 text-green-400 p-4 rounded-lg text-xs font-mono overflow-x-auto max-h-80 overflow-y-auto">
                                            <pre>{JSON.stringify(rawData, null, 2)}</pre>
                                        </div>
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
