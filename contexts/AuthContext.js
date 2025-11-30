import React, { createContext, useContext, useState, useEffect } from 'react'
import { useRouter } from 'next/router'
import axios from 'axios'
import toast from 'react-hot-toast'
import api from "../services/api";
import { getSession, signOut } from 'next-auth/react'

export const AuthContext = createContext()

if (typeof window !== 'undefined') {
    axios.defaults.baseURL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'
}
axios.defaults.headers.common['Content-Type'] = 'application/json'

export const useAuth = () => {
    const context = useContext(AuthContext)
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider')
    }
    return context
}

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null)
    const [isLoading, setIsLoading] = useState(true)
    const [token, setToken] = useState(null)
    const router = useRouter()

    useEffect(() => {
        if (typeof window !== 'undefined') {
            const savedToken = localStorage.getItem('token') || sessionStorage.getItem('token')
            if (savedToken) {
                setToken(savedToken)
                axios.defaults.headers.common['Authorization'] = `Bearer ${savedToken}`
            }
        }
    }, [])

    useEffect(() => {
        if (token) {
            axios.defaults.headers.common['Authorization'] = `Bearer ${token}`
        } else {
            delete axios.defaults.headers.common['Authorization']
        }
    }, [token])

    useEffect(() => {
        checkAuth()
    }, [])

    const checkAuth = async () => {
        if (typeof window === 'undefined') {
            setIsLoading(false)
            return
        }

        try {
            const session = await getSession()
            if (session?.user) {
                const tokenFromSession = session.accessToken || ''
                const userData = {
                    email: session.user.email || '',
                    name: session.user.name || (session.user.email ? session.user.email.split('@')[0] : ''),
                    role: 'user',
                    permissions: [],
                }
                localStorage.setItem('token', tokenFromSession)
                localStorage.setItem('user', JSON.stringify(userData))
                localStorage.setItem('userRole', userData.role)
                setToken(tokenFromSession)
                axios.defaults.headers.common['Authorization'] = tokenFromSession ? `Bearer ${tokenFromSession}` : undefined
                setUser(userData)
                setIsLoading(false)
                return
            }
        } catch (e) {}

        const savedToken = localStorage.getItem('token') || sessionStorage.getItem('token')
        if (!savedToken) {
            setIsLoading(false)
            return
        }

        try {
            setToken(savedToken)
            axios.defaults.headers.common['Authorization'] = `Bearer ${savedToken}`

            // Get user data from storage (already saved during login with getToken)
            const storage = localStorage.getItem('token') ? localStorage : sessionStorage
            const savedUser = storage.getItem('user')
            
            if (savedUser) {
                const userData = JSON.parse(savedUser)
                setUser(userData)
            } else {
                // No user data in storage, clear everything
                localStorage.removeItem('token')
                localStorage.removeItem('user')
                localStorage.removeItem('userRole')
                localStorage.removeItem('DATA_AUTH')
                sessionStorage.removeItem('token')
                sessionStorage.removeItem('user')
                sessionStorage.removeItem('userRole')
                sessionStorage.removeItem('DATA_AUTH')
                setToken(null)
                delete axios.defaults.headers.common['Authorization']
            }
        } catch (error) {
            console.error('Auth check failed:', error)
            if (typeof window !== 'undefined') {
                localStorage.removeItem('token')
                localStorage.removeItem('user')
                localStorage.removeItem('userRole')
                localStorage.removeItem('DATA_AUTH')
                sessionStorage.removeItem('token')
                sessionStorage.removeItem('user')
                sessionStorage.removeItem('userRole')
                sessionStorage.removeItem('DATA_AUTH')
            }
            setToken(null)
            delete axios.defaults.headers.common['Authorization']
        } finally {
            setIsLoading(false)
        }
    }

    const login = async (username, password, rememberMe = false) => {
        try {
            setIsLoading(true)

            console.log('Attempting login:', {
                url: `${axios.defaults.baseURL}/auth/login`,
                username,
                timestamp: new Date().toISOString()
            })

            // Step 1: Call login API to authenticate user
            const loginResponse = await axios.post('/auth/login', {
                userName: username,
                password: password
            })

            console.log('Login response:', loginResponse.data)

            // Check if login failed (status 400 or success = false)
            if (loginResponse.data.status === 400 || loginResponse.data.success === false) {
                const errorMsg = loginResponse.data.message || 'Đăng nhập thất bại'
                toast.error(errorMsg)
                return { success: false, message: errorMsg }
            }

            if (loginResponse.data.success || loginResponse.data.status === 200) {
                const loginData = loginResponse.data.data
                
                // Step 2: Get token using API key
                let tokenData
                if (loginData.user?.api_key) {
                    try {
                        const tokenResponse = await axios.post('/auth/getToken', {
                            apiKey: loginData.user.api_key
                        })
                        
                        if (tokenResponse.data.success || tokenResponse.data.status === 200) {
                            tokenData = tokenResponse.data.data
                        }
                    } catch (tokenError) {
                        console.error('Token fetch error:', tokenError)
                        // Continue with login token if getToken fails
                        tokenData = loginData
                    }
                }
                
                // Use tokenData if available, otherwise use loginData
                const authData = tokenData || loginData
                const newToken = authData.accessToken || authData.token || loginData.token
                const userData = {
                    ...authData.user,
                    // Ensure we have proper display name
                    fullName: authData.user?.full_name || authData.user?.user_name || authData.user?.name,
                    username: authData.user?.user_name || authData.user?.username,
                    email: authData.user?.email,
                    role: authData.user?.role,
                    roles: authData.user?.roles || [],
                    permissions: authData.user?.permissions || [],
                    isActive: authData.user?.is_active,
                    isCompanyUser: authData.user?.is_company_user,
                    branchCode: authData.user?.branch_code,
                    groupCode: authData.user?.group_code
                }

                if (!newToken) {
                    throw new Error('No token received from server')
                }

                // Step 3: Store authentication data
                if (typeof window !== 'undefined') {
                    const authDataString = JSON.stringify(authData)
                    // Use encodeURIComponent + btoa to handle Unicode characters
                    const encodedAuthData = btoa(encodeURIComponent(authDataString).replace(/%([0-9A-F]{2})/g, (match, p1) => {
                        return String.fromCharCode(parseInt(p1, 16))
                    }))
                    
                    if (rememberMe) {
                        localStorage.setItem('token', newToken)
                        localStorage.setItem('user', JSON.stringify(userData))
                        localStorage.setItem('userRole', userData.role || 'user')
                        localStorage.setItem('DATA_AUTH', encodedAuthData)
                        localStorage.setItem('rememberLogin', 'true')
                    } else {
                        sessionStorage.setItem('token', newToken)
                        sessionStorage.setItem('user', JSON.stringify(userData))
                        sessionStorage.setItem('userRole', userData.role || 'user')
                        sessionStorage.setItem('DATA_AUTH', encodedAuthData)
                        localStorage.removeItem('rememberLogin')
                    }
                }
                
                setToken(newToken)
                axios.defaults.headers.common['Authorization'] = `Bearer ${newToken}`
                setUser(userData)

                toast.success('Đăng nhập thành công!')
                return { success: true, user: userData, token: newToken }
            } else {
                const errorMsg = loginResponse.data.message || 'Đăng nhập thất bại'
                toast.error(errorMsg)
                return { success: false, message: errorMsg }
            }
        } catch (error) {
            console.error('Login error:', error)

            let errorMessage = 'Lỗi kết nối mạng'

            if (error.response) {
                errorMessage = error.response.data.message || error.response.data.status?.message || `Lỗi ${error.response.status}`
                console.error('Response error:', {
                    status: error.response.status,
                    data: error.response.data
                })
            } else if (error.request) {
                errorMessage = 'Không thể kết nối đến máy chủ. Kiểm tra backend có đang chạy không?'
                console.error('Network error:', error.message)
            } else {
                errorMessage = error.message
                console.error('General error:', error.message)
            }

            toast.error(errorMessage)
            return { success: false, message: errorMessage }
        } finally {
            setIsLoading(false)
        }
    }

    const logout = async () => {
        try {
            try { await signOut({ redirect: false }) } catch (e) {}
            await axios.post('/auth/logout')
        } catch (error) {
            console.error('Logout API error:', error)
        } finally {
            if (typeof window !== 'undefined') {
                localStorage.removeItem('token')
                localStorage.removeItem('user')
                localStorage.removeItem('userRole')
                localStorage.removeItem('DATA_AUTH')
                localStorage.removeItem('rememberLogin')
                sessionStorage.removeItem('token')
                sessionStorage.removeItem('user')
                sessionStorage.removeItem('userRole')
                sessionStorage.removeItem('DATA_AUTH')
            }
            setToken(null)
            setUser(null)
            delete axios.defaults.headers.common['Authorization']
            toast.success('Đã đăng xuất')
            router.push('/login')
        }
    }

    const value = {
        user,
        token,
        isLoading,
        login,
        logout,
        checkAuth
    }

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    )
}