'use client';

import { useState, useEffect, Fragment } from 'react';
import { reportsApi } from '@/lib/api';
import { Button, Input } from '@/components/ui';
import { Search, TrendingUp, TrendingDown, Users, ChevronDown, ChevronRight, X, Phone, Mail } from 'lucide-react';

interface MonthData {
    month: string;
    monthLabel: string;
    join: number;
    leave: number;
    net: number;
}

interface ReportData {
    data: MonthData[];
    totals: { join: number; leave: number; net: number };
}

interface DeptMonthData {
    month: string;
    monthLabel: string;
    join: number;
    leave: number;
}

interface DeptData {
    positionWork: number;
    name: string;
    join: number;
    leave: number;
    net: number;
    months: DeptMonthData[];
}

interface DeptReportData {
    data: DeptData[];
    totals: { join: number; leave: number; net: number };
}

interface EmployeeDetail {
    id: number;
    fullName: string;
    phone: string;
    email: string;
    positionWork: number;
    positionWorkName: string;
    dateBeginJob: string;
    leaveDate: string;
}

export default function StaffMovementPage() {
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState<'summary' | 'detail'>('summary');
    const [reportData, setReportData] = useState<ReportData | null>(null);
    const [deptReportData, setDeptReportData] = useState<DeptReportData | null>(null);
    const [expandedDepts, setExpandedDepts] = useState<number[]>([]);

    // Modal state
    const [modalOpen, setModalOpen] = useState(false);
    const [modalLoading, setModalLoading] = useState(false);
    const [modalType, setModalType] = useState<'join' | 'leave'>('join');
    const [modalMonth, setModalMonth] = useState('');
    const [modalMonthLabel, setModalMonthLabel] = useState('');
    const [modalEmployees, setModalEmployees] = useState<EmployeeDetail[]>([]);
    const [modalPositionWork, setModalPositionWork] = useState<number | undefined>();
    const [modalDeptName, setModalDeptName] = useState('');

    const now = new Date();
    const defaultFrom = `${now.getFullYear()}-01-01`;
    const defaultTo = now.toISOString().split('T')[0];

    const [dateFrom, setDateFrom] = useState(defaultFrom);
    const [dateTo, setDateTo] = useState(defaultTo);

    useEffect(() => {
        loadReport();
    }, []);

    const loadReport = async () => {
        setLoading(true);
        try {
            const [summaryRes, deptRes] = await Promise.all([
                reportsApi.getStaffMovement(dateFrom, dateTo),
                reportsApi.getStaffMovementByDepartment(dateFrom, dateTo),
            ]);
            setReportData(summaryRes.data);
            setDeptReportData(deptRes.data);
        } catch (err) {
            console.error('Error loading report:', err);
        } finally {
            setLoading(false);
        }
    };

    const toggleDept = (positionWork: number) => {
        setExpandedDepts(prev =>
            prev.includes(positionWork)
                ? prev.filter(d => d !== positionWork)
                : [...prev, positionWork]
        );
    };

    const openEmployeeModal = async (month: string, monthLabel: string, type: 'join' | 'leave', positionWork?: number, deptName?: string) => {
        setModalMonth(month);
        setModalMonthLabel(monthLabel);
        setModalType(type);
        setModalPositionWork(positionWork);
        setModalDeptName(deptName || '');
        setModalOpen(true);
        setModalLoading(true);

        try {
            const { data } = await reportsApi.getStaffMovementDetails(month, type, positionWork);
            setModalEmployees(data);
        } catch (err) {
            console.error('Error loading details:', err);
            setModalEmployees([]);
        } finally {
            setModalLoading(false);
        }
    };

    const TabButton = ({ tab, label }: { tab: 'summary' | 'detail'; label: string }) => (
        <button
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-2 font-medium text-sm rounded-t-lg border-b-2 transition-colors ${activeTab === tab
                ? 'text-blue-600 border-blue-600 bg-white'
                : 'text-gray-500 border-transparent hover:text-gray-700 hover:border-gray-300'
                }`}
        >
            {label}
        </button>
    );

    const JoinBadge = ({ count, onClick }: { count: number; onClick?: () => void }) => (
        count > 0 ? (
            <button onClick={onClick} className="px-2 py-1 rounded-full text-xs bg-green-100 text-green-700 hover:bg-green-200 transition-colors cursor-pointer">
                +{count}
            </button>
        ) : <span className="text-gray-400">0</span>
    );

    const LeaveBadge = ({ count, onClick }: { count: number; onClick?: () => void }) => (
        count > 0 ? (
            <button onClick={onClick} className="px-2 py-1 rounded-full text-xs bg-red-100 text-red-700 hover:bg-red-200 transition-colors cursor-pointer">
                -{count}
            </button>
        ) : <span className="text-gray-400">0</span>
    );

    return (
        <div>
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Báo cáo biến động nhân sự</h1>
                    <p className="text-gray-500 mt-1">Thống kê nhân sự vào/ra theo tháng - Click vào số để xem chi tiết</p>
                </div>
            </div>

            {/* Filters */}
            <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 mb-6">
                <div className="flex gap-4 items-end">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Từ ngày</label>
                        <Input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Đến ngày</label>
                        <Input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} />
                    </div>
                    <Button onClick={loadReport}>
                        <Search size={18} className="mr-2" />Xem báo cáo
                    </Button>
                </div>
            </div>

            {/* Tabs */}
            <div className="flex gap-1 mb-0 border-b border-gray-200">
                <TabButton tab="summary" label="Tổng quát" />
                <TabButton tab="detail" label="Chi tiết theo bộ phận" />
            </div>

            {/* Summary Cards */}
            {(activeTab === 'summary' ? reportData : deptReportData) && (
                <div className="grid grid-cols-3 gap-4 my-6">
                    <div className="bg-green-50 rounded-xl p-4 border border-green-100">
                        <div className="flex items-center gap-3">
                            <div className="p-2 bg-green-100 rounded-lg">
                                <TrendingUp className="text-green-600" size={24} />
                            </div>
                            <div>
                                <p className="text-sm report-card-green font-medium">Tổng vào làm</p>
                                <p className="text-2xl font-bold report-card-green-dark">
                                    {(activeTab === 'summary' ? reportData : deptReportData)?.totals.join}
                                </p>
                            </div>
                        </div>
                    </div>
                    <div className="bg-red-50 rounded-xl p-4 border border-red-100">
                        <div className="flex items-center gap-3">
                            <div className="p-2 bg-red-100 rounded-lg">
                                <TrendingDown className="text-red-600" size={24} />
                            </div>
                            <div>
                                <p className="text-sm report-card-red font-medium">Tổng nghỉ việc</p>
                                <p className="text-2xl font-bold report-card-red-dark">
                                    {(activeTab === 'summary' ? reportData : deptReportData)?.totals.leave}
                                </p>
                            </div>
                        </div>
                    </div>
                    <div className="bg-blue-50 rounded-xl p-4 border border-blue-100">
                        <div className="flex items-center gap-3">
                            <div className="p-2 bg-blue-100 rounded-lg">
                                <Users className="text-blue-600" size={24} />
                            </div>
                            <div>
                                <p className="text-sm report-card-blue font-medium">Biến động ròng</p>
                                <p className="text-2xl font-bold report-card-blue-dark">
                                    {((activeTab === 'summary' ? reportData : deptReportData)?.totals.net ?? 0) > 0 ? '+' : ''}
                                    {(activeTab === 'summary' ? reportData : deptReportData)?.totals.net}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Summary Table */}
            {activeTab === 'summary' && (
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                    <table className="w-full">
                        <thead className="bg-gray-50 border-b border-gray-100">
                            <tr>
                                <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Tháng</th>
                                <th className="px-4 py-3 text-center text-sm font-medium text-green-600">Vào làm</th>
                                <th className="px-4 py-3 text-center text-sm font-medium text-red-600">Nghỉ việc</th>
                                <th className="px-4 py-3 text-center text-sm font-medium text-gray-600">Biến động ròng</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {loading ? (
                                <tr><td colSpan={4} className="px-4 py-8 text-center text-gray-500">Đang tải...</td></tr>
                            ) : !reportData || reportData.data.length === 0 ? (
                                <tr><td colSpan={4} className="px-4 py-8 text-center text-gray-500">Không có dữ liệu</td></tr>
                            ) : (
                                reportData.data.map((item) => (
                                    <tr key={item.month} className="hover:bg-gray-50">
                                        <td className="px-4 py-3 text-sm font-medium text-gray-900">{item.monthLabel}</td>
                                        <td className="px-4 py-3 text-sm text-center">
                                            <JoinBadge count={item.join} onClick={() => openEmployeeModal(item.month, item.monthLabel, 'join')} />
                                        </td>
                                        <td className="px-4 py-3 text-sm text-center">
                                            <LeaveBadge count={item.leave} onClick={() => openEmployeeModal(item.month, item.monthLabel, 'leave')} />
                                        </td>
                                        <td className="px-4 py-3 text-sm text-center font-medium">
                                            <span className={item.net > 0 ? 'text-green-600' : item.net < 0 ? 'text-red-600' : 'text-gray-400'}>
                                                {item.net > 0 ? '+' : ''}{item.net}
                                            </span>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            )}

            {/* Detail Table by Department */}
            {activeTab === 'detail' && (
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                    <table className="w-full">
                        <thead className="bg-gray-50 border-b border-gray-100">
                            <tr>
                                <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Bộ phận</th>
                                <th className="px-4 py-3 text-center text-sm font-medium text-green-600">Vào làm</th>
                                <th className="px-4 py-3 text-center text-sm font-medium text-red-600">Nghỉ việc</th>
                                <th className="px-4 py-3 text-center text-sm font-medium text-gray-600">Biến động ròng</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {loading ? (
                                <tr><td colSpan={4} className="px-4 py-8 text-center text-gray-500">Đang tải...</td></tr>
                            ) : !deptReportData || deptReportData.data.length === 0 ? (
                                <tr><td colSpan={4} className="px-4 py-8 text-center text-gray-500">Không có dữ liệu</td></tr>
                            ) : (
                                deptReportData.data.map((dept) => (
                                    <Fragment key={dept.positionWork}>
                                        <tr className="hover:bg-gray-50 cursor-pointer" onClick={() => toggleDept(dept.positionWork)}>
                                            <td className="px-4 py-3 text-sm font-medium text-gray-900 flex items-center gap-2">
                                                {dept.months.length > 0 && (
                                                    expandedDepts.includes(dept.positionWork)
                                                        ? <ChevronDown size={16} className="text-gray-400" />
                                                        : <ChevronRight size={16} className="text-gray-400" />
                                                )}
                                                {dept.name}
                                            </td>
                                            <td className="px-4 py-3 text-sm text-center">
                                                <JoinBadge count={dept.join} onClick={undefined} />
                                            </td>
                                            <td className="px-4 py-3 text-sm text-center">
                                                <LeaveBadge count={dept.leave} onClick={undefined} />
                                            </td>
                                            <td className="px-4 py-3 text-sm text-center font-medium">
                                                <span className={dept.net > 0 ? 'text-green-600' : dept.net < 0 ? 'text-red-600' : 'text-gray-400'}>
                                                    {dept.net > 0 ? '+' : ''}{dept.net}
                                                </span>
                                            </td>
                                        </tr>
                                        {expandedDepts.includes(dept.positionWork) && dept.months.map((m) => (
                                            <tr key={`${dept.positionWork}-${m.month}`} className="bg-gray-50">
                                                <td className="px-4 py-2 text-sm text-gray-600 pl-12">{m.monthLabel}</td>
                                                <td className="px-4 py-2 text-sm text-center">
                                                    <JoinBadge count={m.join} onClick={() => openEmployeeModal(m.month, m.monthLabel, 'join', dept.positionWork, dept.name)} />
                                                </td>
                                                <td className="px-4 py-2 text-sm text-center">
                                                    <LeaveBadge count={m.leave} onClick={() => openEmployeeModal(m.month, m.monthLabel, 'leave', dept.positionWork, dept.name)} />
                                                </td>
                                                <td className="px-4 py-2 text-sm text-center text-gray-500">{m.join - m.leave !== 0 ? (m.join - m.leave > 0 ? '+' : '') + (m.join - m.leave) : '-'}</td>
                                            </tr>
                                        ))}
                                    </Fragment>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            )}

            {/* Employee Detail Modal */}
            {modalOpen && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-xl shadow-xl w-full max-w-2xl max-h-[80vh] flex flex-col">
                        <div className="flex items-center justify-between p-4 border-b border-gray-100">
                            <div>
                                <h2 className="text-lg font-semibold text-gray-900">
                                    {modalType === 'join' ? 'Danh sách vào làm' : 'Danh sách nghỉ việc'}
                                </h2>
                                <p className="text-sm text-gray-500">
                                    {modalMonthLabel} {modalDeptName && `- ${modalDeptName}`}
                                </p>
                            </div>
                            <button onClick={() => setModalOpen(false)} className="p-2 hover:bg-gray-100 rounded-lg">
                                <X size={20} />
                            </button>
                        </div>
                        <div className="flex-1 overflow-auto p-4">
                            {modalLoading ? (
                                <div className="text-center py-8 text-gray-500">Đang tải...</div>
                            ) : modalEmployees.length === 0 ? (
                                <div className="text-center py-8 text-gray-500">Không có dữ liệu</div>
                            ) : (
                                <table className="w-full">
                                    <thead className="bg-gray-50">
                                        <tr>
                                            <th className="px-3 py-2 text-left text-xs font-medium text-gray-600">Họ tên</th>
                                            <th className="px-3 py-2 text-left text-xs font-medium text-gray-600">Bộ phận</th>
                                            <th className="px-3 py-2 text-left text-xs font-medium text-gray-600">Ngày vào làm</th>
                                            <th className="px-3 py-2 text-left text-xs font-medium text-gray-600">{modalType === 'leave' ? 'Ngày nghỉ' : ''}</th>
                                            <th className="px-3 py-2 text-left text-xs font-medium text-gray-600">Liên hệ</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-100">
                                        {modalEmployees.map((emp) => (
                                            <tr key={emp.id} className="hover:bg-gray-50">
                                                <td className="px-3 py-2 text-sm font-medium text-gray-900">{emp.fullName}</td>
                                                <td className="px-3 py-2 text-sm text-gray-600">{emp.positionWorkName}</td>
                                                <td className="px-3 py-2 text-sm text-gray-600">
                                                    {emp.dateBeginJob ? new Date(emp.dateBeginJob).toLocaleDateString('vi-VN') : '-'}
                                                </td>
                                                <td className="px-3 py-2 text-sm text-gray-600">
                                                    {modalType === 'leave' && emp.leaveDate ? new Date(emp.leaveDate).toLocaleDateString('vi-VN') : ''}
                                                </td>
                                                <td className="px-3 py-2 text-sm text-gray-600">
                                                    <div className="flex items-center gap-2">
                                                        {emp.phone && (
                                                            <a href={`tel:${emp.phone}`} className="flex items-center gap-1 text-blue-600 hover:underline">
                                                                <Phone size={12} />{emp.phone}
                                                            </a>
                                                        )}
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            )}
                        </div>
                        <div className="p-4 border-t border-gray-100 flex justify-between items-center">
                            <span className="text-sm text-gray-500">Tổng: {modalEmployees.length} nhân viên</span>
                            <Button variant="outline" onClick={() => setModalOpen(false)}>Đóng</Button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
