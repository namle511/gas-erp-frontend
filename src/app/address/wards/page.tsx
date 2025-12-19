'use client';

import { useState, useEffect } from 'react';
import { wardsApi, provincesApi, districtsApi } from '@/lib/api';
import { Button, Input } from '@/components/ui';
import { Plus, Search, Edit, Trash2 } from 'lucide-react';
import { STATUS_LABELS, STATUS_OPTIONS } from '@/lib/utils';

interface Ward { id: number; name: string; nameVi: string; status: number; provinceId: number; districtId: number; province?: { name: string }; district?: { name: string }; }
interface Province { id: number; name: string; }
interface District { id: number; name: string; provinceId: number; }

export default function WardsPage() {
    const [wards, setWards] = useState<Ward[]>([]);
    const [provinces, setProvinces] = useState<Province[]>([]);
    const [districts, setDistricts] = useState<District[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [status, setStatus] = useState('1');
    const [provinceId, setProvinceId] = useState('');
    const [districtId, setDistrictId] = useState('');
    const [meta, setMeta] = useState({ total: 0, page: 1, limit: 20, totalPages: 0 });

    useEffect(() => { loadProvinces(); loadWards(); }, []);

    const loadProvinces = async () => {
        try { const { data } = await provincesApi.getAll(); setProvinces(data || []); }
        catch (err) { console.error('Error:', err); }
    };

    const loadDistricts = async (provId: string) => {
        if (!provId) { setDistricts([]); return; }
        try { const { data } = await districtsApi.getAll({ provinceId: provId }); setDistricts(data.data || []); }
        catch (err) { console.error('Error:', err); }
    };

    const loadWards = async (page = 1) => {
        setLoading(true);
        try {
            const params: Record<string, string> = { page: String(page), limit: '20' };
            if (search) params.search = search;
            if (status) params.status = status;
            if (provinceId) params.provinceId = provinceId;
            if (districtId) params.districtId = districtId;
            const { data } = await wardsApi.getAll(params);
            setWards(data.data || []);
            setMeta(data.meta || { total: 0, page: 1, limit: 20, totalPages: 0 });
        } catch (err) { console.error('Error:', err); }
        finally { setLoading(false); }
    };

    const handleProvinceChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const val = e.target.value;
        setProvinceId(val);
        setDistrictId('');
        loadDistricts(val);
    };

    const handlePageChange = (page: number) => { loadWards(page); };

    return (
        <div>
            <div className="flex items-center justify-between mb-6">
                <div><h1 className="text-2xl font-bold text-gray-900">Quản lý Phường/Xã</h1><p className="text-gray-500 mt-1">Danh sách phường xã trong hệ thống</p></div>
                <Button><Plus size={18} className="mr-2" />Thêm phường/xã</Button>
            </div>
            <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 mb-6">
                <div className="flex gap-4">
                    <div className="flex-1">
                        <Input placeholder="Tìm kiếm theo tên..." value={search} onChange={(e) => setSearch(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && loadWards(1)} />
                    </div>
                    <select value={provinceId} onChange={handleProvinceChange}
                        className="px-3 py-2 border border-gray-300 rounded-lg text-sm text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500">
                        <option value="">Tất cả tỉnh/TP</option>
                        {provinces.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                    </select>
                    <select value={districtId} onChange={(e) => setDistrictId(e.target.value)}
                        className="px-3 py-2 border border-gray-300 rounded-lg text-sm text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500">
                        <option value="">Tất cả quận/huyện</option>
                        {districts.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
                    </select>
                    <select value={status} onChange={(e) => setStatus(e.target.value)}
                        className="px-3 py-2 border border-gray-300 rounded-lg text-sm text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500">
                        <option value="">Tất cả trạng thái</option>
                        {STATUS_OPTIONS.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
                    </select>
                    <Button variant="outline" onClick={() => loadWards(1)}><Search size={18} className="mr-2" />Tìm kiếm</Button>
                </div>
            </div>
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                <table className="w-full">
                    <thead className="bg-gray-50 border-b border-gray-100">
                        <tr>
                            <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">ID</th>
                            <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Tên</th>
                            <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Tên viết thường</th>
                            <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Quận/Huyện</th>
                            <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Tỉnh/TP</th>
                            <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Trạng thái</th>
                            <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Thao tác</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                        {loading ? <tr><td colSpan={7} className="px-4 py-8 text-center text-gray-500">Đang tải...</td></tr>
                            : wards.length === 0 ? <tr><td colSpan={7} className="px-4 py-8 text-center text-gray-500">Không có dữ liệu</td></tr>
                                : wards.map((w) => (
                                    <tr key={w.id} className="hover:bg-gray-50">
                                        <td className="px-4 py-3 text-sm text-gray-900">{w.id}</td>
                                        <td className="px-4 py-3 text-sm font-medium text-gray-900">{w.name}</td>
                                        <td className="px-4 py-3 text-sm text-gray-900">{w.nameVi || '-'}</td>
                                        <td className="px-4 py-3 text-sm text-gray-900">{w.district?.name || '-'}</td>
                                        <td className="px-4 py-3 text-sm text-gray-900">{w.province?.name || '-'}</td>
                                        <td className="px-4 py-3 text-sm"><span className={`px-2 py-1 rounded-full text-xs ${w.status === 1 ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>{STATUS_LABELS[w.status]}</span></td>
                                        <td className="px-4 py-3 text-sm"><div className="flex gap-2"><button className="p-1.5 hover:bg-gray-100 rounded-lg"><Edit size={16} className="text-gray-500" /></button><button className="p-1.5 hover:bg-red-50 rounded-lg"><Trash2 size={16} className="text-red-500" /></button></div></td>
                                    </tr>
                                ))}
                    </tbody>
                </table>
                {meta.totalPages > 1 && (
                    <div className="flex items-center justify-between px-4 py-3 border-t border-gray-100">
                        <div className="text-sm text-gray-500">Hiển thị {(meta.page - 1) * meta.limit + 1} - {Math.min(meta.page * meta.limit, meta.total)} / {meta.total} kết quả</div>
                        <div className="flex gap-1">
                            <button onClick={() => handlePageChange(meta.page - 1)} disabled={meta.page <= 1} className="px-3 py-1 text-sm text-gray-700 border border-gray-300 rounded-lg disabled:opacity-50 hover:bg-gray-50">Trước</button>
                            {Array.from({ length: Math.min(5, meta.totalPages) }, (_, i) => {
                                let pageNum = i + 1;
                                if (meta.totalPages > 5) {
                                    if (meta.page <= 3) pageNum = i + 1;
                                    else if (meta.page >= meta.totalPages - 2) pageNum = meta.totalPages - 4 + i;
                                    else pageNum = meta.page - 2 + i;
                                }
                                return <button key={pageNum} onClick={() => handlePageChange(pageNum)} className={`px-3 py-1 text-sm border rounded-lg ${meta.page === pageNum ? 'bg-blue-600 text-white border-blue-600' : 'text-gray-700 border-gray-300 hover:bg-gray-50'}`}>{pageNum}</button>;
                            })}
                            <button onClick={() => handlePageChange(meta.page + 1)} disabled={meta.page >= meta.totalPages} className="px-3 py-1 text-sm text-gray-700 border border-gray-300 rounded-lg disabled:opacity-50 hover:bg-gray-50">Sau</button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
