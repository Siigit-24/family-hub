'use client'

import React, { useState, useEffect } from 'react'
import { Gift, Plus, Trash2, Calendar, User, Sparkles, ChevronDown, FileSpreadsheet } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import * as XLSX from 'xlsx'

interface Guest {
  id: number
  name: string
  invited_by: string
  category: string
  created_at: string
}

const getCategoryStyle = (cat: string) => {
  switch (cat) {
    case 'SD':
      return 'bg-amber-50 text-amber-600 border-amber-200/50 dark:bg-amber-950/20 dark:text-amber-400 dark:border-amber-900/30'
    case 'SMP':
      return 'bg-cyan-50 text-cyan-600 border-cyan-200/50 dark:bg-cyan-950/20 dark:text-cyan-400 dark:border-cyan-900/30'
    case 'SMA':
      return 'bg-indigo-50 text-indigo-600 border-indigo-200/50 dark:bg-indigo-950/20 dark:text-indigo-400 dark:border-indigo-900/30'
    case 'KULIAH':
      return 'bg-purple-50 text-purple-600 border-purple-200/50 dark:bg-purple-950/20 dark:text-purple-400 dark:border-purple-900/30'
    case 'KERJA':
    default:
      return 'bg-emerald-50 text-emerald-600 border-emerald-200/50 dark:bg-emerald-950/20 dark:text-emerald-400 dark:border-emerald-900/30'
  }
}

export default function KondanganPage() {
  const [guests, setGuests] = useState<Guest[]>([])
  const [name, setName] = useState('')
  const [invitedBy, setInvitedBy] = useState('Sigit')
  const [category, setCategory] = useState('KERJA')
  const [loading, setLoading] = useState(true)
  const [deleteConfirm, setDeleteConfirm] = useState<{
    isOpen: boolean
    id: number | null
    guestName: string
  }>({
    isOpen: false,
    id: null,
    guestName: ''
  })

  // Fetch guest list from Supabase on mount
  useEffect(() => {
    fetchGuests()
  }, [])

  const fetchGuests = async () => {
    setLoading(true)
    const { data, error } = await supabase
      .from('kondangan')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Error fetching guests:', error)
    } else if (data) {
      setGuests(data)
    }
    setLoading(false)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim()) return

    const { data, error } = await supabase
      .from('kondangan')
      .insert([{ name: name.trim(), invited_by: invitedBy, category: category }])
      .select()

    if (error) {
      alert('Gagal menyimpan ke Supabase: ' + error.message)
    } else if (data && data[0]) {
      setGuests([data[0], ...guests])
      setName('')
    }
  }

  const triggerDelete = (id: number, guestName: string) => {
    setDeleteConfirm({
      isOpen: true,
      id,
      guestName
    })
  }

  const confirmDelete = async () => {
    if (deleteConfirm.id === null) return
    
    const id = deleteConfirm.id
    setDeleteConfirm({ isOpen: false, id: null, guestName: '' })

    const { error } = await supabase
      .from('kondangan')
      .delete()
      .eq('id', id)

    if (error) {
      alert('Gagal menghapus dari Supabase: ' + error.message)
    } else {
      setGuests(guests.filter(g => g.id !== id))
    }
  }

  const exportToExcel = () => {
    if (guests.length === 0) return alert('Tidak ada data untuk di-export')

    // Prepare data for Excel
    const data = guests.map((g, idx) => ({
      'No': idx + 1,
      'Nama Tamu': g.name,
      'Kategori': g.category || 'KERJA',
      'Undangan Dari': g.invited_by === 'Icha' ? 'Ibu Icha' : 'Bapak Sigit',
      'Tanggal Masuk': new Date(g.created_at).toLocaleDateString('id-ID', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      })
    }))

    const ws = XLSX.utils.json_to_sheet(data)
    const wb = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(wb, ws, "Daftar Kondangan")

    // Download file
    const filename = `Daftar_Kondangan_${new Date().toISOString().split('T')[0]}.xlsx`
    XLSX.writeFile(wb, filename)
  }

  const sigitGuests = guests.filter(g => g.invited_by === 'Sigit')
  const ichaGuests = guests.filter(g => g.invited_by === 'Icha')

  return (
    <div className="p-6 md:p-10 max-w-5xl mx-auto space-y-8 animate-in fade-in duration-700">

      {/* Header */}
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-gradient-to-br from-rose-500 to-amber-500 text-white rounded-2xl shadow-lg shadow-rose-500/10">
            <Gift className="w-8 h-8" />
          </div>
          <div>
            <h1 className="text-3xl font-extrabold text-gray-800 dark:text-white tracking-tight">Daftar Kondangan</h1>
            <p className="text-gray-500 text-sm dark:text-gray-400 mt-1">Catat dan kelola tamu kondangan keluarga Anda di database Supabase.</p>
          </div>
        </div>
        <button
          onClick={exportToExcel}
          className="flex items-center gap-2 bg-gradient-to-r from-rose-500 to-amber-500 hover:from-rose-600 hover:to-amber-600 text-white px-6 py-3.5 rounded-2xl font-bold transition shadow-lg shadow-rose-500/20 active:scale-95 cursor-pointer text-sm"
        >
          <FileSpreadsheet className="w-5 h-5" /> Export Excel
        </button>
      </header>

      {/* Form Input Card (Top) */}
      <div className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-white/5 rounded-3xl p-6 shadow-xl shadow-gray-200/20 dark:shadow-none relative overflow-hidden">
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-rose-500 to-amber-500"></div>

        <h2 className="text-lg font-bold text-gray-800 dark:text-white flex items-center gap-2 mb-4">
          <Sparkles className="w-5 h-5 text-amber-500" /> Tambah Daftar
        </h2>

        <form onSubmit={handleSubmit} className="flex flex-col md:flex-row items-end gap-4">
          {/* Nama Tamu */}
          <div className="space-y-1 flex-1 w-full">
            <label className="text-xs font-semibold text-gray-500 dark:text-gray-400 block pl-1">Nama Tamu</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
                <User className="w-5 h-5" />
              </div>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Masukkan nama tamu..."
                className="w-full pl-11 pr-4 py-3.5 bg-gray-50/50 dark:bg-gray-800/50 border border-gray-200 dark:border-white/10 rounded-2xl text-gray-800 dark:text-white placeholder:text-gray-400 focus:bg-white dark:focus:bg-gray-900 focus:outline-none focus:border-rose-500 focus:ring-4 focus:ring-rose-100 dark:focus:ring-rose-950/20 transition-all duration-200 text-sm font-medium"
              />
            </div>
          </div>

          {/* Kategori Tamu (SD / SMP / SMA / KULIAH / KERJA) */}
          <div className="space-y-1 w-full md:w-40">
            <label className="text-xs font-semibold text-gray-500 dark:text-gray-400 block pl-1">Kategori</label>
            <div className="relative">
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full pl-4 pr-10 py-3.5 bg-gray-50/50 dark:bg-gray-800/50 border border-gray-200 dark:border-white/10 rounded-2xl text-gray-800 dark:text-white focus:bg-white dark:focus:bg-gray-900 focus:outline-none focus:border-rose-500 focus:ring-4 focus:ring-rose-100 dark:focus:ring-rose-950/20 transition-all duration-200 text-sm font-semibold cursor-pointer appearance-none"
              >
                <option value="SD">SD</option>
                <option value="SMP">SMP</option>
                <option value="SMA">SMA</option>
                <option value="KULIAH">KULIAH</option>
                <option value="KERJA">KERJA</option>
              </select>
              <div className="absolute inset-y-0 right-0 flex items-center pr-4 pointer-events-none text-gray-400">
                <ChevronDown className="w-4 h-4" />
              </div>
            </div>
          </div>

          {/* Select Pilihan Tamu (Sigit / Icha) */}
          <div className="space-y-1 w-full md:w-44">
            <label className="text-xs font-semibold text-gray-500 dark:text-gray-400 block pl-1">Undangan Dari</label>
            <div className="relative">
              <select
                value={invitedBy}
                onChange={(e) => setInvitedBy(e.target.value)}
                className="w-full pl-4 pr-10 py-3.5 bg-gray-50/50 dark:bg-gray-800/50 border border-gray-200 dark:border-white/10 rounded-2xl text-gray-800 dark:text-white focus:bg-white dark:focus:bg-gray-900 focus:outline-none focus:border-rose-500 focus:ring-4 focus:ring-rose-100 dark:focus:ring-rose-950/20 transition-all duration-200 text-sm font-semibold cursor-pointer appearance-none"
              >
                <option value="Sigit">Bapak Sigit</option>
                <option value="Icha">Ibu Icha</option>
              </select>
              {/* Custom select arrow */}
              <div className="absolute inset-y-0 right-0 flex items-center pr-4 pointer-events-none text-gray-400">
                <ChevronDown className="w-4 h-4" />
              </div>
            </div>
          </div>

          <button
            type="submit"
            className="w-full md:w-auto bg-gradient-to-r from-rose-500 to-amber-500 hover:from-rose-600 hover:to-amber-600 text-white font-semibold py-3.5 px-6 rounded-2xl shadow-lg shadow-rose-500/25 hover:shadow-xl hover:shadow-rose-500/35 transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer active:scale-98 h-[50px] shrink-0"
          >
            <Plus className="w-5 h-5" /> Tambah Tamu
          </button>
        </form>
      </div>

      {/* Tables Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">

        {/* Table Sigit */}
        <div className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-white/5 rounded-3xl p-6 shadow-xl shadow-gray-200/20 dark:shadow-none relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-blue-400 to-indigo-500"></div>

          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-bold text-gray-800 dark:text-white flex items-center gap-2">
              <User className="w-5 h-5 text-blue-500" /> Tamu Bapak Sigit
            </h2>
            <span className="text-xs font-bold bg-blue-50 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400 px-3 py-1 rounded-full border border-blue-500/10">
              {sigitGuests.length} Orang
            </span>
          </div>

          {loading ? (
            <div className="py-12 flex justify-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
            </div>
          ) : sigitGuests.length === 0 ? (
            <div className="py-12 text-center text-gray-400 dark:text-gray-500">
              <p className="text-sm">Belum ada tamu dari Bapak Sigit.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left table-auto">
                <thead>
                  <tr className="border-b border-gray-100 dark:border-white/5 text-gray-400 dark:text-gray-500 text-xs uppercase tracking-wider">
                    <th className="pb-3 font-semibold w-10 text-center">No</th>
                    <th className="pb-3 font-semibold">Nama Tamu</th>
                    <th className="pb-3 font-semibold w-24">Kategori</th>
                    <th className="pb-3 font-semibold w-28">Waktu</th>
                    <th className="pb-3 font-semibold text-center w-12">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50 dark:divide-white/5">
                  {sigitGuests.map((g, idx) => (
                    <tr key={g.id} className="hover:bg-gray-50/50 dark:hover:bg-white/5 transition-colors duration-200 text-sm">
                      <td className="py-4 text-center font-medium text-gray-400 dark:text-gray-600">
                        {idx + 1}
                      </td>
                      <td className="py-4 font-semibold text-gray-800 dark:text-white capitalize">
                        {g.name}
                      </td>
                      <td className="py-4">
                        {g.category && (
                          <span className={`text-[10px] px-2.5 py-1 rounded-full font-bold uppercase tracking-wider border ${getCategoryStyle(g.category)}`}>
                            {g.category}
                          </span>
                        )}
                      </td>
                      <td className="py-4 text-gray-500 dark:text-gray-400 text-xs font-medium">
                        {new Date(g.created_at).toLocaleDateString('id-ID', {
                          day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit'
                        })}
                      </td>
                      <td className="py-4 text-center">
                        <button
                          onClick={() => triggerDelete(g.id, g.name)}
                          className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-500/10 rounded-xl transition-all duration-200 cursor-pointer"
                          title="Hapus"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Table Icha */}
        <div className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-white/5 rounded-3xl p-6 shadow-xl shadow-gray-200/20 dark:shadow-none relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-pink-400 to-rose-500"></div>

          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-bold text-gray-800 dark:text-white flex items-center gap-2">
              <User className="w-5 h-5 text-pink-500" /> Tamu Ibu Icha
            </h2>
            <span className="text-xs font-bold bg-pink-50 dark:bg-pink-500/10 text-pink-600 dark:text-pink-400 px-3 py-1 rounded-full border border-pink-500/10">
              {ichaGuests.length} Orang
            </span>
          </div>

          {loading ? (
            <div className="py-12 flex justify-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-pink-500"></div>
            </div>
          ) : ichaGuests.length === 0 ? (
            <div className="py-12 text-center text-gray-400 dark:text-gray-500">
              <p className="text-sm">Belum ada tamu dari Ibu Icha.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left table-auto">
                <thead>
                  <tr className="border-b border-gray-100 dark:border-white/5 text-gray-400 dark:text-gray-500 text-xs uppercase tracking-wider">
                    <th className="pb-3 font-semibold w-10 text-center">No</th>
                    <th className="pb-3 font-semibold">Nama Tamu</th>
                    <th className="pb-3 font-semibold w-24">Kategori</th>
                    <th className="pb-3 font-semibold w-28">Waktu</th>
                    <th className="pb-3 font-semibold text-center w-12">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50 dark:divide-white/5">
                  {ichaGuests.map((g, idx) => (
                    <tr key={g.id} className="hover:bg-gray-50/50 dark:hover:bg-white/5 transition-colors duration-200 text-sm">
                      <td className="py-4 text-center font-medium text-gray-400 dark:text-gray-600">
                        {idx + 1}
                      </td>
                      <td className="py-4 font-semibold text-gray-800 dark:text-white capitalize">
                        {g.name}
                      </td>
                      <td className="py-4">
                        {g.category && (
                          <span className={`text-[10px] px-2.5 py-1 rounded-full font-bold uppercase tracking-wider border ${getCategoryStyle(g.category)}`}>
                            {g.category}
                          </span>
                        )}
                      </td>
                      <td className="py-4 text-gray-500 dark:text-gray-400 text-xs font-medium">
                        {new Date(g.created_at).toLocaleDateString('id-ID', {
                          day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit'
                        })}
                      </td>
                      <td className="py-4 text-center">
                        <button
                          onClick={() => triggerDelete(g.id, g.name)}
                          className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-500/10 rounded-xl transition-all duration-200 cursor-pointer"
                          title="Hapus"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

      </div>

      {/* Custom Confirmation Modal */}
      {deleteConfirm.isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop */}
          <div 
            className="absolute inset-0 bg-gray-900/60 backdrop-blur-sm transition-opacity duration-300"
            onClick={() => setDeleteConfirm({ isOpen: false, id: null, guestName: '' })}
          ></div>
          
          {/* Modal Container */}
          <div className="relative bg-white dark:bg-gray-900 border border-gray-100 dark:border-white/10 rounded-3xl p-6 w-full max-w-sm shadow-[0_20px_50px_rgba(0,0,0,0.3)] animate-in fade-in zoom-in-95 duration-200">
            {/* Top accent line */}
            <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-red-500 to-rose-600 rounded-t-3xl"></div>
            
            <div className="flex flex-col items-center text-center space-y-4 mt-2">
              {/* Warning Icon */}
              <div className="p-3 bg-red-50 dark:bg-red-500/10 text-red-500 rounded-full animate-bounce" style={{ animationDuration: '3s' }}>
                <Trash2 className="w-8 h-8" />
              </div>
              
              <div>
                <h3 className="text-lg font-extrabold text-gray-800 dark:text-white">
                  Konfirmasi Hapus
                </h3>
                <p className="text-gray-500 dark:text-gray-400 text-sm mt-2 leading-relaxed">
                  Apakah Anda yakin ingin menghapus <strong className="text-gray-800 dark:text-white capitalize">"{deleteConfirm.guestName}"</strong> dari daftar tamu?
                </p>
              </div>
              
              {/* Action Buttons */}
              <div className="flex items-center gap-3 w-full pt-2">
                <button
                  onClick={() => setDeleteConfirm({ isOpen: false, id: null, guestName: '' })}
                  className="flex-1 py-3 px-4 rounded-xl border border-gray-200 dark:border-white/10 text-gray-600 dark:text-gray-300 text-sm font-semibold hover:bg-gray-50 dark:hover:bg-white/5 active:scale-95 transition-all duration-200 cursor-pointer"
                >
                  Batal
                </button>
                <button
                  onClick={confirmDelete}
                  className="flex-1 py-3 px-4 rounded-xl bg-gradient-to-r from-red-500 to-rose-600 hover:from-red-600 hover:to-rose-700 text-white text-sm font-semibold shadow-lg shadow-red-500/20 active:scale-95 transition-all duration-200 cursor-pointer"
                >
                  Ya, Hapus
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  )
}
