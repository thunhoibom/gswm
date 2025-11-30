import { useState, useEffect, useCallback } from 'react'
import { useRouter } from 'next/router'
import { useAuth } from '../../contexts/AuthContext'
import Layout from '../../components/common/Layout'
import { apiMethods } from '../../services/api'
import toast from 'react-hot-toast'
import {
    ArrowLeft, Edit, Download, CheckCircle, Eye, FileText, Calendar, User,
    MessageSquare, Loader2, Link as LinkIcon, Users, XCircle, Trash2, ListTodo, RotateCcw, Send, Clock
} from 'lucide-react'
import { formatDate } from '../../utils/helpers'

// Component cho Tab Minh chứng
const EvidenceTab = ({ evidences }) => (
    <div className="space-y-4 p-4 rounded-xl border border-gray-100 bg-white shadow-inner">
        <h3 className="text-xl font-bold text-gray-900 border-b pb-3 mb-4">Minh chứng được gán ({evidences.length})</h3>
        {evidences.length === 0 ? (
            <div className="text-center py-12 bg-gray-50 rounded-xl">
                <LinkIcon className="h-12 w-12 text-gray-400 mx-auto mb-3" />
                <p className="text-gray-500">Chưa có minh chứng nào được liên kết.</p>
            </div>
        ) : (
            evidences.map((evidence, index) => (
                <div
                    key={index}
                    className="p-4 border border-gray-200 rounded-xl hover:border-blue-400 hover:bg-blue-50 transition-all shadow-sm"
                >
                    <div className="flex items-start justify-between">
                        <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                                <span className="text-sm font-mono font-semibold text-blue-700 bg-blue-100 px-2 py-1 rounded-full border border-blue-200">
                                    {/* Sửa Vấn đề 1: Đảm bảo hiển thị mã code */}
                                    {evidence.evidenceId?.code || 'N/A'}
                                </span>
                            </div>
                            <p className="text-base font-medium text-gray-900 mb-1">
                                {evidence.evidenceId?.name || 'Không có tên minh chứng'}
                            </p>
                            {evidence.contextText && (
                                <p className="text-sm text-gray-600 italic mt-1">
                                    Ngữ cảnh: {evidence.contextText}
                                </p>
                            )}
                        </div>
                        <button
                            onClick={() => window.open(`/evidence/files?evidenceId=${evidence.evidenceId?._id}`, '_blank')}
                            className="text-blue-600 hover:text-blue-700 text-sm font-semibold flex-shrink-0 ml-4 p-2 rounded-lg bg-blue-100 hover:bg-blue-200 transition-colors"
                        >
                            Xem chi tiết →
                        </button>
                    </div>
                </div>
            ))
        )}
    </div>
);

// Component cho Tab Đánh giá
const EvaluationsTab = ({ report, assignments, user }) => {
    const isManagerOrAdmin = user.role === 'manager' || user.role === 'admin';
    const isCreator = String(report.createdBy?._id) === String(user._id);

    const totalAssignments = report.evaluationProgress?.totalAssignments || 0;
    const completedEvaluations = report.evaluationProgress?.completedEvaluations || 0;
    const progress = report.evaluationProgress?.progress || 0;

    const [expandedAssignmentId, setExpandedAssignmentId] = useState(null);

    const toggleExpanded = (assignmentId) => {
        setExpandedAssignmentId(prev => (prev === assignmentId ? null : assignmentId));
    };

    return (
        <div className="space-y-6 p-4 rounded-xl border border-gray-100 bg-white shadow-inner">
            <h3 className="text-xl font-bold text-gray-900 border-b pb-3">Tiến độ Đánh giá (Báo cáo TĐG)</h3>

            <div className="p-4 border border-blue-300 rounded-xl bg-blue-50 shadow-md">
                <p className="text-lg font-semibold text-blue-800 mb-2">Tiến độ chung:</p>
                <div className="flex items-center gap-4">
                    <div className="w-full h-3 bg-blue-200 rounded-full overflow-hidden">
                        <div
                            className="h-full bg-blue-600 transition-all duration-500"
                            style={{ width: `${progress}%` }}
                        ></div>
                    </div>
                    <span className="text-lg font-bold text-blue-800 w-16 text-right">{progress}%</span>
                </div>
                <p className="text-sm text-blue-600 mt-2">
                    Hoàn thành: <span className='font-bold'>{completedEvaluations}</span> / <span className='font-bold'>{totalAssignments}</span> bài đánh giá.
                </p>
            </div>

            <h4 className="text-lg font-bold text-gray-800 border-b pb-2">Danh sách Phân công</h4>
            {assignments.length === 0 ? (
                <div className="text-center py-8 bg-gray-50 rounded-xl">
                    <ListTodo className="h-10 w-10 text-gray-400 mx-auto mb-3" />
                    <p className="text-gray-500">Chưa có phân công đánh giá nào.</p>
                </div>
            ) : (
                <div className="space-y-3">
                    {assignments.map(assignment => {
                        const evaluation = report.evaluations?.find(e => String(e.assignmentId) === String(assignment._id));
                        const isCompleted = assignment.status === 'completed';
                        const isOverdue = new Date(assignment.deadline) < new Date() && !isCompleted;

                        // Sửa Vấn đề 2: Kiểm tra quyền xem chi tiết đánh giá
                        const canViewEvaluationDetail = isManagerOrAdmin || isCreator || (String(assignment.evaluatorId._id) === String(user._id) && isCompleted);

                        const isExpanded = expandedAssignmentId === String(assignment._id);

                        return (
                            <div
                                key={assignment._id}
                                className={`p-4 rounded-xl border-l-4 ${isCompleted ? 'bg-green-50 border-green-500' : isOverdue ? 'bg-red-50 border-red-500' : 'bg-white border-blue-500 shadow-md'}`}
                            >
                                <button
                                    type="button"
                                    onClick={() => toggleExpanded(String(assignment._id))}
                                    className="w-full flex justify-between items-start text-left"
                                >
                                    <div>
                                        <p className="font-semibold text-gray-900 flex items-center gap-2">
                                            <Users className='w-4 h-4 text-blue-600'/>
                                            Người đánh giá: {assignment.evaluatorId.fullName}
                                        </p>

                                        <p className="text-xs text-gray-600 mt-1 flex items-center gap-1">
                                            <Calendar className='w-3 h-3'/>
                                            Hạn chót: {formatDate(assignment.deadline)}
                                        </p>
                                    </div>
                                    <span className={`text-xs font-semibold px-3 py-1 rounded-full border ${isCompleted ? 'bg-green-100 text-green-800 border-green-300' : isOverdue ? 'bg-red-100 text-red-800 border-red-300' : 'bg-blue-100 text-blue-800 border-blue-300'}`}>
                                        {assignment.statusText}
                                    </span>
                                </button>

                                {evaluation && (
                                    <div className="mt-3 p-3 bg-white border border-gray-200 rounded-lg shadow-inner">
                                        <p className="text-sm font-medium text-gray-800 flex items-center gap-2">
                                            <CheckCircle className='w-4 h-4 text-green-600'/>
                                            Điểm: <span className='font-bold text-lg'>{evaluation.score || 'N/A'}</span>
                                            <span className={`ml-3 text-xs font-semibold px-2 py-0.5 rounded-full border ${isCompleted ? 'bg-green-100 text-green-800 border-green-300' : 'bg-yellow-100 text-yellow-800 border-yellow-300'}`}>
                                                Đánh giá: {evaluation.status === 'submitted' ? 'Đã nộp' : evaluation.statusText}
                                            </span>
                                        </p>

                                        {isExpanded && (
                                            <div className="mt-3 space-y-2 text-sm text-gray-700">
                                                {evaluation.overallComment && (
                                                    <div>
                                                        <p className="font-semibold text-gray-900 mb-1">Nhận xét tổng thể:</p>
                                                        <p className="whitespace-pre-line">{evaluation.overallComment}</p>
                                                    </div>
                                                )}
                                                {evaluation.evidenceAssessment && (
                                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-2 text-xs mt-2">
                                                        <div className="bg-gray-50 rounded-lg p-2">
                                                            <p className="font-semibold text-gray-800">Mức độ đầy đủ</p>
                                                            <p className="text-gray-700">{evaluation.evidenceAssessment.adequacy}</p>
                                                        </div>
                                                        <div className="bg-gray-50 rounded-lg p-2">
                                                            <p className="font-semibold text-gray-800">Tính phù hợp</p>
                                                            <p className="text-gray-700">{evaluation.evidenceAssessment.relevance}</p>
                                                        </div>
                                                        <div className="bg-gray-50 rounded-lg p-2">
                                                            <p className="font-semibold text-gray-800">Chất lượng</p>
                                                            <p className="text-gray-700">{evaluation.evidenceAssessment.quality}</p>
                                                        </div>
                                                    </div>
                                                )}

                                                {evaluation.strengths && evaluation.strengths.length > 0 && (
                                                    <div className="mt-2">
                                                        <p className="font-semibold text-gray-900 mb-1">Điểm mạnh:</p>
                                                        <ul className="list-disc list-inside space-y-1">
                                                            {evaluation.strengths.map((s, idx) => (
                                                                <li key={idx}>{s.point}</li>
                                                            ))}
                                                        </ul>
                                                    </div>
                                                )}

                                                {evaluation.improvementAreas && evaluation.improvementAreas.length > 0 && (
                                                    <div className="mt-2">
                                                        <p className="font-semibold text-gray-900 mb-1">KHUYẾN NGHỊ CẢI TIẾN:</p>
                                                        <ul className="list-disc list-inside space-y-1">
                                                            {evaluation.improvementAreas.map((ia, idx) => (
                                                                <li key={idx}>{ia.area}{ia.recommendation ? ` - ${ia.recommendation}` : ''}</li>
                                                            ))}
                                                        </ul>
                                                    </div>
                                                )}
                                            </div>
                                        )}

                                        {canViewEvaluationDetail && evaluation._id && (
                                            <button
                                                onClick={() => window.open(`/evaluations/${evaluation._id}`, '_blank')}
                                                className='text-xs text-blue-600 hover:text-blue-800 mt-3 font-semibold'
                                            >
                                                Mở trong tab mới →
                                            </button>
                                        )}

                                        {!evaluation._id && (
                                            <p className='text-xs text-red-500 mt-1'>Chưa có bài đánh giá (Evaluation) được tạo từ Assignment này.</p>
                                        )}

                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
};

// Component cho Tab Nhận xét & Phản hồi
const CommentsTab = ({ comments: initialComments, reportId, canEdit, user, fetchReportDetail }) => {
    const [comments, setComments] = useState(initialComments);
    const [newComment, setNewComment] = useState('');
    const [addingComment, setAddingComment] = useState(false);
    const [responseId, setResponseId] = useState(null);
    const [responseText, setResponseText] = useState('');
    const [responding, setResponding] = useState(false);

    useEffect(() => {
        setComments(initialComments);
    }, [initialComments]);

    const handleAddComment = async () => {
        if (!newComment.trim()) {
            toast.error('Vui lòng nhập nội dung nhận xét');
            return;
        }

        try {
            setAddingComment(true);
            const response = await apiMethods.reports.addComment(reportId, { comment: newComment.trim() });
            toast.success('Thêm nhận xét thành công');
            setNewComment('');
            setComments(response.data.data);
            fetchReportDetail(); // Cập nhật lại dữ liệu cha
        } catch (error) {
            console.error('Add comment error:', error);
            toast.error('Lỗi khi thêm nhận xét');
        } finally {
            setAddingComment(false);
        }
    };

    const handleResolveComment = async (commentId) => {
        try {
            await apiMethods.reports.resolveComment(reportId, commentId);
            toast.success('Đánh dấu đã xử lý thành công');
            setComments(prev => prev.map(c => c._id === commentId ? { ...c, isResolved: true } : c));
        } catch (error) {
            console.error('Resolve comment error:', error);
            toast.error('Lỗi khi xử lý nhận xét');
        }
    };

    const handleCommentResponse = async () => {
        if (!responseText.trim()) {
            toast.error('Vui lòng nhập nội dung phản hồi');
            return;
        }

        try {
            setResponding(true);
            // Lưu ý: apiMethods.reports.addCommentResponse chưa có trong file reports.js được tải lên,
            // nhưng giả định nó tồn tại hoặc dùng chung hàm addComment với logic phân biệt
            // Hiện tại ta sẽ chỉ giả định logic phản hồi client-side vì không có endpoint
            // Ta sẽ dùng lại hàm handleAddComment nếu có endpoint
            toast.error('Tính năng phản hồi nhận xét chưa được triển khai hoàn chỉnh.');

            // setResponding(false);
            // setResponseId(null);
            // setResponseText('');

        } catch (error) {
            console.error('Comment response error:', error);
            toast.error(error.response?.data?.message || 'Lỗi khi phản hồi nhận xét');
        } finally {
            setResponding(false);
        }
    }

    return (
        <div className="space-y-6 p-4 rounded-xl border border-gray-100 bg-white shadow-inner">
            <h3 className="text-xl font-bold text-gray-900 border-b pb-3">Thêm Nhận xét Mới</h3>
            <div className="bg-gray-50 rounded-xl p-4 shadow-md border border-gray-200">
                <textarea
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                    placeholder="Nhập nhận xét của bạn..."
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                    rows="4"
                />
                <div className="flex justify-end mt-3">
                    <button
                        onClick={handleAddComment}
                        disabled={addingComment || !newComment.trim()}
                        className="inline-flex items-center px-6 py-2 bg-blue-600 text-white rounded-xl hover:bg-blue-700 font-semibold transition-all disabled:opacity-50 shadow-md hover:shadow-lg"
                    >
                        {addingComment ? (
                            <>
                                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                Đang thêm...
                            </>
                        ) : (
                            'Thêm nhận xét'
                        )}
                    </button>
                </div>
            </div>

            <h3 className="text-xl font-bold text-gray-900 border-b pb-3">Danh sách Nhận xét ({comments.length})</h3>
            <div className="space-y-4">
                {comments.length === 0 ? (
                    <div className="text-center py-12 bg-gray-50 rounded-xl shadow-md border border-gray-200">
                        <MessageSquare className="h-12 w-12 text-gray-400 mx-auto mb-3" />
                        <p className="text-gray-500">Chưa có nhận xét nào.</p>
                    </div>
                ) : (
                    comments.map((comment, index) => (
                        <div
                            key={comment._id}
                            className={`p-4 border rounded-xl shadow-sm transition-all ${comment.isResolved ? 'bg-green-50 border-green-300' : 'bg-white border-gray-200 hover:shadow-md'}`}
                        >
                            <div className="flex items-start justify-between mb-2">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center text-white font-semibold flex-shrink-0">
                                        {comment.reviewerId?.fullName?.charAt(0) || 'U'}
                                    </div>
                                    <div>
                                        <p className="text-sm font-semibold text-gray-900">
                                            {comment.reviewerId?.fullName || 'Unknown'}
                                            {String(comment.reviewerId?._id) === String(user._id) && (
                                                <span className="ml-2 text-xs font-medium px-2 py-0.5 bg-blue-500 text-white rounded-full">Bạn</span>
                                            )}
                                        </p>
                                        <p className="text-xs text-gray-500">
                                            {formatDate(comment.commentedAt)}
                                        </p>
                                    </div>
                                    <span className="text-xs px-2 py-1 bg-blue-100 text-blue-800 rounded-full font-medium border border-blue-300">
                                        {comment.reviewerType}
                                    </span>
                                </div>
                                <div className="flex gap-2 flex-shrink-0">
                                    {comment.isResolved && (
                                        <span className="text-xs px-3 py-1 bg-green-500 text-white rounded-full font-semibold flex items-center gap-1 shadow-sm">
                                            <CheckCircle className='w-3 h-3'/> Đã xử lý
                                        </span>
                                    )}
                                    {canEdit && !comment.isResolved && (
                                        <>
                                            <button
                                                onClick={() => setResponseId(comment._id)}
                                                className="text-xs px-3 py-1 bg-blue-600 text-white rounded-full hover:bg-blue-700 shadow-sm"
                                            >
                                                Phản hồi
                                            </button>
                                            <button
                                                onClick={() => handleResolveComment(comment._id)}
                                                className="text-xs px-3 py-1 bg-gray-200 text-gray-800 rounded-full hover:bg-gray-300 shadow-sm"
                                            >
                                                Đã xử lý
                                            </button>
                                        </>
                                    )}
                                </div>
                            </div>

                            {/* Nội dung nhận xét */}
                            <p className="text-sm text-gray-700 mt-3 mb-2 border-l-4 border-gray-200 pl-3">
                                {comment.comment}
                            </p>
                            {comment.section && (
                                <p className="text-xs text-gray-500 mt-2 ml-13">
                                    Phần: {comment.section}
                                </p>
                            )}


                            {/* Phản hồi */}
                            {comment.response?.responseText && (
                                <div className='mt-4 p-3 bg-blue-100 border-l-4 border-blue-500 rounded-lg pl-3 shadow-inner'>
                                    <p className='text-xs font-semibold text-blue-800 mb-1'>
                                        Phản hồi của {comment.response.respondedBy?.fullName}:
                                    </p>
                                    <p className='text-sm text-blue-900'>{comment.response.responseText}</p>
                                    <p className='text-xs text-blue-600 mt-1'>
                                        {formatDate(comment.response.respondedAt)}
                                    </p>
                                </div>
                            )}

                            {/* Form Phản hồi */}
                            {responseId === comment._id && (
                                <div className="mt-4 p-3 bg-gray-100 rounded-lg border border-gray-300 shadow-inner">
                                    <textarea
                                        value={responseText}
                                        onChange={(e) => setResponseText(e.target.value)}
                                        placeholder="Nhập phản hồi của bạn..."
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none text-sm"
                                        rows="2"
                                    />
                                    <div className="flex justify-end gap-2 mt-2">
                                        <button
                                            onClick={() => { setResponseId(null); setResponseText(''); }}
                                            className="px-4 py-2 bg-gray-300 text-gray-800 rounded-xl text-sm font-medium hover:bg-gray-400 transition-all"
                                            disabled={responding}
                                        >
                                            Hủy
                                        </button>
                                        <button
                                            onClick={handleCommentResponse}
                                            className="px-4 py-2 bg-blue-600 text-white rounded-xl text-sm font-semibold hover:bg-blue-700 disabled:opacity-50 transition-all shadow-md"
                                            disabled={responding || !responseText.trim()}
                                        >
                                            {responding ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : 'Gửi Phản hồi'}
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>
                    ))
                )}
            </div>
        </div>
    );
};

// Component Dropdown Tải xuống (MỚI)
const DownloadDropdown = ({ handleDownloadReport, actionLoading }) => {
    const [isOpen, setIsOpen] = useState(false);

    return (
        <div className="relative">
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="inline-flex items-center px-5 py-2.5 border-2 border-gray-300 rounded-xl bg-white text-gray-700 hover:bg-gray-50 font-semibold transition-all text-sm shadow-md hover:shadow-lg"
                disabled={actionLoading.download}
            >
                <Download className="h-4 w-4 mr-2" />
                Tải xuống ({actionLoading.download ? 'Đang tải...' : 'Chọn định dạng'})
            </button>

            {isOpen && (
                <div className="absolute right-0 mt-2 w-48 bg-white border border-gray-200 rounded-xl shadow-xl z-10 origin-top-right animate-in fade-in-0 zoom-in-95">
                    <button
                        onClick={() => { handleDownloadReport('html'); setIsOpen(false); }}
                        className="w-full text-left px-4 py-3 text-sm text-gray-700 hover:bg-gray-100 rounded-t-xl transition-colors"
                    >
                        HTML (Web Page)
                    </button>
                    <button
                        onClick={() => { handleDownloadReport('docx'); setIsOpen(false); }}
                        className="w-full text-left px-4 py-3 text-sm text-gray-700 hover:bg-gray-100 transition-colors"
                    >
                        DOCX (Microsoft Word)
                    </button>
                </div>
            )}
        </div>
    );
};

export default function ReportDetail() {
    const router = useRouter()
    const { id } = router.query
    const { user, isLoading } = useAuth()

    const [report, setReport] = useState(null)
    const [loading, setLoading] = useState(true)
    const [activeTab, setActiveTab] = useState('content')
    const [evidences, setEvidences] = useState([])
    const [versions, setVersions] = useState([]) // Không dùng nhưng giữ lại để đồng bộ
    const [assignments, setAssignments] = useState([])
    const [actionLoading, setActionLoading] = useState({})
    const [isFetchingData, setIsFetchingData] = useState(false) // Trạng thái chung cho việc fetch data tab

    const isManagerOrAdmin = user?.role === 'manager' || user?.role === 'admin';

    const breadcrumbItems = [
        { name: 'Trang chủ', href: '/' },
        { name: 'Quản lý báo cáo', href: '/reports', icon: FileText },
        { name: report?.title || 'Chi tiết báo cáo' }
    ]

    const getPermissions = useCallback((currentReport, currentUser) => {
        if (!currentReport || !currentUser) return {};

        const isCreator = String(currentReport.createdBy?._id) === String(currentUser._id);
        const isAssignedReporter = currentReport.assignedReporters?.some(r => String(r._id) === String(currentUser._id) || String(r) === String(currentUser._id));
        const isManager = currentUser.role === 'manager';
        const isAdmin = currentUser.role === 'admin';
        const isPublicStatus = ['public', 'published', 'approved', 'in_evaluation', 'submitted'].includes(currentReport.status);

        // 1. Kiểm tra quyền chỉnh sửa cơ bản (người có thể chỉnh sửa)
        // Đây là những người được tạo/giao/hoặc được phê duyệt quyền sửa
        const hasApprovedRequest = currentReport.editRequests?.some(req =>
            String(req.requesterId) === String(currentUser._id) && req.status === 'approved'
        );
        const hasPendingRequest = currentReport.editRequests?.some(req =>
            String(req.requesterId) === String(currentUser._id) && req.status === 'pending'
        );

        // Người có quyền chỉnh sửa: Creator HOẶC Manager/Admin HOẶC Assigned Reporter HOẶC Approved Requester
        const hasBaseEditPermission = isCreator || isManager || isAdmin || isAssignedReporter || hasApprovedRequest;

        // 2. Trạng thái cho phép hiển thị nút SỬA: CHỈ khi là draft HOẶC rejected (theo yêu cầu mới)
        const canEditStatus = ['draft', 'rejected'].includes(currentReport.status);

        // Quyết định cuối cùng cho nút SỬA/TIẾP TỤC SỬA
        const canShowEditButton = hasBaseEditPermission && canEditStatus;

        // Nhãn nút: Nếu là người được giao/approved request (không phải Creator/Manager/Admin)
        // thì hiển thị 'Tiếp tục sửa' để nhấn mạnh việc sửa chữa sau khi bị từ chối/bị giao.
        const isPrimaryEditor = isCreator || isManager || isAdmin;
        const isReporterOnly = !isPrimaryEditor && (isAssignedReporter || hasApprovedRequest);
        const editButtonLabel = isReporterOnly ? 'Tiếp tục sửa' : 'Chỉnh sửa';

        // Quyền xóa: Chỉ khi trạng thái là draft hoặc rejected (canEditStatus) và là Creator/Admin
        const canDelete = canEditStatus && (isCreator || isAdmin);

        // Quyền duyệt: Manager/Admin HOẶC người tạo Task (nếu có taskId) và trạng thái submitted/public
        const canApproveOrRejectReport = (isManager || isAdmin || (String(currentReport.taskId?.createdBy || currentReport.createdBy?._id) === String(currentUser._id)))
            && ['submitted', 'public'].includes(currentReport.status);

        // Chỉ cho phép request edit nếu:
        // 1. User không phải là người có quyền chỉnh sửa cơ bản
        // 2. Trạng thái KHÔNG PHẢI là đã duyệt/phát hành
        // 3. User chưa có Pending/Approved Request
        const isReporterWithoutBaseAccess = !(isCreator || isManager || isAdmin || isAssignedReporter || hasApprovedRequest);
        const canRequestEditPermission = isReporterWithoutBaseAccess && !isPublicStatus && !hasPendingRequest;

        // Quyền xem: Người có quyền chỉnh sửa cơ bản HOẶC báo cáo đã Public Status
        const canView = hasBaseEditPermission || isPublicStatus;

        return {
            canView,
            canEdit: canShowEditButton, // Dùng canShowEditButton làm quyền chỉnh sửa thực tế
            canShowEditButton,
            editButtonLabel, // Nhãn cho nút sửa
            canDelete,
            canMakePublic: canEditStatus && hasBaseEditPermission, // draft/rejected -> public/submitted
            canRetractPublic: ['public', 'submitted'].includes(currentReport.status) && hasBaseEditPermission, // public/submitted -> draft
            canApproveOrRejectReport,
            canPublish: (isManager || isAdmin) && ['approved', 'in_evaluation'].includes(currentReport.status),
            canUnpublish: (isManager || isAdmin) && currentReport.status === 'published',
            canRequestEditPermission,
            hasPendingRequest,
            isCreator,
            isOverallTdg: currentReport.type === 'overall_tdg',
            canViewEvaluations: isManagerOrAdmin || (currentReport.type === 'overall_tdg' && isPublicStatus),
            hasBaseEditPermission
        };
    }, [isManagerOrAdmin]);

    const permissions = getPermissions(report, user);

    const fetchReportDetail = useCallback(async () => {
        if (!id || !user) return;
        try {
            setLoading(true);
            const response = await apiMethods.reports.getById(id);
            const reportData = response.data?.data || response.data;
            setReport(reportData);

            // Fetch data cho tabs (chỉ fetch nếu có thể view)
            if (getPermissions(reportData, user).canView) {
                fetchEvidences();
                if (reportData.type === 'overall_tdg' && (reportData.status === 'approved' || reportData.status === 'in_evaluation' || reportData.status === 'published')) {
                    fetchAssignments();
                }
            }
        } catch (error) {
            console.error('Fetch report error:', error);
            toast.error('Không thể tải thông tin báo cáo');
            router.push('/reports');
        } finally {
            setLoading(false);
        }
    }, [id, user, router]);

    const fetchEvidences = async () => {
        try {
            const response = await apiMethods.reports.getEvidences(id);
            // Sửa Vấn đề 1: Kiểm tra cấu trúc dữ liệu trả về và đảm bảo nó không phải là mảng rỗng nếu có dữ liệu.
            // Data trả về là mảng các object { contextText, evidenceId: { code, name, _id } }
            setEvidences(response.data?.data || []);
        } catch (error) {
            console.error('Fetch evidences error:', error);
        }
    };

    const fetchAssignments = async () => {
        try {
            // Lấy assignments dựa trên reportId (được populate từ getReportById)
            const response = await apiMethods.reports.getById(id);
            // Cấu trúc report trả về chứa 'assignments' đã được populate:
            // report.assignments = [{ _id, evaluatorId: {fullName, _id}, deadline, statusText, evaluationId }]
            setAssignments(response.data?.data?.assignments || []);
        } catch (error) {
            console.error('Fetch assignments error:', error);
        }
    };

    // Cập nhật hàm fetchComments để lấy trực tiếp từ Report
    const fetchComments = async () => {
        try {
            const response = await apiMethods.reports.getComments(id);
            setReport(prev => ({ ...prev, reviewerComments: response.data.data }));
        } catch (error) {
            console.error('Fetch comments error:', error);
        }
    };

    useEffect(() => {
        if (!isLoading && !user) {
            router.replace('/login');
            return;
        }
        fetchReportDetail();
    }, [fetchReportDetail, user, isLoading, router]);

    // Redirect nếu không có quyền xem
    useEffect(() => {
        if (!loading && report && user && !permissions.canView) {
            toast.error("Bạn không có quyền xem báo cáo này.");
            router.replace('/reports');
        }
    }, [loading, report, user, permissions.canView, router]);

    // Xử lý chuyển tab để fetch data
    useEffect(() => {
        if (!report || isFetchingData) return;

        if (activeTab === 'evidences') {
            fetchEvidences();
        } else if (activeTab === 'comments') {
            fetchComments();
        }
    }, [activeTab, report]);


    // --- HÀM XỬ LÝ HÀNH ĐỘNG ---

    const handleAction = async (action, data = {}) => {
        if (!report) return;

        let confirmationMessage = '';
        let apiCall = null;
        let successMessage = '';

        switch (action) {
            case 'edit':
                router.push(`/reports/${id}/edit`);
                return;
            case 'delete':
                confirmationMessage = 'Bạn có chắc chắn muốn XÓA báo cáo này? Thao tác này KHÔNG thể hoàn tác.';
                apiCall = apiMethods.reports.delete(id);
                successMessage = 'Xóa báo cáo thành công';
                break;
            case 'makePublic':
                confirmationMessage = 'Bạn có chắc chắn muốn CÔNG KHAI/NỘP báo cáo này?';
                apiCall = apiMethods.reports.makePublic(id);
                successMessage = 'Công khai/Nộp báo cáo thành công';
                break;
            case 'retractPublic':
                confirmationMessage = 'Bạn có chắc chắn muốn THU HỒI công khai báo cáo này về trạng thái Draft?';
                apiCall = apiMethods.reports.retractPublic(id);
                successMessage = 'Thu hồi công khai báo cáo thành công';
                break;
            case 'approve':
                confirmationMessage = 'Bạn có chắc chắn muốn PHÊ DUYỆT báo cáo này?';
                apiCall = apiMethods.reports.approve(id);
                successMessage = 'Phê duyệt báo cáo thành công';
                break;
            case 'reject':
                confirmationMessage = 'Bạn có chắc chắn muốn TỪ CHỐI báo cáo này?';
                apiCall = apiMethods.reports.reject(id, data);
                successMessage = 'Từ chối báo cáo thành công';
                break;
            case 'publish':
                confirmationMessage = 'Bạn có chắc chắn muốn PHÁT HÀNH (PUBLISH) báo cáo này?';
                apiCall = apiMethods.reports.publish(id);
                successMessage = 'Phát hành báo cáo thành công';
                break;
            case 'unpublish':
                confirmationMessage = 'Bạn có chắc chắn muốn THU HỒI PHÁT HÀNH báo cáo này?';
                apiCall = apiMethods.reports.unpublish(id);
                successMessage = 'Thu hồi xuất bản báo cáo thành công';
                break;
            case 'requestEdit':
                confirmationMessage = 'Bạn có muốn gửi yêu cầu cấp quyền chỉnh sửa tới người tạo báo cáo?';
                apiCall = apiMethods.reports.requestEditPermission(id);
                successMessage = 'Yêu cầu cấp quyền đã được gửi';
                break;
            default:
                toast.error(`Hành động ${action} chưa được hỗ trợ.`);
                return;
        }

        if (action !== 'reject' && !confirm(confirmationMessage)) return;

        try {
            setActionLoading(prev => ({ ...prev, [action]: true }));
            await apiCall;
            toast.success(successMessage);
            // Xóa báo cáo thì chuyển hướng
            if (action === 'delete') {
                router.replace('/reports');
            } else {
                fetchReportDetail();
            }
        } catch (error) {
            toast.error(error.response?.data?.message || `Lỗi khi thực hiện ${action}`);
        } finally {
            setActionLoading(prev => ({ ...prev, [action]: false }));
        }
    };

    const handleDownloadReport = async (format = 'html') => {
        try {
            setActionLoading(prev => ({ ...prev, download: true }))
            const response = await apiMethods.reports.download(id, format)

            const contentDisposition = response.headers['content-disposition'];
            let filename = `${report.code}-report.${format}`;

            if (contentDisposition) {
                const filenameMatch = contentDisposition.match(/filename\*?=['"]?(?:UTF-8'')?([^;"\r\n]*)['"]?/i);
                if (filenameMatch && filenameMatch[1]) {
                    filename = decodeURIComponent(filenameMatch[1].replace(/\"/g, ''));
                }
            }

            const url = window.URL.createObjectURL(new Blob([response.data]))
            const link = document.createElement('a')
            link.href = url
            link.setAttribute('download', filename)
            document.body.appendChild(link)
            link.click()
            document.body.removeChild(link)
            window.URL.revokeObjectURL(url)

            toast.success(`Tải xuống thành công định dạng ${format.toUpperCase()}`)
        } catch (error) {
            console.error('Download error:', error)
            toast.error(error.response?.data?.message || 'Lỗi khi tải xuống')
        } finally {
            setActionLoading(prev => ({ ...prev, download: false }))
        }
    }

    const getStatusColor = (status) => {
        const colors = {
            draft: 'bg-gray-100 text-gray-800 border-gray-300',
            in_progress: 'bg-sky-100 text-sky-800 border-sky-300',
            submitted: 'bg-cyan-100 text-cyan-800 border-cyan-300',
            public: 'bg-blue-100 text-blue-800 border-blue-300',
            approved: 'bg-green-100 text-green-800 border-green-300',
            rejected: 'bg-red-100 text-red-800 border-red-300',
            in_evaluation: 'bg-sky-100 text-sky-800 border-sky-300',
            published: 'bg-purple-100 text-purple-800 border-purple-300',
        }
        return colors[status] || 'bg-gray-100 text-gray-800 border-gray-300'
    }

    const getStatusLabel = (status) => {
        const labels = {
            draft: 'Bản nháp',
            in_progress: 'Đang thực hiện',
            submitted: 'Đã nộp chờ duyệt',
            public: 'Công khai',
            approved: 'Chấp thuận',
            rejected: 'Từ chối',
            in_evaluation: 'Đang đánh giá',
            published: 'Phát hành',
        }
        return labels[status] || status
    }


    // --- CHECK LOADING VÀ RENDER SỚM ---
    if (loading || !report || !user) {
        return (
            <Layout title="Đang tải báo cáo...">
                <div className="flex flex-col justify-center items-center py-20">
                    <Loader2 className="w-12 h-12 text-blue-600 animate-spin mb-4" />
                    <p className="text-gray-600 font-medium">Đang tải dữ liệu báo cáo...</p>
                </div>
            </Layout>
        );
    }
    // --- END CHECK LOADING ---


    return (
        <Layout title={`Chi tiết báo cáo: ${report.code}`} breadcrumbItems={breadcrumbItems}>
            <div className="space-y-6">

                {/* Header Section */}
                <div className="bg-white rounded-2xl shadow-2xl border border-gray-100 p-8 space-y-6">

                    {/* Hàng 1: Back Button và Download/Edit Buttons */}
                    <div className="flex items-center justify-between border-b pb-4 border-gray-200">
                        <button
                            onClick={() => router.back()}
                            className="inline-flex items-center px-4 py-2 text-gray-700 bg-gray-100 rounded-xl hover:bg-gray-200 font-medium text-sm transition-all shadow-md hover:shadow-lg"
                        >
                            <ArrowLeft className="h-4 w-4 mr-2" />
                            Quay lại
                        </button>
                        <div className="flex gap-3 flex-wrap">
                            {/* LOGIC NÚT SỬA MỚI (CHỈ HIỆN KHI DRAFT HOẶC REJECTED VÀ CÓ QUYỀN) */}
                            {permissions.canShowEditButton && (
                                <button
                                    onClick={() => handleAction('edit')}
                                    className="inline-flex items-center px-5 py-2.5 bg-blue-600 text-white rounded-xl hover:bg-blue-700 font-semibold transition-all text-sm shadow-md hover:shadow-lg hover:scale-[1.02]"
                                    disabled={actionLoading.edit}
                                >
                                    <Edit className="h-4 w-4 mr-2" />
                                    {permissions.editButtonLabel}
                                </button>
                            )}
                            {/* THAY THẾ NÚT TẢI XUỐNG CŨ BẰNG DOWNLOAD DROPDOWN */}
                            <DownloadDropdown handleDownloadReport={handleDownloadReport} actionLoading={actionLoading} />
                        </div>
                    </div>

                    {/* Hàng 2: Tiêu đề chính, Code và Status */}
                    <div className="space-y-3">
                        <div className="flex items-center gap-3 mb-2">
                            <span className="text-sm font-mono font-semibold text-blue-700 bg-blue-100 px-3 py-1 rounded-full border border-blue-300 shadow-inner">
                                {report.code}
                            </span>
                            <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium border ${getStatusColor(report.status)} shadow-inner`}>
                                {getStatusLabel(report.status)}
                            </span>
                            <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-purple-100 text-purple-800 border border-purple-300 shadow-inner">
                                {report.typeText}
                            </span>
                        </div>
                        <h1 className="text-4xl font-extrabold text-gray-900 mb-2 leading-tight">
                            {report.title}
                        </h1>
                        {report.summary && (
                            <p className="text-gray-700 text-lg italic border-l-4 border-blue-400 pl-3 pt-1">
                                {report.summary}
                            </p>
                        )}
                    </div>

                    {/* Hàng 3: Metadata Row */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-4 border-t border-gray-200">
                        <InfoCard icon={User} label="Người tạo" value={report.createdBy?.fullName || 'N/A'} color="blue" />
                        <InfoCard icon={Calendar} label="Ngày tạo" value={formatDate(report.createdAt)} color="green" />
                        <InfoCard icon={Eye} label="Lượt xem" value={report.metadata?.viewCount || 0} color="purple" />
                        <InfoCard icon={Download} label="Lượt tải" value={report.metadata?.downloadCount || 0} color="orange" />
                    </div>
                </div>

                {/* Main Content & Actions */}
                <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
                    {/* Tabs Content (Col 1-3) */}
                    <div className="lg:col-span-3">

                        {/* Tabs Navigation */}
                        <div className="bg-white rounded-t-xl shadow-lg border border-b-0 border-gray-100">
                            <div className="flex space-x-1 p-2 overflow-x-auto">
                                <TabButton icon={FileText} label="Nội dung" tabId="content" activeTab={activeTab} setActiveTab={setActiveTab} />
                                <TabButton icon={LinkIcon} label={`Minh chứng (${evidences.length})`} tabId="evidences" activeTab={activeTab} setActiveTab={setActiveTab} />
                                {permissions.canViewEvaluations && (
                                    <TabButton icon={CheckCircle} label={`Đánh giá (${report.evaluationProgress?.totalAssignments || 0})`} tabId="evaluations" activeTab={activeTab} setActiveTab={setActiveTab} />
                                )}
                                <TabButton icon={MessageSquare} label={`Nhận xét (${report.reviewerComments?.length || 0})`} tabId="comments" activeTab={activeTab} setActiveTab={setActiveTab} />
                            </div>
                        </div>

                        {/* Tabs Content - Đã thêm padding vào trong từng tab component */}
                        <div className="bg-white rounded-b-xl shadow-xl border border-gray-100 p-0">
                            {activeTab === 'content' && (
                                <div className="prose max-w-none min-h-[400px] p-6">
                                    <h3 className="text-xl font-bold text-gray-900 border-b pb-3 mb-4">Nội dung Báo cáo</h3>
                                    <div dangerouslySetInnerHTML={{ __html: report.content || '<p class="text-gray-500 italic">Báo cáo này chưa có nội dung chi tiết.</p>' }} />
                                </div>
                            )}

                            {activeTab === 'evidences' && <EvidenceTab evidences={evidences} />}
                            {activeTab === 'evaluations' && permissions.canViewEvaluations && <EvaluationsTab report={report} assignments={assignments} user={user} />}
                            {activeTab === 'comments' && (
                                <CommentsTab
                                    comments={report.reviewerComments || []}
                                    reportId={id}
                                    canEdit={permissions.canEdit}
                                    user={user}
                                    fetchReportDetail={fetchReportDetail}
                                />
                            )}
                        </div>
                    </div>

                    {/* Action Panel (Col 4) */}
                    <div className="lg:col-span-1 space-y-6">
                        <ActionPanel permissions={permissions} report={report} handleAction={handleAction} actionLoading={actionLoading} />
                    </div>
                </div>

            </div>
        </Layout>
    )
}

// --- SUB-COMPONENTS ---

const InfoCard = ({ icon: Icon, label, value, color }) => {
    const colorMap = {
        blue: 'bg-blue-100 text-blue-700',
        green: 'bg-green-100 text-green-700',
        purple: 'bg-purple-100 text-purple-700',
        orange: 'bg-orange-100 text-orange-700',
    };
    return (
        <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-xl border border-gray-200 shadow-inner">
            <div className={`p-2 rounded-lg ${colorMap[color]}`}>
                <Icon className="h-5 w-5" />
            </div>
            <div>
                <p className="text-xs text-gray-500 font-medium">{label}</p>
                <p className="text-sm font-semibold text-gray-900">{value}</p>
            </div>
        </div>
    );
};

const TabButton = ({ icon: Icon, label, tabId, activeTab, setActiveTab }) => (
    <button
        onClick={() => setActiveTab(tabId)}
        className={`flex-1 px-4 py-3 text-sm font-semibold rounded-lg transition-all flex items-center justify-center space-x-2 ${
            activeTab === tabId
                ? 'bg-white text-blue-700 border-b-4 border-blue-600 shadow-inner -mb-px' // Màu nền trắng, đường viền dày dưới
                : 'text-gray-600 hover:bg-gray-100'
        }`}
    >
        <Icon className="h-4 w-4" />
        <span>{label}</span>
    </button>
);

const ActionPanel = ({ permissions, report, handleAction, actionLoading }) => {
    const [showRejectModal, setShowRejectModal] = useState(false);
    const [rejectReason, setRejectReason] = useState('');

    const handleRejectReportConfirm = async () => {
        if (!rejectReason.trim()) {
            toast.error('Vui lòng nhập lý do từ chối.');
            return;
        }
        await handleAction('reject', { feedback: rejectReason });
        setShowRejectModal(false);
        setRejectReason('');
    };

    // Fallback cho logic phân quyền đánh giá
    const handleNavigateToReviewAssignment = () => {
        if (report.type !== 'overall_tdg') {
            toast.error('Chỉ có thể phân công đánh giá cho Báo cáo Tổng hợp TĐG.');
            return;
        }
        window.open(`/assignments/assign-reviewers?reportIds=${report._id}`, '_blank');
    };

    const isEditButtonDisabled = actionLoading.edit;
    const isEditButtonVisible = permissions.canShowEditButton || permissions.canRequestEditPermission;

    return (
        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-6 space-y-4">
            <h3 className="text-xl font-bold text-gray-900 border-b pb-3 mb-3">Thao tác Quản lý</h3>

            {/* CÁC THAO TÁC CƠ BẢN */}
            <div className="grid grid-cols-2 gap-3">
                {/* NÚT CHỈNH SỬA / YÊU CẦU SỬA */}
                {isEditButtonVisible && (
                    permissions.canShowEditButton ? (
                        <button
                            onClick={() => handleAction('edit')}
                            className={`flex items-center justify-center gap-2 px-4 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-all font-semibold text-sm shadow-md hover:shadow-lg ${isEditButtonDisabled ? 'opacity-50 cursor-not-allowed' : ''}`}
                            disabled={actionLoading.edit}
                        >
                            <Edit className="w-4 h-4" />
                            {permissions.editButtonLabel}
                        </button>
                    ) : (
                        <button
                            onClick={() => handleAction('requestEdit')}
                            disabled={!permissions.canRequestEditPermission || actionLoading.requestEdit || permissions.hasPendingRequest}
                            className="flex items-center justify-center gap-2 px-4 py-3 bg-orange-600 text-white rounded-xl hover:bg-orange-700 disabled:opacity-50 transition-all font-semibold text-sm shadow-md hover:shadow-lg"
                            title={permissions.hasPendingRequest ? 'Đã gửi yêu cầu và đang chờ duyệt' : 'Yêu cầu quyền chỉnh sửa'}
                        >
                            <Users className="w-4 h-4" />
                            {permissions.hasPendingRequest ? 'Đang chờ duyệt' : 'Yêu cầu sửa'}
                        </button>
                    )
                )}

                {permissions.canDelete && (
                    <button
                        onClick={() => handleAction('delete')}
                        disabled={actionLoading.delete}
                        className="flex items-center justify-center gap-2 px-4 py-3 bg-red-600 text-white rounded-xl hover:bg-red-700 disabled:opacity-50 transition-all font-semibold text-sm shadow-md hover:shadow-lg"
                    >
                        <Trash2 className="w-4 h-4" />
                        Xóa
                    </button>
                )}

            </div>

            <hr className="border-gray-200" />

            {/* CÁC THAO TÁC CÔNG KHAI / THU HỒI */}
            {permissions.canMakePublic && (
                <button
                    onClick={() => handleAction('makePublic')}
                    disabled={actionLoading.makePublic}
                    className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-cyan-600 text-white rounded-xl hover:bg-cyan-700 disabled:opacity-50 transition-all font-semibold text-sm shadow-md hover:shadow-lg"
                >
                    <Send className="w-4 h-4" />
                    Nộp/Công khai
                </button>
            )}

            {permissions.canRetractPublic && (
                <button
                    onClick={() => handleAction('retractPublic')}
                    disabled={actionLoading.retractPublic}
                    className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-orange-600 text-white rounded-xl hover:bg-orange-700 disabled:opacity-50 transition-all font-semibold text-sm shadow-md hover:shadow-lg"
                >
                    <RotateCcw className="w-4 h-4" />
                    Thu hồi công khai
                </button>
            )}

            {/* CÁC THAO TÁC PHÊ DUYỆT */}
            {permissions.canApproveOrRejectReport && (
                <>
                    <hr className="border-gray-200" />
                    <div className="grid grid-cols-2 gap-3">
                        <button
                            onClick={() => handleAction('approve')}
                            disabled={actionLoading.approve}
                            className="flex items-center justify-center gap-2 px-4 py-3 bg-emerald-600 text-white rounded-xl hover:bg-emerald-700 disabled:opacity-50 transition-all font-semibold text-sm shadow-md hover:shadow-lg"
                        >
                            <CheckCircle className="w-4 h-4" />
                            Phê duyệt
                        </button>
                        <button
                            onClick={() => setShowRejectModal(true)}
                            disabled={actionLoading.reject}
                            className="flex items-center justify-center gap-2 px-4 py-3 bg-red-600 text-white rounded-xl hover:bg-red-700 disabled:opacity-50 transition-all font-semibold text-sm shadow-md hover:shadow-lg"
                        >
                            <XCircle className="w-4 h-4" />
                            Từ chối
                        </button>
                    </div>
                </>
            )}

            {/* CÁC THAO TÁC ĐÁNH GIÁ VÀ PHÁT HÀNH */}
            {permissions.isOverallTdg && (report.status === 'approved' || report.status === 'in_evaluation') && (
                <>
                    <hr className="border-gray-200" />
                    <button
                        onClick={handleNavigateToReviewAssignment}
                        className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition-all font-semibold text-sm shadow-md hover:shadow-lg"
                    >
                        <Users className="w-4 h-4" />
                        Phân công đánh giá
                    </button>
                </>
            )}

            {(permissions.canPublish || permissions.canUnpublish) && (
                <>
                    <hr className="border-gray-200" />
                    {permissions.canPublish && (
                        <button
                            onClick={() => handleAction('publish')}
                            disabled={actionLoading.publish}
                            className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-purple-600 text-white rounded-xl hover:bg-purple-700 disabled:opacity-50 transition-all font-semibold text-sm shadow-md hover:shadow-lg"
                        >
                            <CheckCircle className="w-4 h-4" />
                            Phát hành
                        </button>
                    )}
                    {permissions.canUnpublish && (
                        <button
                            onClick={() => handleAction('unpublish')}
                            disabled={actionLoading.unpublish}
                            className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-gray-600 text-white rounded-xl hover:bg-gray-700 disabled:opacity-50 transition-all font-semibold text-sm shadow-md hover:shadow-lg"
                        >
                            <RotateCcw className="w-4 h-4" />
                            Thu hồi Phát hành
                        </button>
                    )}
                </>
            )}

            {/* Reject Modal */}
            <RejectModal
                isOpen={showRejectModal}
                reason={rejectReason}
                setReason={setRejectReason}
                onConfirm={handleRejectReportConfirm}
                onCancel={() => { setShowRejectModal(false); setRejectReason(''); }}
                loading={actionLoading.reject}
            />
        </div>
    );
};

// Component Modal cho Từ chối (Lấy từ file gốc)
const RejectModal = ({ isOpen, reason, setReason, onConfirm, onCancel, loading }) => {
    if (!isOpen) return null;
    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6">
                <h3 className="text-lg font-bold text-gray-900 mb-4">Từ chối báo cáo</h3>
                <textarea
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    placeholder="Nhập lý do từ chối..."
                    rows={4}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 resize-none"
                />
                <div className="flex gap-3 mt-6">
                    <button
                        onClick={onCancel}
                        className="flex-1 px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 transition-all font-medium"
                    >
                        Hủy
                    </button>
                    <button
                        onClick={onConfirm}
                        disabled={!reason.trim() || loading}
                        className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50 transition-all font-medium inline-flex items-center justify-center"
                    >
                        {loading ? (
                            <>
                                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                Đang xử lý
                            </>
                        ) : (
                            'Xác nhận từ chối'
                        )}
                    </button>
                </div>
            </div>
        </div>
    );
};