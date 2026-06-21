'use client'

import React, { useState, useEffect, useMemo } from 'react'
import { 
  Receipt, Plus, Trash2, Calendar, Sparkles, ChevronDown, 
  FileSpreadsheet, TrendingDown, AlertCircle, PieChart as PieIcon,
  Tag, Info
} from 'lucide-react'
import { supabase } from '@/lib/supabase'
import * as XLSX from 'xlsx'
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts'

interface Expense {
  id: number
  description: string
  amount: number
  category: string
  date: string // YYYY-MM-DD
  created_at: string
}

const CATEGORIES = [
  'Makanan & Minuman',
  'Transportasi',
  'Listrik & Air',
  'Belanja Bulanan',
  'Kesehatan',
  'Hiburan',
  'Lain-lain'
]

const CATEGORY_COLORS: Record<string, string> = {
  'Makanan & Minuman': '#fb923c', // orange-400
  'Transportasi': '#38bdf8',      // sky-400
  'Listrik & Air': '#eab308',      // yellow-500
  'Belanja Bulanan': '#c084fc',    // purple-400
  'Kesehatan': '#f43f5e',          // rose-400
  'Hiburan': '#ec4899',            // pink-400
  'Lain-lain': '#94a3b8'           // slate-400
}

const getCategoryStyle = (cat: string) => {
  switch (cat) {
    case 'Makanan & Minuman':
      return 'bg-orange-50 text-orange-600 border-orange-200/50 dark:bg-orange-950/20 dark:text-orange-400 dark:border-orange-900/30'
    case 'Transportasi':
      return 'bg-sky-50 text-sky-600 border-sky-200/50 dark:bg-sky-950/20 dark:text-sky-400 dark:border-sky-900/30'
    case 'Listrik & Air':
      return 'bg-yellow-50 text-yellow-600 border-yellow-200/50 dark:bg-yellow-950/20 dark:text-yellow-400 dark:border-yellow-900/30'
    case 'Belanja Bulanan':
      return 'bg-purple-50 text-purple-600 border-purple-200/50 dark:bg-purple-950/20 dark:text-purple-400 dark:border-purple-900/30'
    case 'Kesehatan':
      return 'bg-rose-50 text-rose-600 border-rose-200/50 dark:bg-rose-950/20 dark:text-rose-400 dark:border-rose-900/30'
    case 'Hiburan':
      return 'bg-pink-50 text-pink-600 border-pink-200/50 dark:bg-pink-950/20 dark:text-pink-400 dark:border-pink-900/30'
    case 'Lain-lain':
    default:
      return 'bg-slate-50 text-slate-600 border-slate-200/50 dark:bg-slate-950/20 dark:text-slate-400 dark:border-slate-900/30'
  }
}

export default function PengeluaranBulananPage() {
  const [mounted, setMounted] = useState(false)
  const [expenses, setExpenses] = useState<Expense[]>([])
  const [description, setDescription] = useState('')
  const [amount, setAmount] = useState('')
  const [category, setCategory] = useState(CATEGORIES[0])
  const [date, setDate] = useState(new Date().toISOString().split('T')[0])
  const [loading, setLoading] = useState(true)
  const [isFallbackMode, setIsFallbackMode] = useState(false)
  
  // Date Filtering State
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1) // 1-12
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear())

  const [deleteConfirm, setDeleteConfirm] = useState<{
    isOpen: boolean
    id: number | null
    description: string
  }>({
    isOpen: false,
    id: null,
    description: ''
  })

  // Avoid hydration mismatch for Recharts
  useEffect(() => {
    setMounted(true)
    fetchExpenses()
  }, [])

  const fetchExpenses = async () => {
    setLoading(true)
    try {
      const { data, error } = await supabase
        .from('pengeluaran')
        .select('*')
        .order('date', { ascending: false })

      if (error) {
        console.warn('Supabase fetch failed, falling back to LocalStorage:', error.message)
        setIsFallbackMode(true)
        loadFromLocalStorage()
      } else if (data) {
        setExpenses(data)
        setIsFallbackMode(false)
      }
    } catch (err) {
      console.warn('Supabase connection error, falling back to LocalStorage:', err)
      setIsFallbackMode(true)
      loadFromLocalStorage()
    } finally {
      setLoading(false)
    }
  }

  const loadFromLocalStorage = () => {
    const localData = localStorage.getItem('pengeluaran')
    if (localData) {
      try {
        setExpenses(JSON.parse(localData))
      } catch (e) {
        console.error('Error parsing local storage data:', e)
        setExpenses([])
      }
    } else {
      setExpenses([])
    }
  }

  const resetForm = () => {
    setDescription('')
    setAmount('')
    setCategory(CATEGORIES[0])
    setDate(new Date().toISOString().split('T')[0])
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!description.trim() || !amount || Number(amount) <= 0 || !date) return

    const newExpensePayload = {
      description: description.trim(),
      amount: Number(amount),
      category,
      date
    }

    if (!isFallbackMode) {
      const { data, error } = await supabase
        .from('pengeluaran')
        .insert([newExpensePayload])
        .select()

      if (error) {
        console.error('Supabase insert failed, switching to LocalStorage:', error.message)
        setIsFallbackMode(true)
        const localItems = [...expenses, { ...newExpensePayload, id: Date.now(), created_at: new Date().toISOString() }]
        saveToLocalStorage(localItems)
      } else if (data && data[0]) {
        setExpenses([data[0], ...expenses])
        resetForm()
      }
    } else {
      const localItems = [...expenses, { ...newExpensePayload, id: Date.now(), created_at: new Date().toISOString() }]
      saveToLocalStorage(localItems)
    }
  }

  const saveToLocalStorage = (newExpenses: Expense[]) => {
    setExpenses(newExpenses)
    localStorage.setItem('pengeluaran', JSON.stringify(newExpenses))
    resetForm()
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

    if (!isFallbackMode) {
      const { error } = await supabase
        .from('pengeluaran')
        .delete()
        .eq('id', id)

      if (error) {
        console.error('Supabase delete failed, switching to LocalStorage:', error.message)
        setIsFallbackMode(true)
        const updated = expenses.filter(e => e.id !== id)
        saveToLocalStorage(updated)
      } else {
        setExpenses(expenses.filter(e => e.id !== id))
      }
    } else {
      const updated = expenses.filter(e => e.id !== id)
      saveToLocalStorage(updated)
    }
  }

  // Filtered expenses based on Month and Year
  const filteredExpenses = useMemo(() => {
    return expenses.filter(e => {
      if (!e.date) return false
      const parts = e.date.split('-')
      if (parts.length < 2) return false
      const year = parseInt(parts[0], 10)
      const month = parseInt(parts[1], 10)
      return month === selectedMonth && year === selectedYear
    })
  }, [expenses, selectedMonth, selectedYear])

  // Laporan Statistics
  const totalExpense = useMemo(() => {
    return filteredExpenses.reduce((acc, curr) => acc + curr.amount, 0)
  }, [filteredExpenses])

  const maxTransaction = useMemo(() => {
    return filteredExpenses.length > 0 
      ? Math.max(...filteredExpenses.map(e => e.amount)) 
      : 0
  }, [filteredExpenses])

  const avgDaily = useMemo(() => {
    if (filteredExpenses.length === 0) return 0
    const daysInMonth = new Date(selectedYear, selectedMonth, 0).getDate()
    return totalExpense / daysInMonth
  }, [filteredExpenses, totalExpense, selectedMonth, selectedYear])

  // Recharts Data preparation
  const chartData = useMemo(() => {
    const categoryTotals: Record<string, number> = {}
    filteredExpenses.forEach(e => {
      const cat = e.category || 'Lain-lain'
      categoryTotals[cat] = (categoryTotals[cat] || 0) + e.amount
    })

    return Object.keys(categoryTotals).map(name => ({
      name,
      value: categoryTotals[name],
      color: CATEGORY_COLORS[name] || '#94a3b8'
    }))
  }, [filteredExpenses])

  const exportToExcel = () => {
    if (filteredExpenses.length === 0) return alert('Tidak ada data untuk di-export')

    const data = filteredExpenses.map((e, idx) => ({
      'No': idx + 1,
      'Deskripsi': e.description,
      'Kategori': e.category || 'Lain-lain',
      'Nominal': e.amount,
      'Tanggal Transaksi': new Date(e.date).toLocaleDateString('id-ID', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      })
    }))

    const ws = XLSX.utils.json_to_sheet(data)
    const wb = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(wb, ws, "Pengeluaran Bulanan")

    const filename = `Laporan_Pengeluaran_${selectedYear}_${selectedMonth.toString().padStart(2, '0')}.xlsx`
    XLSX.writeFile(wb, filename)
  }

  // Months name array in Indonesian
  const indonesianMonths = [
    'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
    'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
  ]

  const yearsRange = useMemo(() => {
    const currentYr = new Date().getFullYear()
    return Array.from({ length: 6 }, (_, i) => currentYr - 3 + i) // range from 3 years ago to 2 years ahead
  }, [])

  return (
    <div className="p-6 md:p-10 max-w-5xl mx-auto space-y-8 animate-in fade-in duration-700">
      
      {/* Fallback storage indicator banner */}
      {isFallbackMode && (
        <div className="bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/30 rounded-2xl p-4 flex items-start gap-3 text-amber-800 dark:text-amber-300">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
          <div>
            <h4 className="font-bold text-sm">Mode Penyimpanan Lokal Aktif</h4>
            <p className="text-xs mt-0.5 opacity-90">
              Tabel database <code>pengeluaran</code> tidak terdeteksi di Supabase Anda. Seluruh transaksi yang dicatat disimpan dengan aman di <strong>LocalStorage browser</strong> Anda dan tetap dapat diakses di tab ini.
            </p>
          </div>
        </div>
      )}

      {/* Header */}
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-gradient-to-br from-rose-500 to-amber-500 text-white rounded-2xl shadow-lg shadow-rose-500/10">
            <Receipt className="w-8 h-8" />
          </div>
          <div>
            <h1 className="text-3xl font-extrabold text-gray-800 dark:text-white tracking-tight">Pengeluaran Bulanan</h1>
            <p className="text-gray-500 text-sm dark:text-gray-400 mt-1">Lacak dan visualisasikan pengeluaran bulanan keluarga berdasarkan kategori.</p>
          </div>
        </div>
        <button
          onClick={exportToExcel}
          className="flex items-center gap-2 bg-gradient-to-r from-rose-500 to-amber-500 hover:from-rose-600 hover:to-amber-600 text-white px-6 py-3.5 rounded-2xl font-bold transition shadow-lg shadow-rose-500/20 active:scale-95 cursor-pointer text-sm"
        >
          <FileSpreadsheet className="w-5 h-5" /> Export Excel
        </button>
      </header>

      {/* Filter and Selection Section */}
      <div className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-white/5 rounded-3xl p-5 shadow-sm flex flex-col md:flex-row items-center justify-between gap-4">
        <span className="text-sm font-bold text-gray-700 dark:text-gray-300 flex items-center gap-2">
          <Calendar className="w-4 h-4 text-rose-500" /> Filter Bulan & Tahun
        </span>
        <div className="flex gap-3 w-full md:w-auto">
          {/* Month Selector */}
          <div className="relative flex-1 md:w-44">
            <select
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(Number(e.target.value))}
              className="w-full pl-4 pr-10 py-3 bg-gray-50/50 dark:bg-gray-800/50 border border-gray-200 dark:border-white/10 rounded-2xl text-gray-800 dark:text-white focus:bg-white dark:focus:bg-gray-900 focus:outline-none focus:border-rose-500 focus:ring-4 focus:ring-rose-100 dark:focus:ring-rose-950/20 transition-all duration-200 text-sm font-semibold cursor-pointer appearance-none"
            >
              {indonesianMonths.map((m, idx) => (
                <option key={idx} value={idx + 1}>{m}</option>
              ))}
            </select>
            <div className="absolute inset-y-0 right-0 flex items-center pr-4 pointer-events-none text-gray-400">
              <ChevronDown className="w-4 h-4" />
            </div>
          </div>

          {/* Year Selector */}
          <div className="relative w-28">
            <select
              value={selectedYear}
              onChange={(e) => setSelectedYear(Number(e.target.value))}
              className="w-full pl-4 pr-10 py-3 bg-gray-50/50 dark:bg-gray-800/50 border border-gray-200 dark:border-white/10 rounded-2xl text-gray-800 dark:text-white focus:bg-white dark:focus:bg-gray-900 focus:outline-none focus:border-rose-500 focus:ring-4 focus:ring-rose-100 dark:focus:ring-rose-950/20 transition-all duration-200 text-sm font-semibold cursor-pointer appearance-none"
            >
              {yearsRange.map((y) => (
                <option key={y} value={y}>{y}</option>
              ))}
            </select>
            <div className="absolute inset-y-0 right-0 flex items-center pr-4 pointer-events-none text-gray-400">
              <ChevronDown className="w-4 h-4" />
            </div>
          </div>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Total Expense Card */}
        <div className="relative overflow-hidden bg-gradient-to-tr from-rose-600 to-pink-500 text-white p-6 rounded-3xl shadow-xl shadow-rose-600/10 flex flex-col justify-between h-40">
          <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-xl -mr-8 -mt-8 pointer-events-none"></div>
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-rose-100 flex items-center gap-1.5">
              <TrendingDown className="w-4 h-4" /> Total Pengeluaran Bulan Ini
            </span>
          </div>
          <div className="mt-4">
            <h2 className="text-3xl font-black tracking-tight">
              Rp {totalExpense.toLocaleString('id-ID')}
            </h2>
            <p className="text-rose-100/80 text-[11px] mt-1 font-medium">Bulan {indonesianMonths[selectedMonth - 1]} {selectedYear}</p>
          </div>
        </div>

        {/* Average Daily Card */}
        <div className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-white/5 p-6 rounded-3xl shadow-sm flex flex-col justify-between h-40">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-gray-400 dark:text-gray-500 flex items-center gap-1.5">
              <Info className="w-4 h-4 text-amber-500" /> Rata-Rata Pengeluaran Harian
            </span>
          </div>
          <div className="mt-4">
            <h2 className="text-2xl font-black tracking-tight text-gray-800 dark:text-white">
              Rp {Math.round(avgDaily).toLocaleString('id-ID')}
            </h2>
            <p className="text-gray-400 dark:text-gray-500 text-[11px] mt-1">Dihitung berdasarkan jumlah hari dalam sebulan</p>
          </div>
        </div>

        {/* Max Single Expense Card */}
        <div className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-white/5 p-6 rounded-3xl shadow-sm flex flex-col justify-between h-40">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-gray-400 dark:text-gray-500 flex items-center gap-1.5">
              <Tag className="w-4 h-4 text-rose-500" /> Pengeluaran Terbesar
            </span>
          </div>
          <div className="mt-4">
            <h2 className="text-2xl font-black tracking-tight text-rose-600 dark:text-rose-400">
              Rp {maxTransaction.toLocaleString('id-ID')}
            </h2>
            <p className="text-gray-400 dark:text-gray-500 text-[11px] mt-1">Nominal transaksi terbesar bulan ini</p>
          </div>
        </div>
      </div>

      {/* Main Grid: Form Input and Category Chart */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-8">
        
        {/* Form Container (3 Cols on md) */}
        <div className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-white/5 rounded-3xl p-6 shadow-xl shadow-gray-200/20 dark:shadow-none relative overflow-hidden md:col-span-3">
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-rose-500 to-amber-500"></div>

          <h2 className="text-lg font-bold text-gray-800 dark:text-white flex items-center gap-2 mb-6">
            <Sparkles className="w-5 h-5 text-amber-500" /> Catat Pengeluaran Baru
          </h2>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Deskripsi */}
            <div className="space-y-1">
              <label className="text-xs font-semibold text-gray-500 dark:text-gray-400 block pl-1">Deskripsi Pengeluaran</label>
              <input
                type="text"
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="misal: Belanja sayuran di pasar..."
                className="w-full px-4 py-3 bg-gray-50/50 dark:bg-gray-800/50 border border-gray-200 dark:border-white/10 rounded-2xl text-gray-800 dark:text-white placeholder:text-gray-400 focus:bg-white dark:focus:bg-gray-900 focus:outline-none focus:border-rose-500 focus:ring-4 focus:ring-rose-100 dark:focus:ring-rose-950/20 transition-all duration-200 text-sm font-medium"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Kategori Dropdown */}
              <div className="space-y-1">
                <label className="text-xs font-semibold text-gray-500 dark:text-gray-400 block pl-1">Kategori</label>
                <div className="relative">
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full pl-4 pr-10 py-3.5 bg-gray-50/50 dark:bg-gray-800/50 border border-gray-200 dark:border-white/10 rounded-2xl text-gray-800 dark:text-white focus:bg-white dark:focus:bg-gray-900 focus:outline-none focus:border-rose-500 focus:ring-4 focus:ring-rose-100 dark:focus:ring-rose-950/20 transition-all duration-200 text-sm font-semibold cursor-pointer appearance-none"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                  <div className="absolute inset-y-0 right-0 flex items-center pr-4 pointer-events-none text-gray-400">
                    <ChevronDown className="w-4 h-4" />
                  </div>
                </div>
              </div>

              {/* Tanggal Transaksi */}
              <div className="space-y-1">
                <label className="text-xs font-semibold text-gray-500 dark:text-gray-400 block pl-1">Tanggal Transaksi</label>
                <input
                  type="date"
                  required
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full px-4 py-3 bg-gray-50/50 dark:bg-gray-800/50 border border-gray-200 dark:border-white/10 rounded-2xl text-gray-800 dark:text-white focus:bg-white dark:focus:bg-gray-900 focus:outline-none focus:border-rose-500 focus:ring-4 focus:ring-rose-100 dark:focus:ring-rose-950/20 transition-all duration-200 text-sm font-semibold"
                />
              </div>
            </div>

            {/* Nominal (Rp) */}
            <div className="space-y-1">
              <label className="text-xs font-semibold text-gray-500 dark:text-gray-400 block pl-1">Nominal (Rp)</label>
              <input
                type="number"
                required
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="Nominal pengeluaran..."
                className="w-full px-4 py-3 bg-gray-50/50 dark:bg-gray-800/50 border border-gray-200 dark:border-white/10 rounded-2xl text-gray-800 dark:text-white placeholder:text-gray-400 focus:bg-white dark:focus:bg-gray-900 focus:outline-none focus:border-rose-500 focus:ring-4 focus:ring-rose-100 dark:focus:ring-rose-950/20 transition-all duration-200 text-sm font-bold"
              />
            </div>

            <button
              type="submit"
              className="w-full bg-gradient-to-r from-rose-500 to-amber-500 hover:from-rose-600 hover:to-amber-600 text-white font-semibold py-4 rounded-2xl shadow-lg shadow-rose-500/25 hover:shadow-xl hover:shadow-rose-500/35 transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer active:scale-98"
            >
              <Plus className="w-5 h-5" /> Catat Pengeluaran
            </button>
          </form>
        </div>

        {/* Chart Container (2 Cols on md) */}
        <div className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-white/5 rounded-3xl p-6 shadow-xl shadow-gray-200/20 dark:shadow-none flex flex-col justify-between md:col-span-2">
          <div>
            <h2 className="text-lg font-bold text-gray-800 dark:text-white flex items-center gap-2 mb-2">
              <PieIcon className="w-5 h-5 text-rose-500" /> Distribusi Kategori
            </h2>
            <p className="text-gray-400 text-xs dark:text-gray-500">Visualisasi persentase penggunaan dana keluarga bulan ini.</p>
          </div>

          <div className="h-60 w-full flex items-center justify-center relative mt-4">
            {mounted ? (
              filteredExpenses.length === 0 ? (
                <div className="text-center text-gray-400 dark:text-gray-500 text-xs">
                  <p>Belum ada data pengeluaran</p>
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={chartData}
                      cx="50%"
                      cy="50%"
                      innerRadius={50}
                      outerRadius={75}
                      paddingAngle={4}
                      dataKey="value"
                    >
                      {chartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip 
                      formatter={(value: any) => `Rp ${Number(value).toLocaleString('id-ID')}`}
                      contentStyle={{
                        backgroundColor: 'rgba(255, 255, 255, 0.95)',
                        border: 'none',
                        borderRadius: '16px',
                        boxShadow: '0 10px 25px rgba(0,0,0,0.15)',
                        fontSize: '11px',
                        color: '#1f2937'
                      }}
                    />
                    <Legend 
                      verticalAlign="bottom" 
                      height={36} 
                      iconSize={8}
                      iconType="circle"
                      wrapperStyle={{ fontSize: '10px', fontWeight: 'bold' }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              )
            ) : (
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-rose-500"></div>
            )}
          </div>
        </div>

      </div>

      {/* History Table Container */}
      <div className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-white/5 rounded-3xl p-6 shadow-xl shadow-gray-200/20 dark:shadow-none">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-bold text-gray-800 dark:text-white flex items-center gap-2">
            <Calendar className="w-5 h-5 text-rose-500" /> Riwayat Pengeluaran
          </h2>
          <span className="text-xs font-bold bg-rose-50 dark:bg-rose-500/10 text-rose-600 dark:text-rose-400 px-3 py-1 rounded-full border border-rose-500/10">
            {filteredExpenses.length} Transaksi
          </span>
        </div>

        {loading ? (
          <div className="py-12 flex justify-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-rose-500"></div>
          </div>
        ) : filteredExpenses.length === 0 ? (
          <div className="py-12 text-center text-gray-400 dark:text-gray-500">
            <Receipt className="w-12 h-12 mx-auto mb-3 text-gray-300 dark:text-gray-700" />
            <p className="text-sm">Tidak ada transaksi pengeluaran pada periode ini.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-gray-100 dark:border-white/5 text-gray-400 dark:text-gray-500 text-xs uppercase tracking-wider">
                  <th className="pb-3 font-semibold w-12 text-center">No</th>
                  <th className="pb-3 font-semibold">Deskripsi</th>
                  <th className="pb-3 font-semibold w-36">Kategori</th>
                  <th className="pb-3 font-semibold w-32">Nominal</th>
                  <th className="pb-3 font-semibold w-40">Tanggal</th>
                  <th className="pb-3 font-semibold text-center w-16">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50 dark:divide-white/5">
                {filteredExpenses.map((e, idx) => (
                  <tr key={e.id} className="hover:bg-gray-50/50 dark:hover:bg-white/5 transition-colors duration-200">
                    <td className="py-4 text-center font-medium text-gray-400 dark:text-gray-600 text-sm">
                      {idx + 1}
                    </td>
                    <td className="py-4 font-semibold text-gray-800 dark:text-white text-sm capitalize">
                      {e.description}
                    </td>
                    <td className="py-4 text-sm font-semibold">
                      <span className={`text-[10px] px-2.5 py-1 rounded-full font-bold uppercase tracking-wider border ${getCategoryStyle(e.category)}`}>
                        {e.category || 'Lain-lain'}
                      </span>
                    </td>
                    <td className="py-4 text-sm font-black text-rose-500">
                      - Rp {e.amount.toLocaleString('id-ID')}
                    </td>
                    <td className="py-4 text-gray-500 dark:text-gray-400 text-xs">
                      {new Date(e.date).toLocaleDateString('id-ID', {
                        weekday: 'long',
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric'
                      })}
                    </td>
                    <td className="py-4 text-center">
                      <button
                        onClick={() => triggerDelete(e.id, e.description)}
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

      {/* Confirmation Modal */}
      {deleteConfirm.isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div 
            className="absolute inset-0 bg-gray-900/60 backdrop-blur-sm transition-opacity duration-300"
            onClick={() => setDeleteConfirm({ isOpen: false, id: null, description: '' })}
          ></div>
          
          <div className="relative bg-white dark:bg-gray-900 border border-gray-100 dark:border-white/10 rounded-3xl p-6 w-full max-w-sm shadow-[0_20px_50px_rgba(0,0,0,0.3)] animate-in fade-in zoom-in-95 duration-200">
            <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-red-500 to-rose-600 rounded-t-3xl"></div>
            
            <div className="flex flex-col items-center text-center space-y-4 mt-2">
              <div className="p-3 bg-red-50 dark:bg-red-500/10 text-red-500 rounded-full animate-bounce" style={{ animationDuration: '3s' }}>
                <Trash2 className="w-8 h-8" />
              </div>
              
              <div>
                <h3 className="text-lg font-extrabold text-gray-800 dark:text-white">
                  Konfirmasi Hapus
                </h3>
                <p className="text-gray-500 dark:text-gray-400 text-sm mt-2 leading-relaxed">
                  Apakah Anda yakin ingin menghapus transaksi <strong className="text-gray-800 dark:text-white">"{deleteConfirm.description}"</strong> dari riwayat pengeluaran bulanan?
                </p>
              </div>
              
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
