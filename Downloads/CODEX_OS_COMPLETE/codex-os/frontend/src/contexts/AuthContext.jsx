import React, { createContext, useContext, useState, useEffect, useCallback } from 'react'
import api from '../utils/api'

const AuthContext = createContext(null)

export const useAuth = () => {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be inside AuthProvider')
  return ctx
}

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [token, setToken] = useState(localStorage.getItem('codex_token'))

  // Restore user from localStorage on mount
  useEffect(() => {
    const savedUser = localStorage.getItem('codex_user')
    const savedToken = localStorage.getItem('codex_token')
    if (savedUser && savedToken) {
      setUser(JSON.parse(savedUser))
      setToken(savedToken)
      // Refresh from server
      refreshUser()
    }
    setLoading(false)
  }, [])

  const refreshUser = useCallback(async () => {
    try {
      const { data } = await api.get('/auth/me')
      if (data.success) {
        setUser(data.user)
        localStorage.setItem('codex_user', JSON.stringify(data.user))
      }
    } catch (err) {
      // Token invalid - clear
      if (err.response?.status === 401) logout()
    }
  }, [])

  const login = async (email, password, privateKey) => {
    const { data } = await api.post('/auth/login', { email, password, privateKey })
    if (data.success) {
      localStorage.setItem('codex_token', data.token)
      localStorage.setItem('codex_user', JSON.stringify(data.user))
      setToken(data.token)
      setUser(data.user)
    }
    return data
  }

  const register = async (name, email, password, role) => {
    const { data } = await api.post('/auth/register', { name, email, password, role })
    if (data.success) {
      localStorage.setItem('codex_token', data.token)
      localStorage.setItem('codex_user', JSON.stringify(data.user))
      setToken(data.token)
      setUser(data.user)
    }
    return data // Contains privateKey on first register
  }

  const logout = () => {
    localStorage.removeItem('codex_token')
    localStorage.removeItem('codex_user')
    setToken(null)
    setUser(null)
  }

  const isCEO = user?.role === 'CEO'
  const isLocked = user?.lockStatus?.isLocked || false

  return (
    <AuthContext.Provider value={{
      user, token, loading, isCEO, isLocked,
      login, register, logout, refreshUser
    }}>
      {children}
    </AuthContext.Provider>
  )
}
