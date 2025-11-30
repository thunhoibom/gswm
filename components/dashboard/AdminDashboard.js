import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import {
    Users, FileText, Calendar, Clock, Shield, Database,
    Activity, BarChart3, Loader2, List, Settings, ArrowRight
} from 'lucide-react';
import { StatCard, QuickAction, ActivityItem, LoadingSkeleton, ChartCard, EmptyState } from './DashboardComponents';
import api, { apiMethods } from '../../services/api';

const AdminDashboard = () => {
    const router = useRouter();
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState({
        totalUsers: 0,
        totalEvidences: 0,
        activeYears: 0,
        pendingReports: 0,
    });
    const [activities, setActivities] = useState([]);
    const [chartData, setChartData] = useState({
        userStatus: [],
        evidenceStatus: [],
        reportType: []
    });
    const [error, setError] = useState(null);

    useEffect(() => {
        fetchDashboardData();
    }, []);

    const fetchDashboardData = async () => {
        try {
            setLoading(true);

            // 1. Fetch Admin Stats (API: /api/dashboard/admin/stats)
            // Sử dụng api.get vì đã import 'api' ở trên
            const statsResult = await api.get('/api/dashboard/admin/stats');
            const data = statsResult.data.data;

            // Chuyển đổi dữ liệu thống kê trạng thái thành mảng cho biểu đồ
            const userStatusData = Object.keys(data.userStatusStats || {}).map(key => ({
                name: key.charAt(0).toUpperCase() + key.slice(1),
                count: data.userStatusStats[key],
                fill: key === 'active' ? '#10B981' : key === 'pending' ? '#3B82F6' : key === 'inactive' ? '#F59E0B' : '#EF4444'
            }));

            const evidenceStatusData = Object.keys(data.evidenceStatusStats || {}).map(key => ({
                name: key.charAt(0).toUpperCase() + key.slice(1).replace('_', ' '),
                count: data.evidenceStatusStats[key]
            }));

            const reportTypeData = Object.keys(data.reportTypeStats || {}).map(key => ({
                name: key.charAt(0).toUpperCase() + key.slice(1).replace('_', ' '),
                count: data.reportTypeStats[key]
            }));


            setStats(prev => ({
                ...prev,
                totalUsers: data.totalUsers || 0,
                totalEvidences: data.totalEvidences || 0,
                activeYears: data.activeYears || 0,
                pendingReports: data.reportStatusStats?.submitted || data.reportStatusStats?.public || 0
            }));

            setChartData({
                userStatus: userStatusData,
                evidenceStatus: evidenceStatusData,
                reportType: reportTypeData
            });


            // 2. Fetch Recent Activities (API: /activity-logs)
            // Sửa lỗi: Sử dụng apiMethods đã định nghĩa trong api.js, không cần fetch thủ công và params
            // Giả sử apiMethods.activityLogs.getAll đã được định nghĩa đúng trong file api.js
            const activitiesResult = await apiMethods.activityLogs.getAll({ limit: 5, sortOrder: 'desc' });
            setActivities(activitiesResult.data.logs || []);


        } catch (err) {
            console.error('Error fetching dashboard data:', err);
            // Kiểm tra cấu trúc lỗi Axios để lấy message
            setError(err.response?.data?.message || 'Không thể tải dữ liệu dashboard');
        } finally {
            setLoading(false);
        }
    };

    const formatTimeAgo = (date) => {
        if (!date) return 'Vừa xong';
        const now = new Date();
        const createdAt = new Date(date);
        const diff = Math.floor((now - createdAt) / 1000);

        if (diff < 60) return `${diff} giây trước`;
        if (diff < 3600) return `${Math.floor(diff / 60)} phút trước`;
        if (diff < 86400) return `${Math.floor(diff / 3600)} giờ trước`;
        return `${Math.floor(diff / 86400)} ngày trước`;
    };

    return (
        <div className="space-y-8">
            <div className="bg-gradient-to-r from-indigo-700 to-purple-600 rounded-2xl shadow-xl p-10 text-white">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-4xl font-extrabold mb-2">Chào mừng, Quản trị viên!</h1>
                        <p className="text-indigo-200 text-lg">Tổng quan hệ thống và quản lý năm học</p>
                    </div>
                    <Shield className="w-20 h-20 opacity-30" />
                </div>
            </div>

            {error && <div className="bg-red-100 text-red-700 p-4 rounded-xl border border-red-300">{error}</div>}

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard
                    title="Tổng Người Dùng"
                    value={stats.totalUsers}
                    icon={Users}
                    color="bg-blue-600"
                    loading={loading}
                />
                <StatCard
                    title="Tổng Minh Chứng"
                    value={stats.totalEvidences}
                    icon={FileText}
                    color="bg-green-600"
                    loading={loading}
                />
                <StatCard
                    title="Năm Học Hiện Tại"
                    value={stats.activeYears}
                    icon={Calendar}
                    color="bg-purple-600"
                    loading={loading}
                />
                <StatCard
                    title="Báo Cáo Chờ Duyệt"
                    value={stats.pendingReports}
                    icon={Clock}
                    color="bg-orange-600"
                    loading={loading}
                />
            </div>

            {/* Charts Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <ChartCard
                    title="Phân bố Người dùng theo Trạng thái"
                    data={chartData.userStatus}
                    type="pie"
                    dataKey="count"
                    nameKey="name"
                    loading={loading}
                    colors={['#10B981', '#3B82F6', '#F59E0B', '#EF4444']}
                />
                <ChartCard
                    title="Trạng thái Minh chứng"
                    data={chartData.evidenceStatus}
                    type="bar"
                    dataKey="count"
                    nameKey="name"
                    loading={loading}
                    colors={['#14B8A6']}
                />
                <ChartCard
                    title="Phân loại Báo cáo"
                    data={chartData.reportType}
                    type="bar"
                    dataKey="count"
                    nameKey="name"
                    loading={loading}
                    colors={['#8B5CF6']}
                />
            </div>

            {/* Activity Log */}
            <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-6">
                <div className="flex items-center justify-between mb-4">
                    <h3 className="text-xl font-bold text-gray-900 flex items-center">
                        <Activity className="w-5 h-5 mr-2 text-indigo-600" />
                        Nhật ký Hoạt động Gần đây
                    </h3>
                    <button
                        onClick={() => router.push('/admin/activity-logs')}
                        className="text-sm text-indigo-600 hover:text-indigo-700 font-medium"
                    >
                        Xem chi tiết <ArrowRight className="w-4 h-4 inline ml-1" />
                    </button>
                </div>

                {loading ? (
                    <LoadingSkeleton count={5} />
                ) : activities.length > 0 ? (
                    <div className="space-y-2">
                        {activities.map((activity) => (
                            <ActivityItem
                                key={activity._id}
                                action={activity.description}
                                user={activity.userId?.fullName || 'Hệ thống'}
                                time={formatTimeAgo(activity.createdAt)}
                                type={activity.action}
                                severity={activity.severity}
                            />
                        ))}
                    </div>
                ) : (
                    <EmptyState
                        icon={Activity}
                        title="Không có hoạt động gần đây"
                        description="Hệ thống đang chờ lệnh mới"
                    />
                )}
            </div>

            {/* Quick Actions */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <QuickAction
                    title="Quản lý Người dùng"
                    description="Thêm/Sửa/Xóa tài khoản"
                    icon={Users}
                    color="bg-blue-500"
                    href="/admin/users"
                />
                <QuickAction
                    title="Tạo Năm học Mới"
                    description="Khởi tạo chu trình đánh giá mới"
                    icon={Calendar}
                    color="bg-purple-500"
                    href="/admin/academic-years"
                />
                <QuickAction
                    title="Cấu hình Hệ thống"
                    description="Quản lý quyền và cài đặt"
                    icon={Settings}
                    color="bg-pink-500"
                    href="/admin/settings"
                />
                <QuickAction
                    title="Báo cáo Tổng thể"
                    description="Xem chi tiết các báo cáo đã duyệt"
                    icon={BarChart3}
                    color="bg-teal-500"
                    href="/reports?status=approved"
                />
            </div>

        </div>
    );
};

export default AdminDashboard;