import { useState, useEffect } from 'react'
import {
    Activity,
    AlertCircle,
    TrendingUp,
    TrendingDown,
    Wifi,
    WifiOff,
    Signal,
    Battery,
    Droplet,
    Search,
    Download,
    Filter,
    X,
    ChevronDown,
    ChevronUp,
    Eye,
    AlertTriangle,
    CheckCircle
} from 'lucide-react'
import toast from 'react-hot-toast'
import { gswmApi } from '../../services/gswmApi'

export default function GswmDashboard() {
    const [devices, setDevices] = useState([])
    const [stats, setStats] = useState(null)
    const [loading, setLoading] = useState(true)
    const [currentPage, setCurrentPage] = useState(1)
    const [pageSize, setPageSize] = useState(10)
    const [totalItems, setTotalItems] = useState(0)
    const [search, setSearch] = useState('')
    const [custId, setCustId] = useState('')
    const [activeTab, setActiveTab] = useState('all')
    const [isFilterOpen, setIsFilterOpen] = useState(false)

    useEffect(() => {
        fetchDashboardData()

        // Auto refresh every 20 seconds
        const interval = setInterval(() => {
            fetchDashboardData()
        }, 20000)

        return () => clearInterval(interval)
    }, [currentPage, pageSize, activeTab])

    const fetchDashboardData = async () => {
        try {
            setLoading(true)

            // Build params based on active tab
            const params = {
                page: currentPage,
                size: pageSize,
                keyWord: search || undefined,
                customerId: custId || undefined,
                status: ['online', 'offline'].includes(activeTab) ? activeTab : undefined,
                warning: activeTab === 'warning' ? true : undefined,
                rsrp: ['RSRP_STRONG', 'RSRP_NORMAL', 'RSRP_LOW'].includes(activeTab) ? activeTab : undefined
            }

            // Fetch data from real API
            const response = await gswmApi.dashboard.getDevices(params)

            if (response.data?.data) {
                const devices = response.data.data.map((item, index) => ({
                    ...item,
                    stt: (currentPage - 1) * pageSize + 1 + index
                }))
                setDevices(devices)
                setTotalItems(response.data?.meta?.total || 0)
                setStats(response.data?.meta?.countDetail || null)
            }

        } catch (error) {
            console.error('Error fetching dashboard data:', error)
            toast.error('Không thể tải dữ liệu dashboard')
        } finally {
            setLoading(false)
        }
    }

    const handleSearch = () => {
        setCurrentPage(1)
        fetchDashboardData()
    }

    const handleClearFilter = () => {
        setSearch('')
        setCustId('')
        setActiveTab('all')
        setCurrentPage(1)
        fetchDashboardData()
    }

    const handleExport = async () => {
        try {
            toast.loading('Đang xuất báo cáo...')
            
            // Import downloadBlobFile
            const { downloadBlobFile } = await import('../../utils/helpers')
            
            // Build export params based on current filters
            const exportParams = {
                keyWord: search || undefined,
                customerId: custId || undefined,
                status: ['online', 'offline'].includes(activeTab) ? activeTab : undefined,
                warning: activeTab === 'warning' ? true : undefined,
                rsrp: ['RSRP_STRONG', 'RSRP_NORMAL', 'RSRP_LOW'].includes(activeTab) ? activeTab : undefined
            }
            
            // Call API to export (adjust endpoint as needed)
            await downloadBlobFile(
                '/api/gswm/export-dashboard',
                'GSWM_Dashboard_Report.xlsx',
                exportParams,
                'GET'
            )
            
            toast.dismiss()
            toast.success('Xuất báo cáo thành công')
        } catch (error) {
            toast.dismiss()
            toast.error('Lỗi khi xuất báo cáo')
            console.error('Export error:', error)
        }
    }

    const StatCard = ({ title, value, icon: Icon, color, trend, onClick }) => (
        <div
            className={`bg-white rounded-xl shadow-md p-6 border-2 transition-all duration-200 ${onClick ? 'cursor-pointer hover:shadow-xl hover:scale-105' : ''
                }`}
            style={{ borderColor: '#E5E7EB' }}
            onClick={onClick}
        >
            <div className="flex items-center justify-between">
                <div className="flex-1">
                    <p className="text-sm font-medium text-gray-600 mb-1">{title}</p>
                    <p className="text-3xl font-bold" style={{ color }}>{value || 0}</p>
                    {trend && (
                        <div className="flex items-center mt-2 text-sm">
                            {trend > 0 ? (
                                <TrendingUp className="h-4 w-4 text-green-500 mr-1" />
                            ) : (
                                <TrendingDown className="h-4 w-4 text-red-500 mr-1" />
                            )}
                            <span className={trend > 0 ? 'text-green-600' : 'text-red-600'}>
                                {Math.abs(trend)}%
                            </span>
                        </div>
                    )}
                </div>
                <div
                    className="w-16 h-16 rounded-full flex items-center justify-center"
                    style={{ backgroundColor: `${color}15` }}
                >
                    <Icon className="h-8 w-8" style={{ color }} />
                </div>
            </div>
        </div>
    )

    const DonutChart = ({ data, colors, labels, onSegmentClick }) => {
        console.log('data::::', data);

        const total = data.reduce((sum, val) => sum + val, 0)
        if (total === 0) return null

        const radius = 30
        const circumference = 2 * Math.PI * radius

        // Calculate cumulative percentages
        let cumulativePercent = 0

        return (
            <div className="relative w-48 h-48 mx-auto">
                <svg viewBox="0 0 100 100" style={{ transform: 'rotate(-90deg)' }}>
                    {data.map((value, index) => {
                        const percentage = (value / total) * 100
                        const strokeDasharray = `${percentage} ${100 - percentage}`
                        const strokeDashoffset = -cumulativePercent

                        cumulativePercent += percentage

                        return (
                            <circle
                                key={index}
                                cx="50"
                                cy="50"
                                r={radius}
                                fill="none"
                                stroke={colors[index]}
                                strokeWidth="12"
                                strokeDasharray={strokeDasharray}
                                strokeDashoffset={strokeDashoffset}
                                pathLength="100"
                                className={onSegmentClick ? "cursor-pointer hover:opacity-80 transition-opacity" : ""}
                                onClick={() => onSegmentClick && onSegmentClick(index)}
                                style={{ transition: 'stroke-dashoffset 0.3s ease' }}
                            />
                        )
                    })}
                </svg>
                <div className="absolute inset-0 flex items-center justify-center flex-col">
                    <span className="text-2xl font-bold text-gray-800">{total}</span>
                    <span className="text-xs text-gray-500">Tổng</span>
                </div>
            </div>
        )
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 p-6">
            <div className="max-w-7xl mx-auto">
                {/* Header */}
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-gray-800 mb-2">
                        Dashboard Giám sát Thiết bị
                    </h1>
                    <p className="text-gray-600">
                        Tổng quan trạng thái và hoạt động của hệ thống
                    </p>
                </div>

                {/* Stats Cards */}
                {stats && (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                        <StatCard
                            title="Tổng thiết bị"
                            value={stats.total_devices}
                            icon={Activity}
                            color="#3B82F6"
                            onClick={() => setActiveTab('all')}
                        />
                        <StatCard
                            title="Online"
                            value={stats.total_online}
                            icon={Wifi}
                            color="#10B981"
                            onClick={() => setActiveTab('online')}
                        />
                        <StatCard
                            title="Offline"
                            value={stats.total_offline}
                            icon={WifiOff}
                            color="#EF4444"
                            onClick={() => setActiveTab('offline')}
                        />
                        <StatCard
                            title="Cảnh báo"
                            value={stats.alarm}
                            icon={AlertCircle}
                            color="#F59E0B"
                            onClick={() => setActiveTab('warning')}
                        />
                    </div>
                )}

                {/* Charts Section */}
                {stats && (
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
                        {/* Online/Offline Chart */}
                        <div className="bg-white rounded-xl shadow-md p-6 border-2" style={{ borderColor: '#E5E7EB' }}>
                            <h3 className="text-lg font-bold text-gray-800 mb-4 text-center">
                                Trạng thái kết nối
                            </h3>
                            <DonutChart
                                data={[Number(stats.total_online), Number(stats.total_offline)]}
                                colors={['#10B981', '#EF4444']}
                                labels={['Online', 'Offline']}
                                onSegmentClick={(index) => setActiveTab(index === 0 ? 'online' : 'offline')}
                            />
                            <div className="mt-4 space-y-2">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center">
                                        <div className="w-3 h-3 rounded-full bg-green-500 mr-2"></div>
                                        <span className="text-sm text-gray-600">Online</span>
                                    </div>
                                    <span className="text-sm font-bold text-gray-800">{stats.total_online}</span>
                                </div>
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center">
                                        <div className="w-3 h-3 rounded-full bg-red-500 mr-2"></div>
                                        <span className="text-sm text-gray-600">Offline</span>
                                    </div>
                                    <span className="text-sm font-bold text-gray-800">{stats.total_offline}</span>
                                </div>
                            </div>
                        </div>

                        {/* Warning Card */}
                        <div className="bg-white rounded-xl shadow-md p-6 border-2 cursor-pointer hover:shadow-xl transition-all"
                            style={{ borderColor: '#E5E7EB' }}
                            onClick={() => setActiveTab('warning')}>
                            <h3 className="text-lg font-bold text-gray-800 mb-4 text-center">
                                Cảnh báo
                            </h3>
                            <div className="flex flex-col items-center justify-center h-48">
                                <AlertTriangle className="h-20 w-20 text-orange-500 mb-4" />
                                <p className="text-4xl font-bold text-orange-500">{stats.alarm}</p>
                                <p className="text-sm text-gray-600 mt-2">Thiết bị có cảnh báo</p>
                            </div>
                        </div>

                        {/* Signal Strength Chart */}
                        <div className="bg-white rounded-xl shadow-md p-6 border-2" style={{ borderColor: '#E5E7EB' }}>
                            <h3 className="text-lg font-bold text-gray-800 mb-4 text-center">
                                Cường độ tín hiệu
                            </h3>
                            <DonutChart
                                data={[stats.rsrp_strong, stats.rsrp_normal, stats.rsrp_low]}
                                colors={['#10B981', '#F59E0B', '#EF4444']}
                                labels={['Tốt', 'Trung bình', 'Yếu']}
                                onSegmentClick={(index) => {
                                    const tabs = ['RSRP_STRONG', 'RSRP_NORMAL', 'RSRP_LOW']
                                    setActiveTab(tabs[index])
                                }}
                            />
                            <div className="mt-4 space-y-2">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center">
                                        <div className="w-3 h-3 rounded-full bg-green-500 mr-2"></div>
                                        <span className="text-sm text-gray-600">Tốt</span>
                                    </div>
                                    <span className="text-sm font-bold text-gray-800">{stats.rsrp_strong}</span>
                                </div>
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center">
                                        <div className="w-3 h-3 rounded-full bg-yellow-500 mr-2"></div>
                                        <span className="text-sm text-gray-600">Trung bình</span>
                                    </div>
                                    <span className="text-sm font-bold text-gray-800">{stats.rsrp_normal}</span>
                                </div>
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center">
                                        <div className="w-3 h-3 rounded-full bg-red-500 mr-2"></div>
                                        <span className="text-sm text-gray-600">Yếu</span>
                                    </div>
                                    <span className="text-sm font-bold text-gray-800">{stats.rsrp_low}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* Filters */}
                <div className="bg-white rounded-xl shadow-md p-6 mb-6 border-2" style={{ borderColor: '#E5E7EB' }}>
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                        <div>
                            <input
                                type="text"
                                placeholder="Tìm Serial, IMEI..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                                className="w-full px-4 py-2 border-2 rounded-lg focus:outline-none focus:border-blue-500"
                                style={{ borderColor: '#E5E7EB' }}
                            />
                        </div>
                        <div>
                            <input
                                type="text"
                                placeholder="Tìm mã KH, tên KH..."
                                value={custId}
                                onChange={(e) => setCustId(e.target.value)}
                                onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                                className="w-full px-4 py-2 border-2 rounded-lg focus:outline-none focus:border-blue-500"
                                style={{ borderColor: '#E5E7EB' }}
                            />
                        </div>
                        <button
                            onClick={handleSearch}
                            className="flex items-center justify-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
                        >
                            <Search className="h-5 w-5 mr-2" />
                            Tìm kiếm
                        </button>
                        <div className="flex gap-2">
                            <button
                                onClick={handleClearFilter}
                                className="flex-1 flex items-center justify-center px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors font-medium"
                            >
                                <X className="h-5 w-5 mr-2" />
                                Xóa lọc
                            </button>
                            <button
                                onClick={handleExport}
                                className="flex-1 flex items-center justify-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-medium"
                            >
                                <Download className="h-5 w-5 mr-2" />
                                Xuất
                            </button>
                        </div>
                    </div>
                </div>

                {/* Tabs */}
                <div className="bg-white rounded-xl shadow-md border-2 overflow-hidden" style={{ borderColor: '#E5E7EB' }}>
                    <div className="flex border-b-2 overflow-x-auto" style={{ borderColor: '#E5E7EB' }}>
                        {[
                            { key: 'all', label: 'Tất cả' },
                            { key: 'online', label: 'Online' },
                            { key: 'offline', label: 'Offline' },
                            { key: 'warning', label: 'Cảnh báo' },
                            { key: 'RSRP_STRONG', label: 'Sóng tốt' },
                            { key: 'RSRP_NORMAL', label: 'Sóng TB' },
                            { key: 'RSRP_LOW', label: 'Sóng yếu' }
                        ].map((tab) => (
                            <button
                                key={tab.key}
                                onClick={() => {
                                    setActiveTab(tab.key)
                                    setCurrentPage(1)
                                }}
                                className={`px-6 py-4 font-bold text-sm whitespace-nowrap transition-all ${activeTab === tab.key
                                        ? 'text-blue-600 border-b-4 border-blue-600 bg-blue-50'
                                        : 'text-gray-600 hover:text-blue-600 hover:bg-blue-50'
                                    }`}
                            >
                                {tab.label}
                            </button>
                        ))}
                    </div>

                    {/* Table */}
                    <div className="p-6">
                        {loading ? (
                            <div className="flex items-center justify-center py-12">
                                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
                            </div>
                        ) : devices.length === 0 ? (
                            <div className="text-center py-12">
                                <Activity className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                                <p className="text-gray-500 font-medium">Không có dữ liệu thiết bị</p>
                                <p className="text-gray-400 text-sm mt-2">Dữ liệu sẽ được cập nhật tự động</p>
                            </div>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="w-full">
                                    <thead>
                                        <tr className="border-b-2" style={{ borderColor: '#E5E7EB' }}>
                                            <th className="text-left py-3 px-4 font-bold text-gray-700">STT</th>
                                            <th className="text-left py-3 px-4 font-bold text-gray-700">Trạng thái</th>
                                            <th className="text-left py-3 px-4 font-bold text-gray-700">Thiết bị</th>
                                            <th className="text-left py-3 px-4 font-bold text-gray-700">Khách hàng</th>
                                            <th className="text-left py-3 px-4 font-bold text-gray-700">Cường độ sóng</th>
                                            <th className="text-left py-3 px-4 font-bold text-gray-700">Pin</th>
                                            <th className="text-left py-3 px-4 font-bold text-gray-700">Chỉ số</th>
                                            <th className="text-left py-3 px-4 font-bold text-gray-700">Cảnh báo</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {devices.map((device) => {
                                            const isOnline = device.status === 'online'
                                            const rsrp = device.rsrp || 0
                                            const batteryCapacity = device.battery_capacity || 0
                                            const meterReading = device.meter_reading ? (device.meter_reading / 1000).toFixed(3) : '0.000'

                                            // Determine signal color
                                            let signalColor = rsrp >= -100 ? 'text-green-600' : rsrp >= -110 ? 'text-yellow-600' : 'text-red-600'
                                            let signalBg = rsrp >= -100 ? 'bg-green-100' : rsrp >= -110 ? 'bg-yellow-100' : 'bg-red-100'

                                            // Check warnings
                                            let hasWarning = false
                                            try {
                                                const warningData = JSON.parse(device['/82/0'] || '{}')
                                                hasWarning = warningData.magneticAttackStatus ||
                                                    warningData.happenedMagneticAttack ||
                                                    warningData.antiDemolition ||
                                                    warningData.happenedAntiDemolition ||
                                                    warningData.leakStatus
                                            } catch (e) { }

                                            return (
                                                <tr key={device.id} className="border-b hover:bg-blue-50 transition-colors" style={{ borderColor: '#E5E7EB' }}>
                                                    <td className="py-3 px-4 text-sm text-gray-700">{device.stt}</td>
                                                    <td className="py-3 px-4">
                                                        <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold ${isOnline ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                                                            }`}>
                                                            {isOnline ? <Wifi className="h-3 w-3 mr-1" /> : <WifiOff className="h-3 w-3 mr-1" />}
                                                            {isOnline ? 'ONLINE' : 'OFFLINE'}
                                                        </span>
                                                    </td>
                                                    <td className="py-3 px-4">
                                                        <div className="text-sm font-bold text-blue-600">{device.serial_no}</div>
                                                        <div className="text-xs text-gray-500">{device.model}</div>
                                                    </td>
                                                    <td className="py-3 px-4">
                                                        <div className="text-sm font-medium text-gray-700">{device.customer_id}</div>
                                                        <div className="text-xs text-gray-500">{device.customer_name}</div>
                                                    </td>
                                                    <td className="py-3 px-4">
                                                        <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold ${signalBg} ${signalColor}`}>
                                                            <Signal className="h-3 w-3 mr-1" />
                                                            {rsrp} dBm
                                                        </span>
                                                    </td>
                                                    <td className="py-3 px-4">
                                                        <span className="inline-flex items-center text-sm font-bold text-gray-700">
                                                            <Battery className="h-4 w-4 mr-1 text-green-600" />
                                                            {batteryCapacity}%
                                                        </span>
                                                    </td>
                                                    <td className="py-3 px-4">
                                                        <span className="inline-flex items-center text-sm font-bold text-blue-600">
                                                            <Droplet className="h-4 w-4 mr-1" />
                                                            {meterReading} m³
                                                        </span>
                                                    </td>
                                                    <td className="py-3 px-4">
                                                        {hasWarning ? (
                                                            <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-red-100 text-red-700">
                                                                <AlertTriangle className="h-3 w-3 mr-1" />
                                                                Có cảnh báo
                                                            </span>
                                                        ) : (
                                                            <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-gray-100 text-gray-600">
                                                                <CheckCircle className="h-3 w-3 mr-1" />
                                                                Bình thường
                                                            </span>
                                                        )}
                                                    </td>
                                                </tr>
                                            )
                                        })}
                                    </tbody>
                                </table>
                            </div>
                        )}

                        {/* Pagination */}
                        {totalItems > 0 && (
                            <div className="flex items-center justify-between mt-6 pt-6 border-t-2" style={{ borderColor: '#E5E7EB' }}>
                                <div className="text-sm text-gray-600">
                                    Hiển thị {((currentPage - 1) * pageSize) + 1} - {Math.min(currentPage * pageSize, totalItems)} của {totalItems} bản ghi
                                </div>
                                <div className="flex items-center gap-2">
                                    <button
                                        onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                                        disabled={currentPage === 1}
                                        className="px-4 py-2 border-2 rounded-lg font-medium disabled:opacity-50 disabled:cursor-not-allowed hover:bg-blue-50 transition-colors"
                                        style={{ borderColor: '#E5E7EB' }}
                                    >
                                        Trước
                                    </button>
                                    <span className="px-4 py-2 font-medium text-gray-700">
                                        Trang {currentPage}
                                    </span>
                                    <button
                                        onClick={() => setCurrentPage(p => p + 1)}
                                        disabled={currentPage * pageSize >= totalItems}
                                        className="px-4 py-2 border-2 rounded-lg font-medium disabled:opacity-50 disabled:cursor-not-allowed hover:bg-blue-50 transition-colors"
                                        style={{ borderColor: '#E5E7EB' }}
                                    >
                                        Sau
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    )
}
