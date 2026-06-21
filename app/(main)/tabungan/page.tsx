'use client'

import React, { useState, useEffect } from 'react'
import { PiggyBank, Plus, Trash2, Calendar, FileText, Sparkles, ChevronDown, FileSpreadsheet, ArrowUpRight, ArrowDownRight, Wallet } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import * as XLSX from 'xlsx'

interface Transaction {
  id: number
  description: string
  amount: number
  type: string // 'masuk' or 'keluar'
  created_at: string
}

export default function TabunganPage() {
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [description, setDescription] = useState('')
  const [amount, setAmount] = useState('')
  const [type, setType] = useState('masuk') // 'masuk' or 'keluar'
  const [loading, setLoading] = useState(true)
  const [deleteConfirm, setDeleteConfirm] = useState<{
    isOpen: boolean
    id: number | null
    description: string
  }>({
    isOpen: false,
    id: null,
    description: ''
  })

  // Fetch transactions from Supabase on mount
  useEffect(() => {
    fetchTransactions()
  }, [])

  const fetchTransactions = async () => {
    setLoading(true)
    const { data, error } = await supabase
      .from('tabungan')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Error fetching transactions:', error)
    } else if (data) {
      setTransactions(data)
    }
    setLoading(false)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!description.trim() || !amount || Number(amount) <= 0) return

    const { data, error } = await supabase
      .from('tabungan')
      .insert([
        {
          description: description.trim(),
          amount: Number(amount),
          type: type
        }
      ])
      .select()

    if (error) {
      alert('Gagal menyimpan transaksi: ' + error.message)
    } else if (data && data[0]) {
      setTransactions([data[0], ...transactions])
      setDescription('')
      setAmount('')
      setType('masuk')
    }
  }

  const triggerDelete = (id: number, desc: string) => {
    setDeleteConfirm({
      isOpen: true,
      id,
      description: desc
    })
  }

  const confirmDelete = async () => {
    if (deleteConfirm.id === null) return
    
    const id = deleteConfirm.id
    setDeleteConfirm({ isOpen: false, id: null, description: '' })

    const { error } = await supabase
      .from('tabungan')
      .delete()
      .eq('id', id)

    if (error) {
      alert('Gagal menghapus transaksi: ' + error.message)
    } else {
      setTransactions(transactions.filter(t => t.id !== id))
    }
  }

  const exportToExcel = () => {
    if (transactions.length === 0) return alert('Tidak ada data untuk di-export')

    const data = transactions.map((t, idx) => ({
      'No': idx + 1,
      'Deskripsi': t.description,
      'Tipe': t.type === 'masuk' ? 'Uang Masuk (Menabung)' : 'Uang Keluar (Penarikan)',
      'Nominal': t.amount,
      'Tanggal': new Date(t.created_at).toLocaleDateString('id-ID', {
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
    XLSX.utils.book_append_sheet(wb, ws, "Tabungan Keluarga")

    const filename = `Laporan_Tabungan_${new Date().toISOString().split('T')[0]}.xlsx`
    XLSX.writeFile(wb, filename)
  }

  // Calculate statistics
  const totalMasuk = transactions.filter(t => t.type === 'masuk').reduce((acc, curr) => acc + curr.amount, 0)
  const totalKeluar = transactions.filter(t => t.type === 'keluar').reduce((acc, curr) => acc + curr.amount, 0)
  const saldo = totalMasuk - totalKeluar

  return (
    <div className="p-6 md:p-10 max-w-5xl mx-auto space-y-8 animate-in fade-in duration-700">
      
      {/* Header */}
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-gradient-to-br from-emerald-500 to-teal-600 text-white rounded-2xl shadow-lg shadow-emerald-500/10">
            <PiggyBank className="w-8 h-8" />
          </div>
          <div>
            <h1 className="text-3xl font-extrabold text-gray-800 dark:text-white tracking-tight">Tabungan Keluarga</h1>
            <p className="text-gray-500 text-sm dark:text-gray-400 mt-1">Kelola pemasukan dan pengeluaran tabungan keluarga secara teratur.</p>
          </div>
        </div>
        <button
          onClick={exportToExcel}
          className="flex items-center gap-2 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white px-6 py-3.5 rounded-2xl font-bold transition shadow-lg shadow-emerald-500/20 active:scale-95 cursor-pointer text-sm"
        >
          <FileSpreadsheet className="w-5 h-5" /> Export Excel
        </button>
      </header>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Card Saldo */}
        <div className="relative overflow-hidden bg-gradient-to-tr from-emerald-600 to-teal-500 text-white p-6 rounded-3xl shadow-xl shadow-emerald-600/10 flex flex-col justify-between h-40">
          <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-xl -mr-8 -mt-8 pointer-events-none"></div>
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-100 flex items-center gap-1.5">
              <Wallet className="w-4 h-4" /> Total Saldo Aktif
            </span>
          </div>
          <div className="mt-4">
            <h2 className="text-3xl font-black tracking-tight">
              Rp {saldo.toLocaleString('id-ID')}
            </h2>
            <p className="text-emerald-100/80 text-[11px] mt-1 font-medium">Sisa saldo tabungan saat ini</p>
          </div>
        </div>

        {/* Card Uang Masuk */}
        <div className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-white/5 p-6 rounded-3xl shadow-sm flex flex-col justify-between h-40">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-gray-400 dark:text-gray-500 flex items-center gap-1.5">
              <ArrowUpRight className="w-4 h-4 text-emerald-500" /> Total Uang Masuk
            </span>
          </div>
          <div className="mt-4">
            <h2 className="text-2xl font-black tracking-tight text-emerald-600 dark:text-emerald-400">
              Rp {totalMasuk.toLocaleString('id-ID')}
            </h2>
            <p className="text-gray-400 dark:text-gray-500 text-[11px] mt-1">Akumulasi uang yang ditabung</p>
          </div>
        </div>

        {/* Card Uang Keluar */}
        <div className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-white/5 p-6 rounded-3xl shadow-sm flex flex-col justify-between h-40">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-gray-400 dark:text-gray-500 flex items-center gap-1.5">
              <ArrowDownRight className="w-4 h-4 text-rose-500" /> Total Penarikan
            </span>
          </div>
          <div className="mt-4">
            <h2 className="text-2xl font-black tracking-tight text-rose-500">
              Rp {totalKeluar.toLocaleString('id-ID')}
            </h2>
            <p className="text-gray-400 dark:text-gray-500 text-[11px] mt-1">Akumulasi pengeluaran / penarikan</p>
          </div>
        </div>
      </div>

      {/* Form Input Card (Top) */}
      <div className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-white/5 rounded-3xl p-6 shadow-xl shadow-gray-200/20 dark:shadow-none relative overflow-hidden">
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-emerald-500 to-teal-500"></div>
        
        <h2 className="text-lg font-bold text-gray-800 dark:text-white flex items-center gap-2 mb-4">
          <Sparkles className="w-5 h-5 text-amber-500" /> Catat Transaksi Baru
        </h2>

        <form onSubmit={handleSubmit} className="flex flex-col md:flex-row items-end gap-4">
          {/* Deskripsi */}
          <div className="space-y-1 flex-1 w-full">
            <label className="text-xs font-semibold text-gray-500 dark:text-gray-400 block pl-1">Deskripsi Transaksi</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
                <FileText className="w-5 h-5" />
              </div>
              <input
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Masukkan keterangan (misal: Tabungan Bulanan)..."
                className="w-full pl-11 pr-4 py-3.5 bg-gray-50/50 dark:bg-gray-800/50 border border-gray-200 dark:border-white/10 rounded-2xl text-gray-800 dark:text-white placeholder:text-gray-400 focus:bg-white dark:focus:bg-gray-900 focus:outline-none focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100 dark:focus:ring-emerald-950/20 transition-all duration-200 text-sm font-medium"
              />
            </div>
          </div>

          {/* Nominal */}
          <div className="space-y-1 w-full md:w-64">
            <label className="text-xs font-semibold text-gray-500 dark:text-gray-400 block pl-1">Nominal (Rp)</label>
            <div className="relative">
              <input
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="Nominal uang..."
                className="w-full px-4 py-3.5 bg-gray-50/50 dark:bg-gray-800/50 border border-gray-200 dark:border-white/10 rounded-2xl text-gray-800 dark:text-white placeholder:text-gray-400 focus:bg-white dark:focus:bg-gray-900 focus:outline-none focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100 dark:focus:ring-emerald-950/20 transition-all duration-200 text-sm font-semibold"
              />
            </div>
          </div>

          {/* Tipe Transaksi */}
          <div className="space-y-1 w-full md:w-56">
            <label className="text-xs font-semibold text-gray-500 dark:text-gray-400 block pl-1">Jenis Transaksi</label>
            <div className="relative">
              <select
                value={type}
                onChange={(e) => setType(e.target.value)}
                className="w-full pl-4 pr-10 py-3.5 bg-gray-50/50 dark:bg-gray-800/50 border border-gray-200 dark:border-white/10 rounded-2xl text-gray-800 dark:text-white focus:bg-white dark:focus:bg-gray-900 focus:outline-none focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100 dark:focus:ring-emerald-950/20 transition-all duration-200 text-sm font-semibold cursor-pointer appearance-none"
              >
                <option value="masuk">Uang Masuk (Menabung)</option>
                <option value="keluar">Uang Keluar (Penarikan)</option>
              </select>
              <div className="absolute inset-y-0 right-0 flex items-center pr-4 pointer-events-none text-gray-400">
                <ChevronDown className="w-4 h-4" />
              </div>
            </div>
          </div>

          <button
            type="submit"
            className="w-full md:w-auto bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white font-semibold py-3.5 px-6 rounded-2xl shadow-lg shadow-emerald-500/25 hover:shadow-xl hover:shadow-emerald-500/35 transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer active:scale-98 h-[50px] shrink-0"
          >
            <Plus className="w-5 h-5" /> Simpan
          </button>
        </form>
      </div>

      {/* History Table */}
      <div className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-white/5 rounded-3xl p-6 shadow-xl shadow-gray-200/20 dark:shadow-none">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-bold text-gray-800 dark:text-white flex items-center gap-2">
            <Calendar className="w-5 h-5 text-emerald-500" /> Riwayat Transaksi
          </h2>
          <span className="text-xs font-bold bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 px-3 py-1 rounded-full border border-emerald-500/10">
            {transactions.length} Transaksi
          </span>
        </div>

        {loading ? (
          <div className="py-12 flex justify-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-500"></div>
          </div>
        ) : transactions.length === 0 ? (
          <div className="py-12 text-center text-gray-400 dark:text-gray-500">
            <PiggyBank className="w-12 h-12 mx-auto mb-3 text-gray-300 dark:text-gray-700" />
            <p className="text-sm">Belum ada transaksi tabungan yang dicatat.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-gray-100 dark:border-white/5 text-gray-400 dark:text-gray-500 text-xs uppercase tracking-wider">
                  <th className="pb-3 font-semibold w-12 text-center">No</th>
                  <th className="pb-3 font-semibold">Deskripsi</th>
                  <th className="pb-3 font-semibold">Jenis</th>
                  <th className="pb-3 font-semibold">Nominal</th>
                  <th className="pb-3 font-semibold">Tanggal Masuk</th>
                  <th className="pb-3 font-semibold text-center w-16">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50 dark:divide-white/5">
                {transactions.map((t, idx) => (
                  <tr key={t.id} className="hover:bg-gray-50/50 dark:hover:bg-white/5 transition-colors duration-200">
                    <td className="py-4 text-center font-medium text-gray-400 dark:text-gray-600 text-sm">
                      {idx + 1}
                    </td>
                    <td className="py-4 font-semibold text-gray-800 dark:text-white text-sm">
                      {t.description}
                    </td>
                    <td className="py-4 text-sm font-semibold">
                      {t.type === 'masuk' ? (
                        <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-600 border border-emerald-100 dark:bg-emerald-950/20 dark:text-emerald-400 dark:border-emerald-900/30">
                          Uang Masuk
                        </span>
                      ) : (
                        <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-rose-50 text-rose-600 border border-rose-100 dark:bg-rose-950/20 dark:text-rose-400 dark:border-rose-900/30">
                          Uang Keluar
                        </span>
                      )}
                    </td>
                    <td className={`py-4 text-sm font-black ${t.type === 'masuk' ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-500'}`}>
                      {t.type === 'masuk' ? '+' : '-'} Rp {t.amount.toLocaleString('id-ID')}
                    </td>
                    <td className="py-4 text-gray-500 dark:text-gray-400 text-xs">
                      {new Date(t.created_at).toLocaleDateString('id-ID', {
                        weekday: 'long',
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </td>
                    <td className="py-4 text-center">
                      <button
                        onClick={() => triggerDelete(t.id, t.description)}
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

      {/* Custom Confirmation Modal */}
      {deleteConfirm.isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop */}
          <div 
            className="absolute inset-0 bg-gray-900/60 backdrop-blur-sm transition-opacity duration-300"
            onClick={() => setDeleteConfirm({ isOpen: false, id: null, description: '' })}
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
                  Apakah Anda yakin ingin menghapus transaksi <strong className="text-gray-800 dark:text-white">"{deleteConfirm.description}"</strong> dari riwayat tabungan?
                </p>
              </div>
              
              {/* Action Buttons */}
              <div className="flex items-center gap-3 w-full pt-2">
                <button
                  onClick={() => setDeleteConfirm({ isOpen: false, id: null, description: '' })}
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
