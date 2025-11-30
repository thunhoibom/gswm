import { useState, useEffect } from 'react'
import { useAuth } from '../../contexts/AuthContext'
import {
    User,
    Settings,
    LogOut,
    ChevronDown,
    Menu,
    X
} from 'lucide-react'

export default function Header({ onMenuClick, sidebarOpen }) {
    const { user, logout } = useAuth()
    const [userDropdownOpen, setUserDropdownOpen] = useState(false)

    const handleLogout = async () => {
        await logout()
        setUserDropdownOpen(false)
    }

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (!event.target.closest('.dropdown-container')) {
                setUserDropdownOpen(false)
            }
        }

        document.addEventListener('mousedown', handleClickOutside)
        return () => document.removeEventListener('mousedown', handleClickOutside)
    }, [])

    return (
        <header className="fixed top-0 left-0 right-0 bg-white shadow-md border-b z-50" style={{ borderColor: '#E5E7EB', height: '80px' }}>
            <div className="flex items-center justify-between px-6 h-full">
                {/* Left side */}
                <div className="flex items-center space-x-4">
                    <button
                        onClick={onMenuClick}
                        className="p-2 rounded-xl text-gray-500 hover:bg-blue-50 lg:hidden transition-colors"
                    >
                        {sidebarOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
                    </button>

                    <div className="flex items-center space-x-3">
                        {/* Logo */}
                        <div className="w-12 h-12 rounded-xl flex items-center justify-center shadow-lg bg-white">
                            <img
                                src="/images/CMC_logo_ver01.png"
                                alt="CMC University Logo"
                                className="w-10 h-10 object-contain"
                            />
                        </div>

                        {/* Text */}
                        <div className="hidden sm:block">
                            <h1 className="text-xl font-bold" style={{ color: '#0066CC' }}>
                                GSWM Dashboard
                            </h1>
                            <p className="text-sm text-gray-600">
                                Hệ thống giám sát quản lý nước
                            </p>
                        </div>
                    </div>
                </div>

                {/* Right side */}
                <div className="flex items-center space-x-3">
                    {/* User Dropdown */}
                    <div className="relative dropdown-container">
                        <button
                            onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                            className="flex items-center space-x-2 p-2 rounded-xl hover:bg-blue-50 transition-colors border-2"
                            style={{ borderColor: '#E5E7EB' }}
                        >
                            <div className="w-10 h-10 rounded-xl flex items-center justify-center shadow-md"
                                 style={{ background: 'linear-gradient(135deg, #2563EB 0%, #3B82F6 100%)' }}>
                                <span className="text-white text-sm font-bold">
                                    {user?.fullName ? user.fullName.charAt(0).toUpperCase() :
                                        user?.username ? user.username.charAt(0).toUpperCase() :
                                        user?.name ? user.name.charAt(0).toUpperCase() :
                                        user?.email ? user.email.charAt(0).toUpperCase() : 'U'}
                                </span>
                            </div>
                            <div className="hidden sm:block text-left">
                                <p className="text-sm font-bold text-gray-900">
                                    {user?.fullName || user?.username || user?.name || user?.email || 'User'}
                                </p>
                                <p className="text-xs text-gray-600">
                                    {user?.roles?.includes('SUPER_ADMIN') ? 'Quản trị viên' :
                                        user?.roles?.includes('ADMIN') ? 'Quản lý' :
                                        user?.role === 'admin' ? 'Quản trị viên' :
                                            user?.role === 'manager' ? 'Cán bộ quản lý' :
                                                user?.role === 'expert' ? 'Chuyên gia đánh giá' :
                                                    user?.role === 'advisor' ? 'Tư vấn/Giám sát' : 'Người dùng'}
                                </p>
                            </div>
                            <ChevronDown className="h-4 w-4 text-gray-500" />
                        </button>

                        {userDropdownOpen && (
                            <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-2xl py-2 z-50 border-2"
                                 style={{ borderColor: '#E5E7EB' }}>
                                <a href="/users/profile" className="flex items-center px-4 py-3 text-sm hover:bg-blue-50 transition-colors rounded-lg mx-2 text-gray-900 font-semibold">
                                    <User className="h-4 w-4 mr-3 text-gray-600" />
                                    Thông tin tài khoản
                                </a>
                                <a href="/settings" className="flex items-center px-4 py-3 text-sm hover:bg-blue-50 transition-colors rounded-lg mx-2 text-gray-900 font-semibold">
                                    <Settings className="h-4 w-4 mr-3 text-gray-600" />
                                    Cài đặt
                                </a>
                                <hr className="my-2" style={{ borderColor: '#E5E7EB' }} />
                                <button
                                    onClick={handleLogout}
                                    className="flex items-center w-full px-4 py-3 text-sm hover:bg-red-50 transition-colors rounded-lg mx-2 text-red-600 font-bold"
                                >
                                    <LogOut className="h-4 w-4 mr-3" />
                                    Đăng xuất
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </header>
    )
}