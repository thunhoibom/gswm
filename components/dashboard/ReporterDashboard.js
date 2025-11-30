import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import {
    FileText, Target, BookOpen, Folder, Plus, Upload,
    Search, Download, Eye, List, CheckCircle, Clock, Edit, ArrowRight
} from 'lucide-react';
import { StatCard, QuickAction, LoadingSkeleton, EmptyState, ChartCard } from './DashboardComponents';
import api, { apiMethods } from '../../services/api';

const ReporterDashboard = () => {
    const router = useRouter();
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState({
        totalEvidences: 0,
        totalTasks: 0,
        completedTasks: 0,
    });
    const [recentEvidences, setRecentEvidences] = useState([]);
    const [chartData, setChartData] = useState({
        myTaskStatus: [],
        myReportStatus: []
    });
    const [error, setError] = useState(null);

    useEffect(() => {
        fetchDashboardData();
    }, []);

    const fetchDashboardData = async () => {
        try {
            setLoading(true);

            // 1. Fetch Reporter Stats
            const statsResult = await api.get('/api/dashboard/reporter/stats');

            const data = statsResult.data.data;
            const formatStats = (rawStats) => Object.keys(rawStats).map(key => ({
                name: key.charAt(0).toUpperCase() + key.slice(1).replace('_', ' '),
                count: rawStats[key]
            }));

            // Tính tổng Task và Task hoàn thành
            const totalTasks = Object.values(data.myTaskStats || {}).reduce((sum, count) => sum + count, 0);
            const completedTasks = data.myTaskStats?.completed || 0;

            setStats(prev => ({
                ...prev,
                totalEvidences: data.totalEvidences || 0,
                totalTasks,
                completedTasks,
            }));

            setChartData({
                myTaskStatus: formatStats(data.myTaskStats || {}),
                myReportStatus: formatStats(data.myReportStatusStats || {})
            });

            // 2. Recent Evidences
            setRecentEvidences(data.recentEvidences || []);

        } catch (err) {
            console.error('Error fetching dashboard data:', err);
            setError(err.response?.data?.message || 'Không thể tải dữ liệu dashboard');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="space-y-8">
            {/* Header: Đã đổi sang tông màu blue */}
            <div className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-2xl shadow-xl p-10 text-white">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-4xl font-extrabold mb-2">Chào mừng, Báo cáo viên!</h1>
                        <p className="text-blue-100 text-lg">Quản lý minh chứng và nhiệm vụ được giao</p>
                    </div>
                    {/* Đổi icon List thành BookOpen cho hợp ngữ cảnh */}
                    <BookOpen className="w-20 h-20 opacity-30" />
                </div>
            </div>

            {error && <div className="bg-red-100 text-red-700 p-4 rounded-xl border border-red-300">{error}</div>}

            {/* Stats Grid: Đã đổi màu sang tông blue */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <StatCard
                    title="Tổng Minh Chứng của tôi"
                    value={stats.totalEvidences}
                    icon={Folder}
                    color="bg-blue-600"
                    loading={loading}
                />
                <StatCard
                    title="Tổng Nhiệm Vụ (Task)"
                    value={stats.totalTasks}
                    icon={Target}
                    color="bg-indigo-500" // Đổi từ orange
                    loading={loading}
                />
                <StatCard
                    title="Nhiệm Vụ Hoàn Thành"
                    value={stats.completedTasks}
                    icon={CheckCircle}
                    color="bg-sky-500" // Đổi từ green
                    loading={loading}
                />
            </div>

            {/* Charts Grid: Đã đổi màu sang tông blue */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <ChartCard
                    title="Trạng thái Nhiệm vụ (Task) của tôi"
                    data={chartData.myTaskStatus}
                    type="pie"
                    dataKey="count"
                    nameKey="name"
                    loading={loading}
                    // Đổi sang thang màu blue
                    colors={['#2563EB', '#3B82F6', '#60A5FA', '#93C5FD']}
                />
                <ChartCard
                    title="Trạng thái Báo cáo của tôi"
                    data={chartData.myReportStatus}
                    type="bar"
                    dataKey="count"
                    nameKey="name"
                    loading={loading}
                    colors={['#3B82F6']} // Đổi từ purple
                />
            </div>

            {/* Recent Evidences: Đổi màu text/icon sang blue */}
            <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-6">
                <div className="flex items-center justify-between mb-4">
                    <h3 className="text-xl font-bold text-gray-900 flex items-center">
                        <Folder className="w-5 h-5 mr-2 text-blue-600" /> {/* Đổi từ indigo */}
                        Minh Chứng Gần Đây
                    </h3>
                    <button
                        onClick={() => router.push('/evidence-management')}
                        className="text-sm text-blue-600 hover:text-blue-700 font-medium" // Đổi từ indigo
                    >
                        Xem tất cả <ArrowRight className="w-4 h-4 inline ml-1" />
                    </button>
                </div>

                {loading ? (
                    <LoadingSkeleton count={5} />
                ) : recentEvidences.length > 0 ? (
                    <div className="space-y-3">
                        {recentEvidences.map((evidence) => (
                            <div
                                key={evidence._id}
                                className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors cursor-pointer"
                                onClick={() => router.push(`/evidence-management/${evidence._id}`)}
                            >
                                <div className="flex items-center space-x-3 flex-1 min-w-0">
                                    <FileText className="w-5 h-5 text-blue-600 flex-shrink-0" />
                                    <div className="min-w-0">
                                        <p className="text-sm font-medium text-gray-900 truncate">
                                            {evidence.name || 'Minh chứng không có tên'}
                                        </p>
                                        <p className="text-xs text-gray-600">{evidence.code}</p>
                                    </div>
                                </div>
                                <div className="flex items-center space-x-2 ml-2">
                                    {/* Giữ lại màu ngữ nghĩa (semantic colors) cho status */}
                                    <span className={`text-xs px-2 py-1 rounded-full font-medium ${
                                        evidence.status === 'approved' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                                    }`}>
                                        {evidence.status}
                                    </span>
                                    <button className="text-blue-600 hover:text-blue-700"> {/* Đổi từ indigo */}
                                        <Eye className="w-5 h-5" />
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <EmptyState
                        icon={Folder}
                        title="Chưa có minh chứng"
                        description="Hãy tạo minh chứng đầu tiên"
                    />
                )}
            </div>

            {/* Quick Actions: Đổi màu sang tông blue */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <QuickAction
                    title="Tạo Minh chứng"
                    description="Bắt đầu tạo hồ sơ minh chứng mới"
                    icon={Plus}
                    color="bg-blue-500" // Giữ nguyên
                    href="/evidence-management/create"
                />
                <QuickAction
                    title="Nhiệm vụ của tôi"
                    description="Xem Task được giao"
                    icon={Target}
                    color="bg-blue-600" // Đổi từ green
                    href="/tasks/assigned"
                />
                <QuickAction
                    title="Upload File"
                    description="Tải lên tệp cho minh chứng"
                    icon={Upload}
                    color="bg-indigo-500" // Đổi từ purple
                    onClick={() => alert('Chức năng mở modal upload file')}
                />
                <QuickAction
                    title="Chỉnh sửa Báo cáo"
                    description="Tiếp tục chỉnh sửa báo cáo nháp"
                    icon={Edit}
                    color="bg-sky-500" // Đổi từ orange
                    href="/reports?status=draft"
                />
            </div>

        </div>
    );
};

export default ReporterDashboard;