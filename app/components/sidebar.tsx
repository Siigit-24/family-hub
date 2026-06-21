'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { Home, LogOut, Heart, Gift, PiggyBank, Receipt } from 'lucide-react'
import { ThemeToggle } from './theme-toggle'

export default function Sidebar() {
  const pathname = usePathname()
  const router = useRouter()

  const handleLogout = () => {
    localStorage.removeItem('auth')
    router.push('/login')
  }

  const menu = [
    { name: 'Home', path: '/home', icon: Home },
    { name: 'Kondangan', path: '/kondangan', icon: Gift },
    { name: 'Tabungan', path: '/tabungan', icon: PiggyBank },
    { name: 'Pengeluaran Bulanan', path: '/pengeluaran-bulanan', icon: Receipt },
  ]

  return (
    <aside className="w-64 h-screen bg-gradient-to-b from-gray-950 via-gray-900 to-gray-950 text-white flex flex-col shadow-2xl border-r border-white/5">

      {/* LOGO */}
      <div className="p-6 border-b border-white/5 flex items-center gap-3">
        <Heart className="w-6 h-6 text-rose-500 fill-rose-500/20" />
        <h1 className="text-xl font-bold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-amber-300 to-rose-400">
          Family Hub
        </h1>
      </div>

      {/* MENU */}
      <nav className="flex-1 p-4 space-y-2">
        {menu.map((item, i) => {
          const Icon = item.icon
          const isActive = pathname === item.path

          return (
            <Link
              key={i}
              href={item.path}
              className={`flex items-center gap-3 px-4 py-3.5 rounded-2xl transition-all duration-300
                ${
                  isActive
                    ? 'bg-gradient-to-r from-rose-500 to-amber-500 text-white shadow-lg shadow-rose-500/20 font-semibold scale-[1.02]'
                    : 'text-gray-400 hover:bg-white/5 hover:text-white font-medium'
                }
              `}
            >
              <Icon size={20} className={isActive ? 'text-white' : 'text-gray-400 group-hover:text-white'} />
              <span>{item.name}</span>
            </Link>
          )
        })}
      </nav>

      {/* FOOTER ACTIONS */}
      <div className="p-4 border-t border-white/5 space-y-2">
        <div className="flex items-center justify-between px-2 py-1">
          <span className="text-xs text-gray-500 font-medium">Tema</span>
          <ThemeToggle />
        </div>
        
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-4 py-3.5 rounded-2xl text-rose-400 hover:bg-rose-500/10 hover:text-rose-300 transition-all duration-300 font-medium"
        >
          <LogOut size={20} />
          <span>Keluar</span>
        </button>
      </div>

      <div className="p-4 border-t border-white/5 text-[9px] text-gray-600 uppercase tracking-widest text-center font-semibold">
        © {new Date().getFullYear()} Family Hub
      </div>
    </aside>
  )
}