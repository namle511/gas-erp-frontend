'use client';

import { useState, useEffect } from 'react';
import { userProfilesApi, provincesApi } from '@/lib/api';
import { Input } from '@/components/ui';

interface DropdownOption {
    value: number;
    label: string;
}

interface Province {
    id: number;
    name: string;
}

interface ProfileFormData {
    // Thông tin cá nhân
    idNumber: string;
    idProvince: number | null;
    idCreatedDate: string;
    countryId: number;
    typeNation: number | null;
    typeReligion: number | null;
    typeEducation: number | null;
    statusMarital: number | null;
    // Công việc
    dateBeginJob: string;
    contractType: number | null;
    contractBegin: string;
    contractEnd: string;
    positionWork: number | null;
    positionRoom: number | null;
    leaveDate: string;
    // Tài chính
    baseSalary: string;
    bankId: number | null;
    bankNo: string;
    bankBranch: string;
    socialInsuranceNo: string;
    taxNo: string;
    salaryMethod: number | null;
}

const defaultProfileData: ProfileFormData = {
    idNumber: '', idProvince: null, idCreatedDate: '', countryId: 1,
    typeNation: null, typeReligion: null, typeEducation: null, statusMarital: null,
    dateBeginJob: '', contractType: null, contractBegin: '', contractEnd: '',
    positionWork: null, positionRoom: null, leaveDate: '',
    baseSalary: '', bankId: null, bankNo: '', bankBranch: '',
    socialInsuranceNo: '', taxNo: '', salaryMethod: null,
};

interface UserProfileFormProps {
    userId: number;
    onSaved?: () => void;
}

// Format number with commas
const formatCurrency = (value: string): string => {
    const num = value.replace(/[^0-9]/g, '');
    return num ? parseInt(num).toLocaleString('vi-VN') : '';
};

const parseCurrency = (value: string): string => {
    return value.replace(/[^0-9]/g, '');
};

export function UserProfileForm({ userId, onSaved }: UserProfileFormProps) {
    const [profileData, setProfileData] = useState<ProfileFormData>(defaultProfileData);
    const [dropdowns, setDropdowns] = useState<any>({});
    const [provinces, setProvinces] = useState<Province[]>([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        loadData();
    }, [userId]);

    const loadData = async () => {
        setLoading(true);
        try {
            const [dropdownRes, profileRes, provincesRes] = await Promise.all([
                userProfilesApi.getDropdowns(),
                userProfilesApi.getByUserId(userId).catch(() => ({ data: null })),
                provincesApi.getAll(),
            ]);
            setDropdowns(dropdownRes.data || {});
            setProvinces(provincesRes.data?.data || []);

            if (profileRes.data) {
                const p = profileRes.data;
                setProfileData({
                    idNumber: p.idNumber || '',
                    idProvince: p.idProvince || null,
                    idCreatedDate: p.idCreatedDate?.split('T')[0] || '',
                    countryId: p.countryId || 1,
                    typeNation: p.typeNation || null,
                    typeReligion: p.typeReligion || null,
                    typeEducation: p.typeEducation || null,
                    statusMarital: p.statusMarital || null,
                    dateBeginJob: p.dateBeginJob?.split('T')[0] || '',
                    contractType: p.contractType || null,
                    contractBegin: p.contractBegin?.split('T')[0] || '',
                    contractEnd: p.contractEnd?.split('T')[0] || '',
                    positionWork: p.positionWork || null,
                    positionRoom: p.positionRoom || null,
                    leaveDate: p.leaveDate?.split('T')[0] || '',
                    baseSalary: p.baseSalary ? formatCurrency(p.baseSalary.toString()) : '',
                    bankId: p.bankId || null,
                    bankNo: p.bankNo || '',
                    bankBranch: p.bankBranch || '',
                    socialInsuranceNo: p.socialInsuranceNo || '',
                    taxNo: p.taxNo || '',
                    salaryMethod: p.salaryMethod || null,
                });
            }
        } catch (err) { console.error('Error loading profile:', err); }
        finally { setLoading(false); }
    };

    const handleSave = async () => {
        setSaving(true);
        try {
            await userProfilesApi.upsertByUserId(userId, {
                ...profileData,
                baseSalary: profileData.baseSalary ? parseFloat(parseCurrency(profileData.baseSalary)) : null,
            });
            onSaved?.();
        } catch (err: any) {
            console.error('Error saving profile:', err);
            alert(err.response?.data?.message || 'Lỗi khi lưu hồ sơ');
        }
        finally { setSaving(false); }
    };

    const renderSelect = (label: string, value: any, onChange: (v: any) => void, options: DropdownOption[], placeholder = '-- Chọn --') => (
        <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
            <select value={value ?? ''} onChange={(e) => onChange(e.target.value ? Number(e.target.value) : null)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500">
                <option value="">{placeholder}</option>
                {options?.map(opt => (<option key={opt.value} value={opt.value}>{opt.label}</option>))}
            </select>
        </div>
    );

    if (loading) return <div className="p-4 text-center text-gray-500">Đang tải hồ sơ...</div>;

    return (
        <div className="space-y-6 border-t border-gray-200 pt-4 mt-4">
            <h3 className="text-lg font-semibold text-gray-900">Thông tin hồ sơ nhân sự</h3>

            {/* Thông tin cá nhân */}
            <div className="space-y-3">
                <h4 className="text-sm font-medium text-blue-600 border-b border-blue-100 pb-1">📋 Thông tin cá nhân</h4>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Số CMND/CCCD</label>
                        <Input value={profileData.idNumber} onChange={(e) => setProfileData({ ...profileData, idNumber: e.target.value })} placeholder="0123456789" />
                    </div>
                    {renderSelect('Nơi cấp', profileData.idProvince, (v) => setProfileData({ ...profileData, idProvince: v }), provinces.map(p => ({ value: p.id, label: p.name })))}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Ngày cấp</label>
                        <Input type="date" value={profileData.idCreatedDate} onChange={(e) => setProfileData({ ...profileData, idCreatedDate: e.target.value })} />
                    </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                    {renderSelect('Quốc gia', profileData.countryId, (v) => setProfileData({ ...profileData, countryId: v }), dropdowns.countries || [])}
                    {renderSelect('Dân tộc', profileData.typeNation, (v) => setProfileData({ ...profileData, typeNation: v }), dropdowns.nations || [])}
                    {renderSelect('Tôn giáo', profileData.typeReligion, (v) => setProfileData({ ...profileData, typeReligion: v }), dropdowns.religions || [])}
                    {renderSelect('Học vấn', profileData.typeEducation, (v) => setProfileData({ ...profileData, typeEducation: v }), dropdowns.educations || [])}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                    {renderSelect('Hôn nhân', profileData.statusMarital, (v) => setProfileData({ ...profileData, statusMarital: v }), dropdowns.maritals || [])}
                </div>
            </div>

            {/* Thông tin công việc */}
            <div className="space-y-3">
                <h4 className="text-sm font-medium text-green-600 border-b border-green-100 pb-1">💼 Thông tin công việc</h4>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Ngày vào làm</label>
                        <Input type="date" value={profileData.dateBeginJob} onChange={(e) => setProfileData({ ...profileData, dateBeginJob: e.target.value })} />
                    </div>
                    {renderSelect('Loại hợp đồng', profileData.contractType, (v) => setProfileData({ ...profileData, contractType: v }), dropdowns.contractTypes || [])}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Ngày ký HĐ</label>
                        <Input type="date" value={profileData.contractBegin} onChange={(e) => setProfileData({ ...profileData, contractBegin: e.target.value })} />
                    </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Ngày kết thúc HĐ</label>
                        <Input type="date" value={profileData.contractEnd} onChange={(e) => setProfileData({ ...profileData, contractEnd: e.target.value })} />
                    </div>
                    {renderSelect('Bộ phận làm việc', profileData.positionWork, (v) => setProfileData({ ...profileData, positionWork: v }), dropdowns.workRooms || [])}
                    {renderSelect('Chức vụ', profileData.positionRoom, (v) => setProfileData({ ...profileData, positionRoom: v }), dropdowns.positionRooms || [])}
                </div>
            </div>

            {/* Thông tin tài chính */}
            <div className="space-y-3">
                <h4 className="text-sm font-medium text-orange-600 border-b border-orange-100 pb-1">💰 Thông tin tài chính</h4>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Lương cơ bản</label>
                        <Input
                            value={profileData.baseSalary}
                            onChange={(e) => setProfileData({ ...profileData, baseSalary: formatCurrency(e.target.value) })}
                            placeholder="0"
                        />
                    </div>
                    {renderSelect('Hình thức trả lương', profileData.salaryMethod, (v) => setProfileData({ ...profileData, salaryMethod: v }), dropdowns.salaryMethods || [])}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Số TK ngân hàng</label>
                        <Input value={profileData.bankNo} onChange={(e) => setProfileData({ ...profileData, bankNo: e.target.value })} placeholder="1234567890" />
                    </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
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
            </div>

            <div className="flex justify-end pt-2">
                <button onClick={handleSave} disabled={saving}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 text-sm font-medium">
                    {saving ? 'Đang lưu...' : 'Lưu hồ sơ'}
                </button>
            </div>
        </div>
    );
}
