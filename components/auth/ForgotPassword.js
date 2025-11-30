import { useState } from 'react'
import { Mail, ArrowLeft, CheckCircle } from 'lucide-react' // Đã bỏ Moon, Sun
import toast from 'react-hot-toast'
import { apiMethods } from '../../services/api'

export default function ForgotPassword({ onBackToLogin /* Đã bỏ isDarkMode: parentDarkMode, onToggleTheme */ }) {
    const [email, setEmail] = useState('')
    const [loading, setLoading] = useState(false)
    const [emailSent, setEmailSent] = useState(false)
    const [error, setError] = useState('')
    // Đã bỏ isDarkMode state

    // Đã bỏ toggleTheme function

    const validateEmail = (email) => {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
        return emailRegex.test(email)
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        setError('')

        if (!email) {
            setError('Vui lòng nhập địa chỉ email')
            return
        }

        if (!validateEmail(email)) {
            setError('Địa chỉ email không hợp lệ')
            return
        }

        try {
            setLoading(true)
            await apiMethods.forgotPassword(email)
            setEmailSent(true)
            toast.success('Email khôi phục mật khẩu đã được gửi')
        } catch (error) {
            const errorMessage = error.response?.data?.message || 'Lỗi gửi email khôi phục'
            setError(errorMessage)
            toast.error(errorMessage)
        } finally {
            setLoading(false)
        }
    }

    const handleResendEmail = async () => {
        try {
            setLoading(true)
            await apiMethods.forgotPassword(email)
            toast.success('Email đã được gửi lại')
        } catch (error) {
            toast.error('Lỗi gửi email')
        } finally {
            setLoading(false)
        }
    }

    // Logo Component
    const LogoHeader = () => (
        <div className="flex flex-col items-center">
            <img
                src="/images/CMC_logo_uni.png"
                alt="CMC Logo"
                className="w-32 mb-4"
            />
            <p className="text-sm text-gray-500">
                Hệ thống quản lý minh chứng
            </p>
        </div>
    )

    const PageLayout = ({ children }) => (
        <div className="min-h-screen relative overflow-hidden">
            <div
                className="absolute inset-0 bg-cover bg-center"
                style={{ backgroundImage: "url('/images/LoginVer3.png')" }}
            >
                <div className="absolute inset-0 bg-white/10" />
            </div>


            {/* Form Container */}
            <div className="relative z-10 min-h-screen flex items-center justify-center lg:justify-end p-6 lg:pr-16 xl:pr-24">
                <div className="w-full max-w-md p-8 space-y-6 rounded-lg shadow-2xl backdrop-blur-xl bg-white/95 border border-gray-200/50">
                    {children}
                </div>
            </div>
        </div>
    )

    if (emailSent) {
        return (
            <PageLayout>
                <LogoHeader />

                <div className="text-center">
                    <div className="mx-auto h-16 w-16 bg-green-100 rounded-full flex items-center justify-center mt-6">
                        <CheckCircle className="h-8 w-8 text-green-600" />
                    </div>
                    <h2 className="mt-6 text-2xl font-bold text-gray-900">
                        Email đã được gửi
                    </h2>
                    <p className="mt-2 text-sm text-gray-600">
                        Chúng tôi đã gửi hướng dẫn đến
                        <span className="font-medium text-blue-500"> {email}</span>
                    </p>
                </div>

                <div className="space-y-4 pt-4">
                    <div className="text-center">
                        <p className="text-sm mb-4 text-gray-600">
                            Vui lòng kiểm tra hộp thư và làm theo hướng dẫn.
                        </p>
                        <p className="text-xs text-gray-500">
                            (Kiểm tra cả thư mục spam/rác)
                        </p>
                    </div>

                    <div className="flex flex-col space-y-3">
                        <button
                            onClick={handleResendEmail}
                            disabled={loading}
                            className="w-full flex justify-center py-2 px-4 border rounded-md shadow-sm text-sm font-medium transition-colors border-gray-300 text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
                        >
                            {loading ? 'Đang gửi...' : 'Gửi lại email'}
                        </button>

                        <button
                            onClick={onBackToLogin}
                            className="w-full flex justify-center items-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                        >
                            <ArrowLeft className="h-4 w-4 mr-2" />
                            Quay lại đăng nhập
                        </button>
                    </div>
                </div>
            </PageLayout>
        )
    }

    return (
        <PageLayout>
            <LogoHeader />

            <div className="text-center">
                <h2 className="text-2xl font-bold text-gray-900">
                    Quên mật khẩu?
                </h2>
                <p className="mt-2 text-sm text-gray-600">
                    Nhập email để nhận hướng dẫn khôi phục
                </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                    <label className="block text-sm font-medium mb-2 text-gray-700">
                        Địa chỉ email
                    </label>
                    <div className="relative">
                        <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                        <input
                            type="email"
                            value={email}
                            onChange={(e) => {
                                setEmail(e.target.value)
                                setError('')
                            }}
                            placeholder="Nhập địa chỉ email"
                            className={`w-full pl-10 pr-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors bg-white border-gray-300 text-gray-800 placeholder-gray-500 focus:border-blue-500 ${error ? 'border-red-500' : ''}`}
                            required
                        />
                    </div>
                    {error && (
                        <p className="text-red-500 text-sm mt-2">{error}</p>
                    )}
                </div>

                <button
                    type="submit"
                    disabled={loading}
                    className="w-full flex justify-center py-3 px-4 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                >
                    {loading ? (
                        <div className="flex items-center">
                            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                            Đang gửi...
                        </div>
                    ) : (
                        'Gửi email khôi phục'
                    )}
                </button>

                <div className="text-center">
                    <button
                        type="button"
                        onClick={onBackToLogin}
                        className="inline-flex items-center text-sm font-medium text-blue-600 hover:text-blue-500"
                    >
                        <ArrowLeft className="h-4 w-4 mr-1" />
                        Quay lại đăng nhập
                    </button>
                </div>
            </form>
        </PageLayout>
    )
}