import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import {
    FileText, Clock, CheckCircle, Target, UserCheck, Plus,
    BarChart3, ArrowRight, Loader2, ClipboardCheck, List
} from 'lucide-react';
import { StatCard, QuickAction, LoadingSkeleton, EmptyState, ChartCard } from './DashboardComponents';
import api, { apiMethods } from '../../services/api';

const ManagerDashboard = () => {
    const router = useRouter();
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState({
        totalReports: 0,
        pendingEvaluations: 0,
        completedAssignments: 0
    });
    const [pendingReports, setPendingReports] = useState([]);
    const [chartData, setChartData] = useState({
        reportStatus: [],
        myTaskStatus: [],
        assignmentStatus: []
    });
    const [error, setError] = useState(null);

    useEffect(() => {
        fetchDashboardData();
    }, []);

    const fetchDashboardData = async () => {
        try {
            setLoading(true);

            // 1. Fetch Manager Stats
            const statsResult = await api.get('/api/dashboard/manager/stats');

            const data = statsResult.data.data;
            const formatStats = (rawStats) => Object.keys(rawStats).map(key => ({
                name: key.charAt(0).toUpperCase() + key.slice(1).replace('_', ' '),
                count: rawStats[key]
            }));

            // Cập nhật thống kê chính
            setStats({
                totalReports: Object.values(data.reportStatusStats || {}).reduce((sum, count) => sum + count, 0),
                pendingEvaluations: data.assignmentStatusStats?.accepted || 0,
                completedAssignments: data.assignmentStatusStats?.completed || 0,
            });

            // Cập nhật dữ liệu biểu đồ
            setChartData({
                reportStatus: formatStats(data.reportStatusStats || {}),
                myTaskStatus: formatStats(data.taskStatusStats || {}),
                assignmentStatus: formatStats(data.assignmentStatusStats || {})
            });

            // 2. Fetch Pending Reports (Đã nộp/Công khai)
            setPendingReports(data.pendingReports || []);

        } catch (err) {
            console.error('Error fetching dashboard data:', err);
            setError(err.response?.data?.message || 'Không thể tải dữ liệu dashboard');
        } finally {
            setLoading(false);
        }
    };

    const getStatusBadge = (status) => {
        const statusConfig = {
            submitted: { label: 'Đã nộp', color: 'bg-indigo-100 text-indigo-800' },
            public: { label: 'Công khai', color: 'bg-yellow-100 text-yellow-800' },
            completed: { label: 'Hoàn thành', color: 'bg-green-100 text-green-800' },
        };
        const config = statusConfig[status] || { label: 'Khác', color: 'bg-gray-100 text-gray-800' };
        return (
            <span className={`text-xs px-2 py-1 rounded-full font-medium ${config.color}`}>
                {config.label}
            </span>
        );
    };

    return (
        <div className="space-y-8">
            <div className="bg-gradient-to-r from-blue-600 to-teal-500 rounded-2xl shadow-xl p-10 text-white">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-4xl font-extrabold mb-2">Chào mừng, Quản lý!</h1>
                        <p className="text-blue-100 text-lg">Tổng quan báo cáo và quản lý tiến độ đánh giá</p>
                    </div>
                    <ClipboardCheck className="w-20 h-20 opacity-30" />
                </div>
            </div>

            {error && <div className="bg-red-100 text-red-700 p-4 rounded-xl border border-red-300">{error}</div>}

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <StatCard
                    title="Tổng Báo Cáo"
                    value={stats.totalReports}
                    icon={FileText}
                    color="bg-blue-600"
                    loading={loading}
                />
                <StatCard
                    title="Chờ Phân Công/Đánh Giá"
                    value={stats.pendingEvaluations}
                    icon={Clock}
                    color="bg-orange-600"
                    loading={loading}
                />
                <StatCard
                    title="Phân Công Hoàn Thành"
                    value={stats.completedAssignments}
                    icon={CheckCircle}
                    color="bg-green-600"
                    loading={loading}
                />
            </div>

            {/* Charts Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <ChartCard
                    title="Trạng thái Báo cáo (Tất cả)"
                    data={chartData.reportStatus}
                    type="pie"
                    dataKey="count"
                    nameKey="name"
                    loading={loading}
                    colors={['#4B5563', '#F59E0B', '#10B981', '#3B82F6', '#EF4444']}
                />
                <ChartCard
                    title="Trạng thái Phân công Đánh giá"
                    data={chartData.assignmentStatus}
                    type="bar"
                    dataKey="count"
                    nameKey="name"
                    loading={loading}
                    colors={['#8B5CF6']}
                />
                <ChartCard
                    title="Trạng thái Nhiệm vụ (Task) của tôi"
                    data={chartData.myTaskStatus}
                    type="pie"
                    dataKey="count"
                    nameKey="name"
                    loading={loading}
                    colors={['#10B981', '#3B82F6', '#F59E0B', '#EF4444']}
                />
            </div>

            {/* Reports Needing Review */}
            <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-6">
                <div className="flex items-center justify-between mb-4">
                    <h3 className="text-xl font-bold text-gray-900 flex items-center">
                        <FileText className="w-5 h-5 mr-2 text-indigo-600" />
                        Báo cáo cần Duyệt/Phân công
                    </h3>
                    <button
                        onClick={() => router.push('/reports?status=submitted,public')}
                        className="text-sm text-indigo-600 hover:text-indigo-700 font-medium"
                    >
                        Xem tất cả <ArrowRight className="w-4 h-4 inline ml-1" />
                    </button>
                </div>

                {loading ? (
                    <LoadingSkeleton count={5} />
                ) : pendingReports.length > 0 ? (
                    <div className="space-y-3">
                        {pendingReports.map((report) => (
                            <div
                                key={report._id}
                                className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors cursor-pointer"
                                onClick={() => router.push(`/reports/${report._id}`)}
                            >
                                <div className="flex items-center space-x-3 flex-1 min-w-0">
                                    <List className="w-5 h-5 text-teal-600 flex-shrink-0" />
                                    <div className="min-w-0">
                                        <p className="text-sm font-medium text-gray-900 truncate">
                                            {report.title || 'Báo cáo không có tiêu đề'}
                                        </p>
                                        <p className="text-xs text-gray-600">{report.code}</p>
                                    </div>
                                </div>
                                <div className="flex items-center space-x-3">
                                    {getStatusBadge(report.status)}
                                    <button className="text-indigo-600 hover:text-indigo-700">
                                        <ArrowRight className="w-5 h-5" />
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <EmptyState
                        icon={FileText}
                        title="Không có báo cáo chờ xử lý"
                        description="Tất cả báo cáo đã được chuyển sang giai đoạn đánh giá/duyệt"
                    />
                )}
            </div>

            {/* Quick Actions */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <QuickAction
                    title="Tạo Báo cáo"
                    description="Tạo báo cáo đánh giá mới"
                    icon={Plus}
                    color="bg-blue-500"
                    href="/reports/create"
                />
                <QuickAction
                    title="Phân công Đánh giá"
                    description="Giao nhiệm vụ cho Chuyên gia"
                    icon={UserCheck}
                    color="bg-green-500"
                    href="/assignments/create"
                />
                <QuickAction
                    title="Quản lý Task"
                    description="Theo dõi nhiệm vụ của Báo cáo viên"
                    icon={Target}
                    color="bg-purple-500"
                    href="/tasks/my-created"
                />
                <QuickAction
                    title="Tổng quan Đánh giá"
                    description="Xem thống kê đánh giá hệ thống"
                    icon={BarChart3}
                    color="bg-orange-500"
                    href="/evaluations/system-stats"
                />
            </div>
        </div>
    );
};

export default ManagerDashboard;