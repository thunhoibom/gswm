import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import {
    Target, CheckCircle, Clock, Star, Award, ClipboardCheck,
    Edit, Activity, BookOpen, List, Loader2, BarChart3, AlertCircle, TrendingUp, Calendar, ArrowRight
} from 'lucide-react';
import { StatCard, QuickAction, LoadingSkeleton, EmptyState, ChartCard } from './DashboardComponents';
import api, { apiMethods } from '../../services/api';

const EvaluatorDashboard = () => {
    const router = useRouter();
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState({
        totalAssignments: 0,
        avgScore: 0,
        completionRate: 0,
    });
    const [upcomingAssignments, setUpcomingAssignments] = useState([]);
    const [chartData, setChartData] = useState({
        assignmentStatus: [],
        ratingDistribution: []
    });
    const [error, setError] = useState(null);

    useEffect(() => {
        fetchDashboardData();
    }, []);

    const fetchDashboardData = async () => {
        try {
            setLoading(true);

            // 1. Fetch Evaluator Stats
            const statsResult = await api.get('/api/dashboard/evaluator/stats');

            const data = statsResult.data.data;
            const formatStats = (rawStats) => Object.keys(rawStats).map(key => ({
                name: key.charAt(0).toUpperCase() + key.slice(1).replace('_', ' '),
                count: rawStats[key]
            }));

            // Tính tổng Assignment
            const totalAssignments = Object.values(data.assignmentStatusStats || {}).reduce((sum, count) => sum + count, 0);

            setStats({
                totalAssignments: totalAssignments,
                avgScore: data.avgScore || 'N/A',
                completionRate: data.completionRate || 0,
            });

            // Cập nhật dữ liệu biểu đồ
            setChartData({
                assignmentStatus: formatStats(data.assignmentStatusStats || {}),
                ratingDistribution: Object.keys(data.ratingDistribution || {}).map(key => ({
                    name: key.charAt(0).toUpperCase() + key.slice(1).replace('_', ' '),
                    count: data.ratingDistribution[key].count || 0
                }))
            });

            // 2. Upcoming Assignments
            setUpcomingAssignments(data.upcomingAssignments || []);

        } catch (err) {
            console.error('Error fetching dashboard data:', err);
            setError(err.response?.data?.message || 'Không thể tải dữ liệu dashboard');
        } finally {
            setLoading(false);
        }
    };

    const getDaysRemaining = (deadline) => {
        if (!deadline) return null;
        const now = new Date();
        const deadlineDate = new Date(deadline);
        const diffTime = deadlineDate - now;
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        return diffDays;
    };

    const getPriorityColor = (priority) => {
        switch(priority) {
            case 'urgent': return 'border-red-400 bg-red-100 text-red-800';
            case 'high': return 'border-orange-400 bg-orange-100 text-orange-800';
            default: return 'border-indigo-400 bg-indigo-100 text-indigo-800';
        }
    };

    return (
        <div className="space-y-8">
            <div className="bg-gradient-to-r from-pink-600 to-red-600 rounded-2xl shadow-xl p-10 text-white">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-4xl font-extrabold mb-2">Chào mừng, Chuyên gia!</h1>
                        <p className="text-pink-100 text-lg">Đánh giá và nâng cao chất lượng báo cáo</p>
                    </div>
                    <Award className="w-20 h-20 opacity-30" />
                </div>
            </div>

            {error && <div className="bg-red-100 text-red-700 p-4 rounded-xl border border-red-300">{error}</div>}

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <StatCard
                    title="Tổng Phân Công"
                    value={stats.totalAssignments}
                    icon={Target}
                    color="bg-blue-600"
                    loading={loading}
                />
                <StatCard
                    title="Tỷ lệ Hoàn thành"
                    value={`${stats.completionRate}%`}
                    icon={CheckCircle}
                    color="bg-green-600"
                    loading={loading}
                />
                <StatCard
                    title="Điểm Trung bình"
                    value={stats.avgScore}
                    icon={Star}
                    color="bg-purple-600"
                    loading={loading}
                />
            </div>

            {/* Charts Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <ChartCard
                    title="Trạng thái Phân công Đánh giá"
                    data={chartData.assignmentStatus}
                    type="pie"
                    dataKey="count"
                    nameKey="name"
                    loading={loading}
                    colors={['#3B82F6', '#10B981', '#F59E0B', '#EF4444']}
                />
                <ChartCard
                    title="Phân bố Xếp hạng (Rating)"
                    data={chartData.ratingDistribution}
                    type="bar"
                    dataKey="count"
                    nameKey="name"
                    loading={loading}
                    colors={['#F97316']}
                />
            </div>

            {/* Upcoming Assignments */}
            <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-6">
                <div className="flex items-center justify-between mb-4">
                    <h3 className="text-xl font-bold text-gray-900 flex items-center">
                        <Clock className="w-5 h-5 mr-2 text-indigo-600" />
                        Phân công Sắp đến Hạn
                    </h3>
                    <button
                        onClick={() => router.push('/assignments?status=accepted,in_progress')}
                        className="text-sm text-indigo-600 hover:text-indigo-700 font-medium"
                    >
                        Xem tất cả <ArrowRight className="w-4 h-4 inline ml-1" />
                    </button>
                </div>

                {loading ? (
                    <LoadingSkeleton count={5} />
                ) : upcomingAssignments.length > 0 ? (
                    <div className="space-y-3">
                        {upcomingAssignments.map((assignment) => {
                            const daysRemaining = getDaysRemaining(assignment.deadline);
                            return (
                                <div
                                    key={assignment._id}
                                    className={`border p-4 rounded-xl hover:shadow-md transition-shadow cursor-pointer ${getPriorityColor(assignment.priority)}`}
                                    onClick={() => router.push(`/evaluations/${assignment._id}/create`)}
                                >
                                    <div className="flex items-start justify-between">
                                        <div className="flex-1 min-w-0">
                                            <p className="font-semibold text-gray-900 mb-1 truncate">
                                                {assignment.reportId?.title || 'Báo cáo'}
                                            </p>
                                            <p className="text-sm text-gray-600 mb-2">
                                                Mã: {assignment.reportId?.code}
                                            </p>
                                            <div className="flex items-center text-sm">
                                                <Calendar className="w-4 h-4 mr-2" />
                                                <span className={daysRemaining !== null && daysRemaining <= 3 ? 'text-red-600 font-bold' : 'text-gray-700'}>
                                                    {daysRemaining !== null && (
                                                        <span>
                                                            {daysRemaining >= 0
                                                                ? `Hạn chót: ${new Date(assignment.deadline).toLocaleDateString()} (${daysRemaining} ngày)`
                                                                : `Quá hạn: ${new Date(assignment.deadline).toLocaleDateString()} (${Math.abs(daysRemaining)} ngày)`}
                                                        </span>
                                                    )}
                                                </span>
                                            </div>
                                        </div>
                                        <button className="px-4 py-2 bg-pink-600 text-white rounded-lg text-sm font-medium hover:bg-pink-700 ml-3 flex items-center">
                                            <Edit className="w-4 h-4 mr-1" /> Đánh giá
                                        </button>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                ) : (
                    <EmptyState
                        icon={CheckCircle}
                        title="Không có phân công mới"
                        description="Tuyệt vời! Tất cả nhiệm vụ đều đã được xử lý"
                    />
                )}
            </div>

            {/* Quick Actions */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <QuickAction
                    title="Bắt đầu Đánh giá"
                    description="Chuyển đến màn hình đánh giá"
                    icon={Edit}
                    color="bg-blue-500"
                    href="/evaluations/my-pending"
                />
                <QuickAction
                    title="Lịch sử Đánh giá"
                    description="Xem các đánh giá đã nộp"
                    icon={Activity}
                    color="bg-green-500"
                    href="/evaluations/my-completed"
                />
                <QuickAction
                    title="Xem Báo cáo"
                    description="Truy cập các báo cáo đã duyệt"
                    icon={BookOpen}
                    color="bg-purple-500"
                    href="/reports?status=approved"
                />
                <QuickAction
                    title="Xu hướng Hiệu suất"
                    description="Xem biểu đồ hiệu suất của tôi"
                    icon={TrendingUp}
                    color="bg-orange-500"
                    href="/evaluations/my-stats"
                />
            </div>
        </div>
    );
};

export default EvaluatorDashboard;