'use client'

import React from 'react'
import { Heart, Sparkles, Quote, Star } from 'lucide-react'

export default function HomePage() {
  return (
    <div className="min-h-[calc(100vh-2rem)] flex items-center justify-center relative overflow-hidden p-6 md:p-10 font-sans">
      
      {/* Decorative Blur Spheres for ambient depth */}
      <div className="absolute top-1/4 left-1/4 w-80 h-80 bg-amber-400/20 dark:bg-amber-400/10 rounded-full blur-3xl pointer-events-none animate-pulse"></div>
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-rose-400/20 dark:bg-rose-400/10 rounded-full blur-3xl pointer-events-none animate-pulse" style={{ animationDelay: '2s' }}></div>

      {/* Main Container */}
      <div className="relative w-full max-w-2xl text-center z-10 space-y-8 animate-in fade-in slide-in-from-bottom-6 duration-1000">
        
        {/* Animated Heart Badge */}
        <div className="inline-flex items-center justify-center p-4 rounded-3xl bg-white/60 dark:bg-gray-900/60 backdrop-blur-xl border border-white/40 dark:border-white/10 shadow-xl shadow-rose-500/5 hover:scale-105 transition-transform duration-300">
          <Heart className="w-16 h-16 text-rose-500 fill-rose-500/30 animate-pulse" style={{ animationDuration: '2s' }} />
        </div>

        {/* Text Card */}
        <div className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-2xl p-8 md:p-12 rounded-[2.5rem] shadow-[0_20px_50px_rgba(0,0,0,0.05)] dark:shadow-[0_20px_50px_rgba(0,0,0,0.3)] border border-white/50 dark:border-white/5 space-y-8 relative overflow-hidden">
          
          {/* Top subtle gradient line */}
          <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-amber-400 via-rose-500 to-orange-400"></div>

          {/* Heading */}
          <div className="space-y-3">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-amber-600 dark:text-amber-400 bg-amber-500/10 px-3.5 py-1.5 rounded-full border border-amber-500/20">
              <Sparkles className="w-3.5 h-3.5" /> Rumah Cinta Kasih
            </span>
            <h1 className="text-3xl md:text-5xl font-extrabold text-gray-800 dark:text-white tracking-tight leading-tight">
              Selamat Datang
            </h1>
          </div>

          {/* Family Names */}
          <div className="space-y-4 py-4 border-y border-gray-100/80 dark:border-white/5 relative">
            <div className="space-y-1">
              <p className="text-xs text-gray-400 dark:text-gray-500 uppercase tracking-widest font-semibold">Keluarga Tercinta</p>
              <h2 className="text-2xl md:text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-gray-800 to-gray-600 dark:from-white dark:to-gray-300 tracking-tight">
                Bapak Sigit Agung Setiono
              </h2>
            </div>
            
            <div className="flex items-center justify-center gap-4">
              <div className="h-px bg-gradient-to-r from-transparent to-rose-300 dark:to-rose-500/30 flex-1"></div>
              <span className="font-serif italic text-rose-500 text-2xl font-bold">&amp;</span>
              <div className="h-px bg-gradient-to-l from-transparent to-rose-300 dark:to-rose-500/30 flex-1"></div>
            </div>

            <div className="space-y-1">
              <h2 className="text-2xl md:text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-gray-800 to-gray-600 dark:from-white dark:to-gray-300 tracking-tight">
                Ibu Icha Amareta
              </h2>
            </div>
          </div>

          {/* Warm Message / Wishing */}
          <div className="space-y-4 relative">
            <Quote className="w-8 h-8 text-rose-500/10 absolute -top-4 left-0 -translate-x-4" />
            <p className="text-lg md:text-xl font-medium text-rose-600/90 dark:text-rose-400 italic leading-relaxed">
              "Semoga selalu bahagia, tenteram, rukun, dan diberkahi dengan kehangatan abadi."
            </p>
          </div>

        </div>

        {/* Footer info decoration */}
        <div className="flex items-center justify-center gap-1.5 text-xs font-semibold text-gray-400 dark:text-gray-500 tracking-wide">
          <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
          <span>Hub Keluarga Besar</span>
          <span className="text-gray-300 dark:text-gray-700">•</span>
          <span>© {new Date().getFullYear()}</span>
        </div>

      </div>
    </div>
  )
}
