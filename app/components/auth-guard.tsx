'use client'

import { useEffect, useState, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { Lock } from 'lucide-react'

// Timeout duration in milliseconds (30 minutes)
const TIMEOUT_DURATION = 30 * 60 * 1000
const ACTIVITY_THROTTLE = 5000 // 5 seconds

export function AuthGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const [isAuthorized, setIsAuthorized] = useState(false)
  const [showModal, setShowModal] = useState(false)
  const lastUpdateRef = useRef<number>(0)

  useEffect(() => {
    // 1. Initial auth check
    const auth = localStorage.getItem('auth')
    if (auth !== 'true') {
      router.push('/login')
      return
    }

    // Set initial lastActivity if not present
    if (!localStorage.getItem('lastActivity')) {
      localStorage.setItem('lastActivity', Date.now().toString())
    }

    setIsAuthorized(true)

    // 2. Setup Activity Event Listeners
    const updateActivity = () => {
      const now = Date.now()
      if (now - lastUpdateRef.current > ACTIVITY_THROTTLE) {
        localStorage.setItem('lastActivity', now.toString())
        lastUpdateRef.current = now
      }
    }

    const events = ['mousemove', 'mousedown', 'keydown', 'scroll', 'touchstart', 'click']
    events.forEach((event) => {
      window.addEventListener(event, updateActivity, { passive: true })
    })

    // 3. Setup Interval to check for inactivity
    const interval = setInterval(() => {
      const currentAuth = localStorage.getItem('auth')
      if (currentAuth !== 'true') {
        // Logged out from another tab/action
        setIsAuthorized(false)
        router.push('/login')
        return
      }

      const lastActivityStr = localStorage.getItem('lastActivity')
      if (lastActivityStr) {
        const lastActivity = parseInt(lastActivityStr, 10)
        const elapsed = Date.now() - lastActivity

        if (elapsed >= TIMEOUT_DURATION) {
          // Inactivity timeout reached!
          localStorage.removeItem('auth')
          localStorage.removeItem('lastActivity')
          setIsAuthorized(false)
          setShowModal(true)
        }
      }
    }, 1000) // Check every second for accuracy

    return () => {
      events.forEach((event) => {
        window.removeEventListener(event, updateActivity)
      })
      clearInterval(interval)
    }
  }, [router])

  const handleRedirectToLogin = () => {
    setShowModal(false)
    router.push('/login')
  }

  // Render nothing or a nice spinner while checking authorization
  if (!isAuthorized && !showModal) {
    return (
      <div className="min-h-screen bg-gray-100 dark:bg-background flex items-center justify-center">
        <div className="animate-spin rounded-full h-10 w-10 border-4 border-rose-500 border-t-transparent"></div>
      </div>
    )
  }

  return (
    <>
      {isAuthorized && children}

      {/* Timeout Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop */}
          <div className="absolute inset-0 bg-gray-900/60 backdrop-blur-md transition-opacity duration-300"></div>

          {/* Modal Container */}
          <div className="relative w-full max-w-sm bg-white dark:bg-gray-900 border border-gray-100 dark:border-white/10 rounded-3xl p-8 shadow-[0_20px_50px_rgba(0,0,0,0.3)] animate-in fade-in zoom-in-95 duration-300 text-center space-y-6 overflow-hidden">
            {/* Top accent line */}
            <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-rose-500 via-pink-500 to-amber-500 rounded-t-3xl"></div>

            {/* Icon Container */}
            <div className="mx-auto w-16 h-16 bg-rose-50 dark:bg-rose-500/10 text-rose-500 rounded-full flex items-center justify-center animate-bounce" style={{ animationDuration: '3s' }}>
              <Lock className="w-8 h-8" />
            </div>

            {/* Content */}
            <div className="space-y-2">
              <h3 className="text-xl font-extrabold text-gray-800 dark:text-white">
                Sesi Telah Berakhir
              </h3>
              <p className="text-gray-500 dark:text-gray-400 text-sm leading-relaxed">
                Sesi Anda telah berakhir karena tidak ada aktivitas selama 30 menit demi keamanan akun Anda.
              </p>
            </div>

            {/* Action Button */}
            <button
              onClick={handleRedirectToLogin}
              className="w-full py-3.5 px-6 rounded-2xl bg-gradient-to-r from-rose-500 to-amber-500 hover:from-rose-600 hover:to-amber-600 text-white font-bold text-sm shadow-lg shadow-rose-500/25 active:scale-[0.98] transition-all duration-200 cursor-pointer"
            >
              Masuk Kembali
            </button>
          </div>
        </div>
      )}
    </>
  )
}
