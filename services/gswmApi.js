import axios from 'axios'

// Create axios instance for GSWM API
const gswmAxios = axios.create({
    baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000',
    headers: {
        'Content-Type': 'application/json'
    }
})

// Add token to requests
gswmAxios.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token') || sessionStorage.getItem('token')
        if (token) {
            config.headers.Authorization = `Bearer ${token}`
        }
        return config
    },
    (error) => {
        return Promise.reject(error)
    }
)

// GSWM API Services
export const gswmApi = {
    // Dashboard
    dashboard: {
        getDevices: (params) => gswmAxios.get('/api/device/search', { params }),
        getStats: (params) => gswmAxios.get('/api/devices/stats', { params }),
        exportReport: (params) => gswmAxios.get('/api/devices/export-dashboard-report', { 
            params,
            responseType: 'blob'
        })
    },

    // Devices
    devices: {
        getAll: (params) => gswmAxios.get('/api/device/search', { params }),
        getById: (id) => gswmAxios.get(`/api/device/${id}`),
        create: (data) => gswmAxios.post('/api/device', data),
        update: (id, data) => gswmAxios.put(`/api/device/${id}`, data),
        delete: (id) => gswmAxios.delete(`/api/device/${id}`),
        checkExist: (params) => gswmAxios.get('/api/v2/device/check', { params }),
        importExcel: (data) => gswmAxios.post('/api/device/import', data),
        exportTemplate: (data) => gswmAxios.post('/api/device/export-template', data)
    },

    // Customers
    customers: {
        getAll: (params) => gswmAxios.get('/api/customers', { params }),
        getById: (id) => gswmAxios.get(`/api/customers/${id}`),
        create: (data) => gswmAxios.post('/api/customers', data),
        update: (id, data) => gswmAxios.put(`/api/customers/${id}`, data),
        delete: (id) => gswmAxios.delete(`/api/customers/${id}`)
    },

    // Commands (Down Link Commands)
    commands: {
        getAll: (params) => gswmAxios.get('/api/down-link-command/search', { params }),
        create: (data) => gswmAxios.post('/api/down-link-command/create', data),
        delete: (id) => gswmAxios.delete(`/api/down-link-command/delete/${id}`),
        getReturnCommands: (params) => gswmAxios.get('/api/return-cmd/search', { params })
    },

    // Original Data
    originalData: {
        getAll: (params) => gswmAxios.get('/api/original-data/search', { params }),
        export: (params) => gswmAxios.get('/api/original-data/export-report', {
            params,
            responseType: 'blob'
        }),
        sync: () => gswmAxios.post('/api/original-data/sync'),
        syncTime: () => gswmAxios.post('/api/original-data/sync-time')
    },

    // Warnings
    warnings: {
        getAll: (params) => gswmAxios.get('/api/device/warning/search', { params }),
        resolve: (id) => gswmAxios.put(`/api/device/warning/${id}`),
        export: (params) => gswmAxios.get('/api/warnings/export', {
            params,
            responseType: 'blob'
        })
    },

    // Replacements
    replacements: {
        getAll: (params) => gswmAxios.get('/api/replacements', { params }),
        getById: (id) => gswmAxios.get(`/api/replacement/${id}`),
        create: (data) => gswmAxios.post('/api/replacement', data),
        update: (id, data) => gswmAxios.put(`/api/replacement/${id}`, data),
        delete: (id) => gswmAxios.delete(`/api/replacement/${id}`),
        import: (data) => gswmAxios.post('/api/replacement/import', data),
        exportTemplate: (data) => gswmAxios.post('/api/replacement/export-template', data)
    },

    // Configurations
    configs: {
        getAll: (params) => gswmAxios.get('/api/configs', { params }),
        getById: (id) => gswmAxios.get(`/api/config/${id}`),
        create: (data) => gswmAxios.post('/api/config', data),
        update: (id, data) => gswmAxios.put(`/api/config/${id}`, data),
        updateV2: (id, data) => gswmAxios.put(`/api/v2/config/${id}`, data),
        delete: (id) => gswmAxios.delete(`/api/config/${id}`),
        import: (data) => gswmAxios.post('/api/config/import', data),
        exportTemplate: (data) => gswmAxios.post('/api/config/export-template', data)
    },

    // Master Data
    masterData: {
        search: (params) => gswmAxios.get('/api/master-data/search', { params }),
        getCategory: (params) => gswmAxios.get('/api/master-data/category', { params }),
        getCommunity: () => gswmAxios.get('/api/master-data/search', { params: { type: 'COMMUNITY' } })
    },

    // User Info
    user: {
        getInfo: () => gswmAxios.get('/api/getUserInfo')
    }
}

export default gswmApi
