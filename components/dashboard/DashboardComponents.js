import React from 'react';
import { Users, FileText, Clock, BarChart, Plus, CheckCircle, AlertCircle, Target, Loader2, List, ClipboardCheck, Activity, Calendar, Award, Edit, BookOpen, TrendingUp, Search, Download, Eye, ArrowRight, Upload } from 'lucide-react';
import {
    BarChart as RechartsBarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    ResponsiveContainer,
    PieChart,
    Pie,
    Cell,
    LineChart,
    Line,
} from 'recharts';

// --- Component Biểu đồ (dùng Recharts) ---
// Giữ nguyên props để các dashboard không cần sửa code.
const ChartCard = ({
    title,
    data = [],
    type,
    dataKey,
    nameKey,
    loading,
    colors = ['#8884d8', '#82ca9d', '#ffc658', '#ff8042', '#a4de6c', '#d0ed57'],
}) => {
    return (
        <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-6 h-96 flex flex-col">
            <h3 className="text-xl font-bold text-gray-900 mb-4 border-b pb-2 flex items-center justify-between">
                <span>{title}</span>
                <BarChart className="w-5 h-5 text-indigo-500" />
            </h3>
            {loading ? (
                <div className="flex flex-1 items-center justify-center">
                    <Loader2 className="w-8 h-8 animate-spin text-indigo-500" />
                </div>
            ) : !data || data.length === 0 ? (
                <div className="flex flex-1 items-center justify-center text-gray-500">
                    <AlertCircle className="w-6 h-6 mr-2" />
                    Không có dữ liệu hiển thị.
                </div>
            ) : (
                <ResponsiveContainer width="100%" height="100%">
                    {type === 'bar' && (
                        <RechartsBarChart data={data} margin={{ top: 10, right: 10, left: 10, bottom: 5 }}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                            <XAxis dataKey={nameKey} stroke="#4b5563" />
                            <YAxis stroke="#4b5563" />
                            <Tooltip contentStyle={{ borderRadius: '8px', border: '1px solid #e5e7eb' }} />
                            <Legend wrapperStyle={{ paddingTop: '10px' }} />
                            <Bar dataKey={dataKey} name={title} fill={colors[0]} radius={[10, 10, 0, 0]} />
                        </RechartsBarChart>
                    )}
                    {type === 'pie' && (
                        <PieChart>
                            <Pie
                                data={data}
                                cx="50%"
                                cy="50%"
                                innerRadius={60}
                                outerRadius={90}
                                fill="#8884d8"
                                paddingAngle={5}
                                dataKey={dataKey}
                                nameKey={nameKey}
                                labelLine={false}
                                label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                            >
                                {data.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />
                                ))}
                            </Pie>
                            <Tooltip contentStyle={{ borderRadius: '8px', border: '1px solid #e5e7eb' }} />
                            <Legend wrapperStyle={{ paddingTop: '10px' }} />
                        </PieChart>
                    )}
                    {type === 'line' && (
                        <LineChart data={data} margin={{ top: 10, right: 10, left: 10, bottom: 5 }}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                            <XAxis dataKey={nameKey} stroke="#4b5563" />
                            <YAxis stroke="#4b5563" />
                            <Tooltip contentStyle={{ borderRadius: '8px', border: '1px solid #e5e7eb' }} />
                            <Legend wrapperStyle={{ paddingTop: '10px' }} />
                            <Line
                                type="monotone"
                                dataKey={dataKey}
                                stroke={colors[0]}
                                strokeWidth={3}
                                dot={{ stroke: colors[0], strokeWidth: 2, r: 4 }}
                            />
                        </LineChart>
                    )}
                </ResponsiveContainer>
            )}
        </div>
    );
};

// --- Component Thẻ thống kê ---
const StatCard = ({ title, value, icon: Icon, color, loading }) => {
    return (
        <div className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-indigo-500 transform hover:scale-[1.02] transition-transform duration-300">
            <div className="flex items-center justify-between">
                <div className="flex flex-col">
                    <p className="text-sm font-medium text-gray-500 uppercase">{title}</p>
                    {loading ? (
                        <div className="h-8 bg-gray-200 rounded w-24 mt-2 animate-pulse"></div>
                    ) : (
                        <p className="text-3xl font-extrabold text-gray-900 mt-1">{value}</p>
                    )}
                </div>
                <div className={`p-3 rounded-full ${color}/10`}>
                    <Icon className={`w-8 h-8 ${color}/70`} strokeWidth={2.5} />
                </div>
            </div>
        </div>
    );
};

// --- Component Thao tác nhanh ---
const QuickAction = ({ title, description, icon: Icon, color, href, onClick }) => {
    const isExternal = href && (href.startsWith('http') || href.startsWith('mailto'));

    const content = (
        <div className={`flex flex-col space-y-2 p-4 rounded-xl ${color}/10 hover:bg-opacity-20 transition-colors duration-300 cursor-pointer h-full border-2 border-dashed border-transparent hover:border-${color.split('-')[1]}-300`}>
            <div className="flex items-center space-x-3">
                <div className={`p-3 rounded-full ${color}/30`}>
                    <Icon className={`w-6 h-6 ${color}/80`} strokeWidth={2.5} />
                </div>
                <p className={`font-bold ${color}/90`}>{title}</p>
            </div>
            <p className="text-sm text-gray-600 hidden sm:block pl-2">{description}</p>
        </div>
    );

    if (href && !isExternal) {
        return <a href={href} className="block w-full h-full">{content}</a>;
    }

    return (
        <div onClick={onClick} className="block w-full h-full">
            {content}
        </div>
    );
};

// --- Skeleton tải ---
const LoadingSkeleton = ({ count = 4 }) => (
    <div className="space-y-4">
        {[...Array(count)].map((_, index) => (
            <div key={index} className="flex space-x-4 animate-pulse">
                <div className="h-4 w-4 bg-gray-200 rounded-full"></div>
                <div className="flex-1 space-y-2 py-1">
                    <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                    <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                </div>
            </div>
        ))}
    </div>
);

// --- Trạng thái rỗng ---
const EmptyState = ({ icon: Icon, title, description }) => (
    <div className="text-center p-8 border-2 border-dashed border-gray-300 rounded-xl text-gray-500">
        <Icon className="w-8 h-8 mx-auto mb-3" />
        <p className="font-semibold text-lg">{title}</p>
        <p className="text-sm">{description}</p>
    </div>
);

// --- Mục hoạt động ---
const ActivityItem = ({ action, user, time, type, severity }) => {
    const typeConfig = {
        task_create: { icon: Plus, color: 'text-green-600', bg: 'bg-green-100' },
        report_update: { icon: FileText, color: 'text-blue-600', bg: 'bg-blue-100' },
        report_approve: { icon: CheckCircle, color: 'text-indigo-600', bg: 'bg-indigo-100' },
        user_login: { icon: Users, color: 'text-purple-600', bg: 'bg-purple-100' },
        default: { icon: List, color: 'text-gray-600', bg: 'bg-gray-100' },
    };

    const config = typeConfig[type] || typeConfig.default;

    return (
        <div className="flex items-start space-x-3 p-2 hover:bg-gray-50 rounded-lg transition-colors">
            <div className={`p-2 rounded-full ${config.bg} flex-shrink-0`}>
                <config.icon className={`w-4 h-4 ${config.color}`} />
            </div>
            <div className="flex-1 min-w-0">
                <p className="text-sm text-gray-800 font-medium truncate">{action}</p>
                <p className="text-xs text-gray-500 mt-0.5">
                    <span className="font-semibold">{user}</span> • {time}
                </p>
            </div>
        </div>
    );
};


export { StatCard, QuickAction, LoadingSkeleton, EmptyState, ChartCard, ActivityItem };