import React, { useState, useEffect } from 'react'
import {
  BellRing,
  Search,
  Phone,
  Mail,
  MapPin,
  GraduationCap,
  RefreshCw,
  Trash2,
  Clock,
  MessageCircle,
  CheckCircle2,
} from 'lucide-react'
import { adminService } from '../data/adminService'

const STATUS_OPTIONS = [
  { value: 'new', label: 'New', pill: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  { value: 'contacted', label: 'Contacted', pill: 'bg-blue-50 text-blue-700 border-blue-200' },
  { value: 'in_progress', label: 'In Progress', pill: 'bg-amber-50 text-amber-700 border-amber-200' },
  { value: 'enrolled', label: 'Enrolled', pill: 'bg-purple-50 text-purple-700 border-purple-200' },
  { value: 'closed', label: 'Closed', pill: 'bg-slate-100 text-slate-600 border-slate-200' },
]

const formatIst = (dateStr) => {
  if (!dateStr) return '—'
  try {
    return new Date(dateStr).toLocaleString('en-IN', {
      timeZone: 'Asia/Kolkata',
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    })
  } catch {
    return '—'
  }
}

const NotificationPopupPage = () => {
  const [leads, setLeads] = useState([])
  const [counts, setCounts] = useState({})
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [updatingId, setUpdatingId] = useState(null)

  const loadLeads = async () => {
    setLoading(true)
    try {
      const res = await adminService.getInquiries({
        source: 'welcome_popup',
        status: statusFilter,
        search: searchTerm,
      })
      setLeads(res.inquiries || [])
      setCounts(res.counts || {})
    } catch (err) {
      console.error('Failed to load popup submissions:', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadLeads()
  }, [statusFilter])

  const handleSearch = (e) => {
    e.preventDefault()
    loadLeads()
  }

  const handleStatusChange = async (id, newStatus) => {
    setUpdatingId(id)
    try {
      await adminService.updateInquiryStatus(id, { status: newStatus })
      await loadLeads()
    } catch (err) {
      alert('Failed to update status: ' + err.message)
    } finally {
      setUpdatingId(null)
    }
  }

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete popup submission from "${name}"?`)) return
    try {
      await adminService.deleteInquiry(id)
      await loadLeads()
    } catch (err) {
      alert('Failed to delete submission: ' + err.message)
    }
  }

  const getStatusPill = (status) => {
    return STATUS_OPTIONS.find((s) => s.value === status) || STATUS_OPTIONS[0]
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 flex items-center gap-2.5">
            <BellRing className="h-7 w-7 text-[#033C8D]" />
            <span>Notification Popup Submissions</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Student leads captured from the VidyaScope website welcome popup (also emailed automatically to info@vidyascope.com).
          </p>
        </div>

        <button
          type="button"
          onClick={loadLeads}
          disabled={loading}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-xs font-bold text-slate-700 shadow-2xs cursor-pointer self-start sm:self-auto"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh</span>
        </button>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
        <div className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-2xs">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Total Submissions</p>
          <p className="text-2xl font-extrabold text-slate-950 mt-1">{counts.all || 0}</p>
        </div>
        <div className="bg-white border border-emerald-200/80 rounded-2xl p-4 shadow-2xs">
          <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-600">New Unread</p>
          <p className="text-2xl font-extrabold text-emerald-700 mt-1">{counts.new || 0}</p>
        </div>
        <div className="bg-white border border-blue-200/80 rounded-2xl p-4 shadow-2xs">
          <p className="text-[11px] font-bold uppercase tracking-wider text-blue-600">Contacted</p>
          <p className="text-2xl font-extrabold text-[#033C8D] mt-1">{counts.contacted || 0}</p>
        </div>
        <div className="bg-white border border-purple-200/80 rounded-2xl p-4 shadow-2xs">
          <p className="text-[11px] font-bold uppercase tracking-wider text-purple-600">Enrolled</p>
          <p className="text-2xl font-extrabold text-purple-700 mt-1">{counts.enrolled || 0}</p>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-2xs flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <form onSubmit={handleSearch} className="relative flex-1 max-w-md">
          <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by name, phone, email, course, or state..."
            className="w-full pl-10 pr-4 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-medium text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#033C8D]/20 focus:border-[#033C8D]"
          />
        </form>

        <div className="flex items-center gap-2 flex-wrap">
          {['all', 'new', 'contacted', 'in_progress', 'enrolled', 'closed'].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold capitalize transition-colors cursor-pointer ${
                statusFilter === st
                  ? 'bg-[#033C8D] text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {st === 'in_progress' ? 'In Progress' : st}
            </button>
          ))}
        </div>
      </div>

      {/* Submissions Table */}
      <div className="bg-white border border-slate-200/80 rounded-2xl shadow-2xs overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-xs text-slate-500">
            Loading popup submissions...
          </div>
        ) : leads.length === 0 ? (
          <div className="p-14 text-center space-y-2">
            <BellRing className="h-9 w-9 text-slate-300 mx-auto" />
            <p className="text-sm font-bold text-slate-800">No popup submissions yet</p>
            <p className="text-xs text-slate-500">
              When students submit the welcome popup on vidyascope.com, their details will appear here immediately.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/90 border-b border-slate-200/80 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <th className="py-3.5 px-4">Student</th>
                  <th className="py-3.5 px-4">Contact</th>
                  <th className="py-3.5 px-4">Course &amp; State</th>
                  <th className="py-3.5 px-4">Submitted (IST)</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {leads.map((lead) => {
                  const rawDigits = String(lead.phone || '').replace(/\D/g, '')
                  const waDigits = rawDigits.length === 10 ? `91${rawDigits}` : rawDigits
                  const pill = getStatusPill(lead.status)

                  return (
                    <tr key={lead.id || lead._id} className="hover:bg-slate-50/60 transition-colors">
                      <td className="py-3.5 px-4">
                        <p className="font-bold text-slate-950 text-sm">{lead.studentName}</p>
                        {lead.notes && (
                          <p className="text-[11px] text-slate-400 mt-0.5 line-clamp-1 max-w-xs">
                            {lead.notes}
                          </p>
                        )}
                      </td>

                      <td className="py-3.5 px-4 space-y-1">
                        <div className="flex items-center gap-2">
                          <a
                            href={`tel:${lead.phone}`}
                            className="inline-flex items-center gap-1 font-bold text-[#033C8D] hover:underline"
                          >
                            <Phone className="h-3 w-3" />
                            <span>{lead.phone}</span>
                          </a>
                          {waDigits && (
                            <a
                              href={`https://wa.me/${waDigits}?text=${encodeURIComponent(
                                `Hi ${lead.studentName}, reaching out from VidyaScope regarding your admission guidance request.`
                              )}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              title="Message on WhatsApp"
                              className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200 text-[10px] font-bold"
                            >
                              <MessageCircle className="h-2.5 w-2.5" />
                              <span>WA</span>
                            </a>
                          )}
                        </div>
                        {lead.email && (
                          <a
                            href={`mailto:${lead.email}`}
                            className="flex items-center gap-1 text-[11px] text-slate-600 hover:text-[#033C8D]"
                          >
                            <Mail className="h-3 w-3 text-slate-400" />
                            <span>{lead.email}</span>
                          </a>
                        )}
                      </td>

                      <td className="py-3.5 px-4 space-y-1">
                        <div className="flex items-center gap-1.5 font-semibold text-slate-800">
                          <GraduationCap className="h-3.5 w-3.5 text-[#033C8D] shrink-0" />
                          <span>{lead.stream || 'General'}</span>
                        </div>
                        <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
                          <MapPin className="h-3 w-3 text-slate-400 shrink-0" />
                          <span>{lead.preferredLocation || 'Not Specified'}</span>
                        </div>
                      </td>

                      <td className="py-3.5 px-4 text-[11px] text-slate-500 whitespace-nowrap">
                        <div className="flex items-center gap-1">
                          <Clock className="h-3 w-3 text-slate-400" />
                          <span>{formatIst(lead.createdAt)}</span>
                        </div>
                      </td>

                      <td className="py-3.5 px-4">
                        <select
                          value={lead.status || 'new'}
                          disabled={updatingId === (lead.id || lead._id)}
                          onChange={(e) => handleStatusChange(lead.id || lead._id, e.target.value)}
                          className={`px-2.5 py-1 rounded-lg border text-[11px] font-bold cursor-pointer focus:outline-none ${pill.pill}`}
                        >
                          {STATUS_OPTIONS.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                      </td>

                      <td className="py-3.5 px-4 text-right">
                        <button
                          type="button"
                          onClick={() => handleDelete(lead.id || lead._id, lead.studentName)}
                          title="Delete submission"
                          className="p-2 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}

export default NotificationPopupPage
