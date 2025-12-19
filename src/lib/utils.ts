import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

// User roles
export const USER_ROLES = {
    ADMIN: 1,
    HR: 2,
    ACCOUNTANT: 3,
    SALE: 4,
    AGENT: 5,
    CUSTOMER: 6,
    WAREHOUSE: 7,
    MAINTAIN: 8,
} as const;

export const ROLE_LABELS: Record<number, string> = {
    1: 'Admin',
    2: 'Nhân sự',
    3: 'Kế toán',
    4: 'Kinh doanh',
    5: 'Đại lý',
    6: 'Khách hàng',
    7: 'Kho',
    8: 'Bảo trì',
};

// Customer types (is_maintain column) - from Yii1 CmsFormatter::$CUSTOMER_BO_MOI
export const CUSTOMER_TYPES = {
    KH_BINH_BO: 1,      // Bình Bò
    KH_MOI: 2,          // Mối
    XE_RAO: 6,          // Xe Rao
    HGD: 8,             // Hộ Gia Đình
    HGD_APP: 11,        // APP HGĐ
    HEAD_QUATER: 12,    // Trụ Sở Chính
    NCC: 13,            // Nhà cung cấp
    FOR_QUOTE: 15,      // KH tiềm năng
    WATER: 22,          // KH nước
    CYLINDER_30KG: 23,  // Bình 30kg
    USER_INTERNAL: 25,  // Nhân viên nội bộ
    TRIAL: 26,          // KH dùng thử
} as const;

export const CUSTOMER_TYPE_LABELS: Record<number, string> = {
    1: 'Bình Bò',
    2: 'Mối',
    6: 'Xe Rao',
    8: 'Hộ Gia Đình',
    11: 'APP HGĐ',
    12: 'Trụ Sở Chính',
    13: 'Nhà cung cấp',
    15: 'KH tiềm năng',
    16: 'Gas bồn - NCC',
    17: 'Gas bồn - Kho NCC',
    18: 'Gas bồn - KH',
    19: 'Gas bồn - Vận chuyển',
    20: 'Thiết bị',
    21: 'KH trao đổi vỏ',
    22: 'KH nước',
    23: 'Bình 30kg',
    25: 'Nhân viên nội bộ',
    26: 'KH dùng thử',
    27: 'KH xuất HĐ thuế',
    28: 'KH điện máy',
    29: 'Cửa hàng điện máy',
    30: 'KH PCCC',
    31: 'KH Suntory Pepsi',
    32: 'KH Giặt sấy',
    33: 'KH công trình',
    34: 'KH sữa Friesland',
};

// Status theo Yii1: config.local.php + Users.php
export const USER_STATUS = {
    INACTIVE: 0,
    ACTIVE: 1,
    WAIT_ACTIVE: 2,
    REJECT: 3,
    LEAVE_BORN: 4,
    LEAVE_TEMP: 5,
} as const;

export const STATUS_LABELS: Record<number, string> = {
    0: 'Không hoạt động',
    1: 'Hoạt động',
    2: 'Chờ duyệt',
    3: 'Hủy bỏ',
    4: 'Nghỉ thai sản',
    5: 'Nghỉ tạm',
};

// Dropdown options cho filter trạng thái
export const STATUS_OPTIONS = [
    { value: '1', label: 'Hoạt động' },
    { value: '0', label: 'Không hoạt động' },
    { value: '2', label: 'Chờ duyệt' },
    { value: '3', label: 'Hủy bỏ' },
    { value: '4', label: 'Nghỉ thai sản' },
    { value: '5', label: 'Nghỉ tạm' },
];

// Dropdown options cho user status trong form (với value là number)
export const USER_STATUS_OPTIONS = [
    { value: 1, label: 'Hoạt động' },
    { value: 0, label: 'Không hoạt động' },
    { value: 2, label: 'Chờ duyệt' },
    { value: 3, label: 'Hủy bỏ' },
    { value: 4, label: 'Nghỉ thai sản' },
    { value: 5, label: 'Nghỉ tạm' },
];

// Dropdown options cho loại khách hàng (is_maintain) - Yii1 $CUSTOMER_BO_MOI
export const CUSTOMER_TYPE_OPTIONS = [
    { value: 1, label: 'Bình Bò' },
    { value: 2, label: 'Mối' },
    { value: 6, label: 'Xe Rao' },
    { value: 8, label: 'Hộ Gia Đình' },
    { value: 11, label: 'APP HGĐ' },
    { value: 12, label: 'Trụ Sở Chính' },
    { value: 13, label: 'Nhà cung cấp' },
    { value: 15, label: 'KH tiềm năng' },
    { value: 22, label: 'KH nước' },
    { value: 23, label: 'Bình 30kg' },
    { value: 25, label: 'Nhân viên nội bộ' },
    { value: 26, label: 'KH dùng thử' },
    { value: 27, label: 'KH xuất HĐ thuế' },
    { value: 28, label: 'KH điện máy' },
    { value: 29, label: 'Cửa hàng điện máy' },
    { value: 30, label: 'KH PCCC' },
    { value: 32, label: 'KH Giặt sấy' },
    { value: 33, label: 'KH công trình' },
];

// Format currency in Vietnamese format
export function formatCurrency(value: number | null | undefined): string {
    if (value === null || value === undefined) return '0 ₫';
    return new Intl.NumberFormat('vi-VN', {
        style: 'currency',
        currency: 'VND',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
    }).format(value);
}

// Format date in Vietnamese format (dd/MM/yyyy)
export function formatDate(dateString: string | Date | null | undefined): string {
    if (!dateString) return '';
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return '';
    return new Intl.DateTimeFormat('vi-VN', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
    }).format(date);
}

// Format datetime in Vietnamese format (dd/MM/yyyy HH:mm)
export function formatDateTime(dateString: string | Date | null | undefined): string {
    if (!dateString) return '';
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return '';
    return new Intl.DateTimeFormat('vi-VN', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    }).format(date);
}
