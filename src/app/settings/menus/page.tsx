'use client';

import { useState, useEffect } from 'react';
import { menusApi } from '@/lib/api';
import { Button, Input } from '@/components/ui';
import {
    Plus, Search, Edit, Trash2, X, Save, ChevronRight, ChevronDown,
    LayoutDashboard, Users, Store, UserCheck, Package, MapPin, Settings,
    FileText, ShoppingCart, CreditCard, BarChart, Calendar, Mail, Bell,
    LucideIcon,
} from 'lucide-react';

// Map icon name to component
const iconMap: Record<string, LucideIcon> = {
    LayoutDashboard, Users, Store, UserCheck, Package, MapPin, Settings,
    FileText, ShoppingCart, CreditCard, BarChart, Calendar, Mail, Bell,
};

// Icon options with descriptions
const iconOptions = [
    { name: 'LayoutDashboard', label: 'Dashboard (Bảng điều khiển)' },
    { name: 'Users', label: 'Users (Người dùng)' },
    { name: 'UserCheck', label: 'UserCheck (Nhân viên/Kiểm duyệt)' },
    { name: 'Store', label: 'Store (Cửa hàng/Đại lý)' },
    { name: 'Package', label: 'Package (Sản phẩm/Vật tư)' },
    { name: 'MapPin', label: 'MapPin (Địa chỉ/Vị trí)' },
    { name: 'Settings', label: 'Settings (Cài đặt)' },
    { name: 'FileText', label: 'FileText (Tài liệu/Hợp đồng)' },
    { name: 'ShoppingCart', label: 'ShoppingCart (Đơn hàng)' },
    { name: 'CreditCard', label: 'CreditCard (Thanh toán)' },
    { name: 'BarChart', label: 'BarChart (Báo cáo/Thống kê)' },
    { name: 'Calendar', label: 'Calendar (Lịch)' },
    { name: 'Mail', label: 'Mail (Email)' },
    { name: 'Bell', label: 'Bell (Thông báo)' },
];

interface Menu {
    id: number;
    menuName: string;
    menuLink: string;
    icon: string;
    displayOrder: number;
    showInMenu: number;
    parentId: number;
    children?: Menu[];
}

interface MenuFormData {
    menuName: string;
    menuLink: string;
    icon: string;
    displayOrder: number;
    showInMenu: number;
    parentId: number;
}

const defaultFormData: MenuFormData = {
    menuName: '',
    menuLink: '',
    icon: '',
    displayOrder: 1,
    showInMenu: 1,
    parentId: 0,
};

export default function MenusPage() {
    const [menus, setMenus] = useState<Menu[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [parentMenus, setParentMenus] = useState<{ id: number; menuName: string }[]>([]);
    const [expandedIds, setExpandedIds] = useState<number[]>([]);

    // Modal state
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingId, setEditingId] = useState<number | null>(null);
    const [formData, setFormData] = useState<MenuFormData>(defaultFormData);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        loadMenus();
        loadParentMenus();
    }, []);

    const loadMenus = async () => {
        setLoading(true);
        try {
            const { data } = await menusApi.getTree();
            setMenus(data || []);
            // Expand all parent menus by default
            const parentIds = (data || []).filter((m: Menu) => m.children && m.children.length > 0).map((m: Menu) => m.id);
            setExpandedIds(parentIds);
        } catch (err) { console.error('Error:', err); }
        finally { setLoading(false); }
    };

    const loadParentMenus = async () => {
        try {
            const { data } = await menusApi.getParents();
            setParentMenus(data || []);
        } catch (err) { console.error('Error:', err); }
    };

    const toggleExpand = (id: number) => {
        setExpandedIds(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
    };

    const openCreateModal = (parentId = 0) => {
        setEditingId(null);
        setFormData({ ...defaultFormData, parentId });
        setIsModalOpen(true);
    };

    const openEditModal = async (id: number) => {
        try {
            const { data } = await menusApi.getOne(id);
            setEditingId(id);
            setFormData({
                menuName: data.menuName || '',
                menuLink: data.menuLink || '',
                icon: data.icon || '',
                displayOrder: data.displayOrder ?? 1,
                showInMenu: data.showInMenu ?? 1,
                parentId: data.parentId ?? 0,
            });
            setIsModalOpen(true);
        } catch (err) { console.error('Error:', err); alert('Không thể tải thông tin menu'); }
    };

    const handleSave = async () => {
        if (!formData.menuName.trim()) { alert('Vui lòng nhập tên menu'); return; }
        setSaving(true);
        try {
            if (editingId) {
                await menusApi.update(editingId, formData);
            } else {
                await menusApi.create(formData);
            }
            setIsModalOpen(false);
            loadMenus();
            loadParentMenus();
        } catch (err) { console.error('Error:', err); alert('Lỗi khi lưu'); }
        finally { setSaving(false); }
    };

    const handleDelete = async (id: number) => {
        if (!confirm('Bạn có chắc chắn muốn xóa menu này?')) return;
        try {
            await menusApi.delete(id);
            loadMenus();
            loadParentMenus();
        } catch (err) { console.error('Error:', err); alert('Lỗi khi xóa'); }
    };

    const renderMenuItem = (menu: Menu, level = 0) => (
        <div key={menu.id}>
            <div className={`flex items-center gap-2 py-2 px-4 hover:bg-gray-50 border-b border-gray-100 ${level > 0 ? 'bg-gray-50' : ''}`} style={{ paddingLeft: `${16 + level * 24}px` }}>
                {menu.children && menu.children.length > 0 ? (
                    <button onClick={() => toggleExpand(menu.id)} className="p-1 hover:bg-gray-200 rounded">
                        {expandedIds.includes(menu.id) ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
                    </button>
                ) : (
                    <span className="w-6"></span>
                )}
                <div className="flex-1 flex items-center gap-4">
                    <span className="text-sm text-gray-500 w-8">{menu.id}</span>
                    <span className="text-sm font-medium text-gray-900 flex-1">{menu.menuName}</span>
                    <span className="text-sm text-blue-600 font-mono w-48">{menu.menuLink || '-'}</span>
                    <span className="text-sm text-gray-500 w-32">{menu.icon || '-'}</span>
                    <span className="text-sm text-gray-500 w-16 text-center">{menu.displayOrder}</span>
                    <span className={`px-2 py-1 rounded-full text-xs w-24 text-center ${menu.showInMenu === 1 ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>
                        {menu.showInMenu === 1 ? 'Hiển thị' : 'Ẩn'}
                    </span>
                </div>
                <div className="flex gap-1">
                    {level === 0 && (
                        <button onClick={() => openCreateModal(menu.id)} className="p-1.5 hover:bg-blue-50 rounded-lg" title="Thêm menu con">
                            <Plus size={16} className="text-blue-500" />
                        </button>
                    )}
                    <button onClick={() => openEditModal(menu.id)} className="p-1.5 hover:bg-gray-100 rounded-lg">
                        <Edit size={16} className="text-gray-500" />
                    </button>
                    <button onClick={() => handleDelete(menu.id)} className="p-1.5 hover:bg-red-50 rounded-lg">
                        <Trash2 size={16} className="text-red-500" />
                    </button>
                </div>
            </div>
            {menu.children && expandedIds.includes(menu.id) && menu.children.map(child => renderMenuItem(child, level + 1))}
        </div>
    );

    return (
        <div>
            <div className="flex items-center justify-between mb-6">
                <div><h1 className="text-2xl font-bold text-gray-900">Quản lý Menu</h1><p className="text-gray-500 mt-1">Cấu hình menu sidebar của hệ thống</p></div>
                <Button onClick={() => openCreateModal(0)}><Plus size={18} className="mr-2" />Thêm menu</Button>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                {/* Header */}
                <div className="flex items-center gap-2 py-3 px-4 bg-gray-50 border-b border-gray-200 font-medium text-sm text-gray-600">
                    <span className="w-6"></span>
                    <div className="flex-1 flex items-center gap-4">
                        <span className="w-8">ID</span>
                        <span className="flex-1">Tên menu</span>
                        <span className="w-48">Đường dẫn</span>
                        <span className="w-32">Icon</span>
                        <span className="w-16 text-center">Thứ tự</span>
                        <span className="w-24 text-center">Trạng thái</span>
                    </div>
                    <div className="w-24"></div>
                </div>
                {/* Body */}
                {loading ? (
                    <div className="px-4 py-8 text-center text-gray-500">Đang tải...</div>
                ) : menus.length === 0 ? (
                    <div className="px-4 py-8 text-center text-gray-500">Không có dữ liệu</div>
                ) : (
                    menus.map(menu => renderMenuItem(menu))
                )}
            </div>

            {/* Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-xl shadow-xl w-full max-w-lg">
                        <div className="flex items-center justify-between p-4 border-b border-gray-100">
                            <h2 className="text-lg font-semibold text-gray-900">{editingId ? 'Sửa menu' : 'Thêm menu mới'}</h2>
                            <button onClick={() => setIsModalOpen(false)} className="p-2 hover:bg-gray-100 rounded-lg"><X size={20} /></button>
                        </div>
                        <div className="p-4 space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Tên menu *</label>
                                <Input value={formData.menuName} onChange={(e) => setFormData({ ...formData, menuName: e.target.value })} placeholder="VD: Quản lý đơn hàng" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Đường dẫn</label>
                                <Input value={formData.menuLink} onChange={(e) => setFormData({ ...formData, menuLink: e.target.value })} placeholder="VD: /orders" />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Menu cha</label>
                                    <select value={formData.parentId} onChange={(e) => setFormData({ ...formData, parentId: Number(e.target.value) })}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500">
                                        <option value={0}>-- Menu gốc --</option>
                                        {parentMenus.map(p => (
                                            <option key={p.id} value={p.id}>{p.menuName}</option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Icon (Lucide)</label>
                                    <select value={formData.icon} onChange={(e) => setFormData({ ...formData, icon: e.target.value })}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500">
                                        <option value="">-- Không có --</option>
                                        {iconOptions.map(opt => (
                                            <option key={opt.name} value={opt.name}>{opt.label}</option>
                                        ))}
                                    </select>
                                    {/* Icon preview */}
                                    {formData.icon && iconMap[formData.icon] && (
                                        <div className="mt-2 flex items-center gap-2 p-2 bg-gray-50 rounded-lg">
                                            {(() => { const IconComp = iconMap[formData.icon]; return <IconComp size={24} className="text-gray-700" />; })()}
                                            <span className="text-sm text-gray-600">Preview: {formData.icon}</span>
                                        </div>
                                    )}
                                </div>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Thứ tự hiển thị</label>
                                    <Input type="number" value={formData.displayOrder} onChange={(e) => setFormData({ ...formData, displayOrder: Number(e.target.value) })} />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Hiển thị</label>
                                    <select value={formData.showInMenu} onChange={(e) => setFormData({ ...formData, showInMenu: Number(e.target.value) })}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500">
                                        <option value={1}>Hiển thị</option>
                                        <option value={0}>Ẩn</option>
                                    </select>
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
