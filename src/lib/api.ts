import axios from 'axios';
import Cookies from 'js-cookie';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'https://gas-erp-backend-production.up.railway.app/api';

export const api = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Add token to requests
api.interceptors.request.use((config) => {
    const token = Cookies.get('token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

// Handle auth errors
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            Cookies.remove('token');
            if (typeof window !== 'undefined') {
                window.location.href = '/login';
            }
        }
        return Promise.reject(error);
    }
);

// Auth APIs
export const authApi = {
    login: (data: { username: string; password: string }) =>
        api.post('/auth/login', data),
    getProfile: () => api.get('/auth/profile'),
    logout: () => api.post('/auth/logout'),
};

// Provinces APIs
export const provincesApi = {
    getAll: (params?: Record<string, string>) => api.get('/provinces', { params }),
    getDropdown: () => api.get('/provinces/dropdown'),
    getOne: (id: number) => api.get(`/provinces/${id}`),
    create: (data: any) => api.post('/provinces', data),
    update: (id: number, data: any) => api.patch(`/provinces/${id}`, data),
    delete: (id: number) => api.delete(`/provinces/${id}`),
};

// Districts APIs
export const districtsApi = {
    getAll: (params?: Record<string, string>) => api.get('/districts', { params }),
    getByProvince: (provinceId: number) => api.get(`/districts/by-province/${provinceId}`),
    getOne: (id: number) => api.get(`/districts/${id}`),
    create: (data: any) => api.post('/districts', data),
    update: (id: number, data: any) => api.patch(`/districts/${id}`, data),
    delete: (id: number) => api.delete(`/districts/${id}`),
};

// Wards APIs
export const wardsApi = {
    getAll: (params?: Record<string, string>) => api.get('/wards', { params }),
    getByDistrict: (districtId: number) => api.get(`/wards/by-district/${districtId}`),
    getOne: (id: number) => api.get(`/wards/${id}`),
    create: (data: any) => api.post('/wards', data),
    update: (id: number, data: any) => api.patch(`/wards/${id}`, data),
    delete: (id: number) => api.delete(`/wards/${id}`),
};

// Streets APIs
export const streetsApi = {
    getAll: (params?: Record<string, string>) => api.get('/streets', { params }),
    search: (keyword: string) => api.get('/streets/search', { params: { keyword } }),
    getByWard: (wardId: number) => api.get(`/streets/ward/${wardId}`),
    getOne: (id: number) => api.get(`/streets/${id}`),
    create: (data: any) => api.post('/streets', data),
    update: (id: number, data: any) => api.patch(`/streets/${id}`, data),
    delete: (id: number) => api.delete(`/streets/${id}`),
};

// Users APIs
export const usersApi = {
    getAll: (params?: Record<string, string>) => api.get('/users', { params }),
    getRoles: () => api.get('/users/roles'),
    getOne: (id: number) => api.get(`/users/${id}`),
    create: (data: any) => api.post('/users', data),
    update: (id: number, data: any) => api.patch(`/users/${id}`, data),
    delete: (id: number) => api.delete(`/users/${id}`),
};

// Customers APIs
export const customersApi = {
    getAll: (params?: Record<string, string>) => api.get('/customers', { params }),
    getTypes: () => api.get('/customers/types'),
    searchHgd: (term: string, limit?: number) =>
        api.get('/customers/search-hgd', { params: { term, limit: limit || 20 } }),
    getOne: (id: number) => api.get(`/customers/${id}`),
    create: (data: any) => api.post('/customers', data),
    update: (id: number, data: any) => api.patch(`/customers/${id}`, data),
    delete: (id: number) => api.delete(`/customers/${id}`),
};

// Agents APIs
export const agentsApi = {
    getAll: (params?: Record<string, string>) => api.get('/agents', { params }),
    getOne: (id: number) => api.get(`/agents/${id}`),
    create: (data: any) => api.post('/agents', data),
    update: (id: number, data: any) => api.patch(`/agents/${id}`, data),
    delete: (id: number) => api.delete(`/agents/${id}`),
};

// Materials APIs
export const materialsApi = {
    getAll: (params?: Record<string, string>) => api.get('/materials', { params }),
    getTypes: () => api.get('/materials/types'),
    getDropdown: () => api.get('/materials/dropdown'),
    getOne: (id: number) => api.get(`/materials/${id}`),
    create: (data: any) => api.post('/materials', data),
    update: (id: number, data: any) => api.patch(`/materials/${id}`, data),
    delete: (id: number) => api.delete(`/materials/${id}`),
};

// Material Types APIs
export const materialTypesApi = {
    getAll: (params?: Record<string, string>) => api.get('/material-types', { params }),
    getDropdown: () => api.get('/material-types/dropdown'),
    getOne: (id: number) => api.get(`/material-types/${id}`),
    create: (data: any) => api.post('/material-types', data),
    update: (id: number, data: any) => api.patch(`/material-types/${id}`, data),
    delete: (id: number) => api.delete(`/material-types/${id}`),
};

// Menus APIs
export const menusApi = {
    getAll: (params?: Record<string, string>) => api.get('/menus', { params }),
    getTree: () => api.get('/menus/tree'),
    getParents: () => api.get('/menus/parents'),
    getOne: (id: number) => api.get(`/menus/${id}`),
    create: (data: any) => api.post('/menus', data),
    update: (id: number, data: any) => api.patch(`/menus/${id}`, data),
    delete: (id: number) => api.delete(`/menus/${id}`),
};

// Roles APIs
export const rolesApi = {
    getAll: (params?: Record<string, string>) => api.get('/roles', { params }),
    getOne: (id: number) => api.get(`/roles/${id}`),
    create: (data: any) => api.post('/roles', data),
    update: (id: number, data: any) => api.patch(`/roles/${id}`, data),
    delete: (id: number) => api.delete(`/roles/${id}`),
};

// User Profiles APIs
export const userProfilesApi = {
    getDropdowns: () => api.get('/user-profiles/dropdowns'),
    getByUserId: (userId: number) => api.get(`/user-profiles/user/${userId}`),
    getOne: (id: number) => api.get(`/user-profiles/${id}`),
    create: (data: any) => api.post('/user-profiles', data),
    update: (id: number, data: any) => api.patch(`/user-profiles/${id}`, data),
    upsertByUserId: (userId: number, data: any) => api.patch(`/user-profiles/user/${userId}`, data),
    delete: (id: number) => api.delete(`/user-profiles/${id}`),
};

// Reports APIs
export const reportsApi = {
    getStaffMovement: (dateFrom?: string, dateTo?: string) =>
        api.get('/reports/staff-movement', { params: { dateFrom, dateTo } }),
    getStaffMovementByDepartment: (dateFrom?: string, dateTo?: string) =>
        api.get('/reports/staff-movement-by-department', { params: { dateFrom, dateTo } }),
    getStaffMovementDetails: (month: string, type: 'join' | 'leave', positionWork?: number) =>
        api.get('/reports/staff-movement-details', { params: { month, type, positionWork } }),
};

// Sells APIs (Đơn Hộ)
export const sellsApi = {
    getAll: (params?: Record<string, any>) => api.get('/sells', { params }),
    getDropdowns: () => api.get('/sells/dropdowns'),
    getReport: (params?: Record<string, any>) => api.get('/sells/report', { params }),
    getDashboard: (params?: Record<string, any>) => api.get('/sells/dashboard', { params }),
    getOne: (id: number) => api.get(`/sells/${id}`),
    create: (data: any) => api.post('/sells', data),
    update: (id: number, data: any) => api.patch(`/sells/${id}`, data),
    updateStatus: (id: number, status: number, statusCancel?: number) =>
        api.patch(`/sells/${id}/status`, { status, statusCancel }),
    delete: (id: number) => api.delete(`/sells/${id}`),
};
