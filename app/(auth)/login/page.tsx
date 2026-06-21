'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Heart, Lock, User, Sparkles } from 'lucide-react'

export default function LoginPage() {
  const router = useRouter()

  useEffect(() => {
    if (localStorage.getItem('auth') === 'true') {
      router.push('/home')
    }
  }, [router])

  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  const handleLogin = () => {
    setIsLoading(true)
    // Simulate brief loading for visual experience
    setTimeout(() => {
      if (username === 'admin' && password === 'admin') {
        localStorage.setItem('auth', 'true')
        window.location.href = '/home'
      } else {
        setIsLoading(false)
        alert('Username atau password salah')
      }
    }, 800)
  }

  return (
    <div
      className="min-h-screen flex items-center justify-center relative overflow-hidden font-sans"
      style={{
        backgroundImage:
          "url('https://images.unsplash.com/photo-1511895426328-dc8714191300?q=80&w=1600&auto=format&fit=crop')",
        backgroundSize: 'cover',
        backgroundPosition: 'center'
      }}
    >
      {/* Warm Ambient Overlay */}
      <div className="absolute inset-0 bg-gradient-to-tr from-amber-950/70 via-rose-950/50 to-orange-950/40 backdrop-blur-[1px]"></div>

      {/* Decorative Blur Spheres for extra aesthetic depth */}
      <div className="absolute top-1/4 left-1/4 w-72 h-72 bg-amber-400/20 rounded-full blur-3xl pointer-events-none animate-pulse"></div>
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-rose-400/20 rounded-full blur-3xl pointer-events-none animate-pulse" style={{ animationDelay: '2s' }}></div>

      {/* Main Glassmorphic Card Container */}
      <div className="relative w-full max-w-md mx-4 z-10">
        
        {/* Logo and Header Area */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center p-3.5 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 shadow-lg mb-4 animate-bounce" style={{ animationDuration: '3s' }}>
            <Heart className="w-8 h-8 text-rose-400 fill-rose-400/30" />
          </div>
          <h1 className="text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-amber-200 via-rose-200 to-orange-200 drop-shadow-sm tracking-tight">
            Family Hub
          </h1>
          <p className="text-white/80 mt-2 text-sm font-medium tracking-wide">
            Ruang Hangat Kebersamaan Keluarga
          </p>
        </div>

        {/* Form Card */}
        <div className="bg-white/90 backdrop-blur-xl p-8 rounded-3xl shadow-[0_20px_50px_rgba(0,0,0,0.3)] border border-white/40 relative overflow-hidden">
          
          {/* Subtle Top Decorative Accent Line */}
          <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-amber-400 via-rose-500 to-orange-400"></div>

          <div className="text-center mb-8">
            <h2 className="text-2xl font-bold text-gray-800 tracking-tight flex items-center justify-center gap-2">
              Selamat Datang <Sparkles className="w-5 h-5 text-amber-500" />
            </h2>
            <p className="text-gray-500 text-xs mt-1">
              Silakan masuk untuk mengakses portal keluarga
            </p>
          </div>

          <div className="space-y-5">
            {/* Username Field */}
            <div className="space-y-1">
              <label className="text-xs font-semibold text-gray-600 block pl-1">Username</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
                  <User className="w-5 h-5" />
                </div>
                <input
                  type="text"
                  value={username}
                  className="w-full pl-11 pr-4 py-3.5 bg-gray-50/50 border border-gray-200 rounded-2xl text-gray-800 placeholder:text-gray-400 focus:bg-white focus:outline-none focus:border-rose-400 focus:ring-4 focus:ring-rose-100 transition-all duration-200 font-medium text-sm"
                  placeholder="Masukkan username"
                  onChange={(e) => setUsername(e.target.value)}
                />
              </div>
            </div>

            {/* Password Field */}
            <div className="space-y-1">
              <label className="text-xs font-semibold text-gray-600 block pl-1">Password</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
                  <Lock className="w-5 h-5" />
                </div>
                <input
                  type="password"
                  value={password}
                  className="w-full pl-11 pr-4 py-3.5 bg-gray-50/50 border border-gray-200 rounded-2xl text-gray-800 placeholder:text-gray-400 focus:bg-white focus:outline-none focus:border-rose-400 focus:ring-4 focus:ring-rose-100 transition-all duration-200 font-medium text-sm"
                  placeholder="Masukkan password"
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
            </div>

            {/* Login Button */}
            <button
              onClick={handleLogin}
              disabled={isLoading}
              className="w-full mt-2 relative group overflow-hidden bg-gradient-to-r from-rose-500 via-pink-500 to-amber-500 hover:from-rose-600 hover:via-pink-600 hover:to-amber-600 text-white font-semibold py-4 rounded-2xl shadow-lg shadow-rose-500/25 hover:shadow-xl hover:shadow-rose-500/35 transition-all duration-300 hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none flex items-center justify-center"
            >
              {isLoading ? (
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              ) : (
                'Masuk ke Rumah'
              )}
            </button>
          </div>

          {/* Footer Text */}
          <div className="mt-8 text-center">
            <p className="text-xs text-gray-400">
              Dikembangkan dengan penuh kehangatan &copy; {new Date().getFullYear()}
            </p>
          </div>

        </div>

      </div>
    </div>
  )
}