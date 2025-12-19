'use client';

import { useState, useEffect } from 'react';
import { provincesApi } from '@/lib/api';
import { Button, Input } from '@/components/ui';
import { Plus, Search, Edit, Trash2 } from 'lucide-react';
import { STATUS_LABELS } from '@/lib/utils';

interface Province { id: number; name: string; shortName: string; status: number; displayOrder: number; }

export default function ProvincesPage() {
    const [provinces, setProvinces] = useState<Province[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');

    useEffect(() => { loadProvinces(); }, []);

    const loadProvinces = async () => {
        setLoading(true);
        try { const { data } = await provincesApi.getAll(search ? { search } : undefined); setProvinces(data || []); }
        catch (err) { console.error('Error:', err); }
        finally { setLoading(false); }
    };

    return (
        <div>
            <div className="flex items-center justify-between mb-6">
                <div><h1 className="text-2xl font-bold text-gray-900">Quản lý Tỉnh/Thành phố</h1><p className="text-gray-500 mt-1">Danh sách tỉnh thành trong hệ thống</p></div>
                <Button><Plus size={18} className="mr-2" />Thêm tỉnh/TP</Button>
            </div>
            <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 mb-6">
                <div className="flex gap-4"><div className="flex-1"><Input placeholder="Tìm kiếm..." value={search} onChange={(e) => setSearch(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && loadProvinces()} /></div><Button variant="outline" onClick={loadProvinces}><Search size={18} className="mr-2" />Tìm kiếm</Button></div>
            </div>
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                <table className="w-full">
                    <thead className="bg-gray-50 border-b border-gray-100"><tr><th className="px-4 py-3 text-left text-sm font-medium text-gray-600">ID</th><th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Tên</th><th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Tên viết tắt</th><th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Thứ tự</th><th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Trạng thái</th><th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Thao tác</th></tr></thead>
                    <tbody className="divide-y divide-gray-100">
                        {loading ? <tr><td colSpan={6} className="px-4 py-8 text-center text-gray-500">Đang tải...</td></tr>
                            : provinces.length === 0 ? <tr><td colSpan={6} className="px-4 py-8 text-center text-gray-500">Không có dữ liệu</td></tr>
                                : provinces.map((p) => (<tr key={p.id} className="hover:bg-gray-50"><td className="px-4 py-3 text-sm text-gray-900">{p.id}</td><td className="px-4 py-3 text-sm font-medium text-gray-900">{p.name}</td><td className="px-4 py-3 text-sm text-gray-900">{p.shortName || '-'}</td><td className="px-4 py-3 text-sm text-gray-900">{p.displayOrder}</td><td className="px-4 py-3 text-sm"><span className={`px-2 py-1 rounded-full text-xs ${p.status === 1 ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>{STATUS_LABELS[p.status]}</span></td><td className="px-4 py-3 text-sm"><div className="flex gap-2"><button className="p-1.5 hover:bg-gray-100 rounded-lg"><Edit size={16} className="text-gray-500" /></button><button className="p-1.5 hover:bg-red-50 rounded-lg"><Trash2 size={16} className="text-red-500" /></button></div></td></tr>))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
