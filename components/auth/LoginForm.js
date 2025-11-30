import { useState } from 'react'
import { useRouter } from 'next/router'
import { useAuth } from '../../contexts/AuthContext'
import {
    Mail,
    Lock,
    Eye,
    EyeOff,
} from 'lucide-react'
import ForgotPassword from "./ForgotPassword"
import { signIn } from 'next-auth/react'
import toast from 'react-hot-toast'

export default function LoginForm() {
    const [showPassword, setShowPassword] = useState(false)
    const [showForgotPassword, setShowForgotPassword] = useState(false)
    const [formData, setFormData] = useState({
        username: '',
        password: ''
    })
    const [rememberMe, setRememberMe] = useState(false)
    const [isLoading, setIsLoading] = useState(false)
    const [error, setError] = useState('')

    const { login } = useAuth()
    const router = useRouter()

    const handleSubmit = async (e) => {
        e.preventDefault()
        setError('')

        if (!formData.username || !formData.password) {
            setError('Vui lòng nhập đầy đủ thông tin')
            return
        }

        if (formData.password.length < 6) {
            setError('Mật khẩu phải lớn hơn 6 ký tự')
            return
        }

        setIsLoading(true)

        try {
            const result = await login(formData.username, formData.password, rememberMe)

            if (result.success) {
                toast.success('Đăng nhập thành công!')
                router.push('/dashboard')
            } else {
                setError(result.message || 'Đăng nhập thất bại')
                toast.error(result.message || 'Đăng nhập thất bại')
            }
        } catch (err) {
            const errorMsg = err.message || 'Có lỗi xảy ra, vui lòng thử lại'
            setError(errorMsg)
            toast.error(errorMsg)
        } finally {
            setIsLoading(false)
        }
    }

    const handleInputChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        })
        if (error) setError('')
    }

    if (showForgotPassword) {
        return (
            <ForgotPassword
                onBackToLogin={() => setShowForgotPassword(false)}
            />
        )
    }

    return (
        <div className="min-h-screen relative overflow-hidden">
            <div
                className="absolute inset-0 bg-cover bg-center"
                style={{ backgroundImage: "url('/images/LoginVer3.png')" }}
            >
                <div className="absolute inset-0 bg-white/10" />
            </div>


            {/* Login Form Container */}
            <div className="relative z-10 min-h-screen flex items-center justify-center lg:justify-end p-6 lg:pr-16 xl:pr-24">
                <div className="w-full max-w-md p-8 space-y-6 rounded-lg shadow-2xl backdrop-blur-xl bg-white/95 border border-gray-200/50">

                    {/* Logo Header */}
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

                    <h1 className="text-2xl font-bold text-center text-gray-800">
                        Đăng nhập
                    </h1>

                    <form onSubmit={handleSubmit} className="space-y-6">
                        {error && (
                            <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg text-sm">
                                {error}
                            </div>
                        )}

                        <div>
                            <label className="block text-sm font-medium mb-2 text-gray-700">
                                TÊN ĐĂNG NHẬP
                            </label>
                            <div className="relative">
                                <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                                <input
                                    type="text"
                                    name="username"
                                    value={formData.username}
                                    onChange={handleInputChange}
                                    placeholder="Nhập tên đăng nhập"
                                    autoComplete="username"
                                    className="w-full pl-10 pr-4 py-3 text-base rounded-lg border bg-white border-gray-300 text-gray-800 placeholder-gray-500 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                                    required
                                />
                            </div>
                        </div>

                        <div>
                            <div className="flex justify-between items-center mb-2">
                                <label className="text-sm font-medium text-gray-700">
                                    MẬT KHẨU
                                </label>
                                <button
                                    type="button"
                                    onClick={() => setShowForgotPassword(true)}
                                    className="text-blue-500 text-sm hover:underline focus:outline-none"
                                >
                                    Quên mật khẩu?
                                </button>
                            </div>
                            <div className="relative">
                                <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                                <input
                                    type={showPassword ? 'text' : 'password'}
                                    name="password"
                                    value={formData.password}
                                    onChange={handleInputChange}
                                    placeholder="Nhập mật khẩu"
                                    autoComplete="current-password"
                                    className="w-full pl-10 pr-12 py-3 text-base rounded-lg border bg-white border-gray-300 text-gray-800 placeholder-gray-500 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                                    required
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 focus:outline-none"
                                >
                                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                                </button>
                            </div>
                        </div>

                        <div className="flex items-center">
                            <input
                                type="checkbox"
                                id="remember"
                                checked={rememberMe}
                                onChange={(e) => setRememberMe(e.target.checked)}
                                className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                            />
                            <label htmlFor="remember" className="ml-2 text-sm text-gray-600">
                                Ghi nhớ đăng nhập
                            </label>
                        </div>

                        <button
                            type="submit"
                            disabled={isLoading}
                            className={`w-full py-3 px-4 text-base rounded-lg font-medium transition-all duration-200 ${
                                isLoading
                                    ? 'bg-gray-400 cursor-not-allowed'
                                    : 'bg-blue-600 hover:bg-blue-700'
                            } text-white shadow-lg focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500`}
                        >
                            {isLoading ? (
                                <div className="flex items-center justify-center space-x-2">
                                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                    <span>Đang đăng nhập...</span>
                                </div>
                            ) : (
                                'Đăng nhập'
                            )}
                        </button>

                        <div className="text-center">
                            <span className="text-sm text-gray-500"> - HOẶC - </span>
                        </div>

                        <button
                            type="button"
                            className="w-full py-3 px-4 text-base rounded-lg font-medium border bg-white border-gray-300 text-gray-700 hover:bg-gray-50 flex items-center justify-center space-x-2 transition-all"
                            onClick={() => signIn('azure-ad', { callbackUrl: '/dashboard' })}
                        >
                            <div className="w-5 h-5 bg-blue-500 rounded flex items-center justify-center">
                                <span className="text-white text-xs font-bold">M</span>
                            </div>
                            <span>Đăng nhập với Microsoft</span>
                        </button>
                    </form>

                    <div className="mt-8 text-center">
                        <p className="text-xs text-gray-500">
                            © 2025 CMC University. Made by Digital University PMU.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    )
}