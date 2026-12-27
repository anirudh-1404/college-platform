import React, { useState, useEffect, useMemo } from 'react'
import {
  Search,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Eye,
  FileCheck,
  Building2,
  MapPin,
  BookOpen,
  Award,
  TrendingUp,
  RefreshCw,
  Sparkles,
  Edit3,
  Mail,
} from 'lucide-react'
import AdminStatusBadge from '../components/common/AdminStatusBadge'
import { AdminModal } from '../components/common/AdminModal'
import ErrorBoundary from '../components/common/ErrorBoundary'
import { CollegeReviewStudio } from '../components/review/CollegeReviewStudio'
import { AdminCollegeEditModal } from '../components/modals/AdminCollegeEditModal'
import { adminService } from '../data/adminService'

const CollegeProfilesReviewPage = ({
  profiles = [],
  defaultFilter = 'all',
  onApproveAndPublish,
  onRequestChanges,
  onUnpublish,
  onUpdateCollege,
}) => {
  const [searchQuery, setSearchQuery] = useState('')
  const [filterStatus, setFilterStatus] = useState(defaultFilter)

  useEffect(() => {
    setFilterStatus(defaultFilter)
  }, [defaultFilter])

  // Selected Profile for Full 10-Step Review Studio
  const [reviewingProfile, setReviewingProfile] = useState(null)
  const [isRefreshingProfile, setIsRefreshingProfile] = useState(false)

  // Modals State
  const [editingCollege, setEditingCollege] = useState(null)
  const [requestChangesModalOpen, setRequestChangesModalOpen] = useState(false)
  const [feedbackComment, setFeedbackComment] = useState('')
  const [approvePublishModalOpen, setApprovePublishModalOpen] = useState(false)
  const [unpublishModalOpen, setUnpublishModalOpen] = useState(false)
  const [isProcessing, setIsProcessing] = useState(false)
  const [togglingHomeId, setTogglingHomeId] = useState(null)
  const [homeToggleNotice, setHomeToggleNotice] = useState('')
  const [emailModalCollege, setEmailModalCollege] = useState(null)
  const [newLoginEmail, setNewLoginEmail] = useState('')
  const [emailUpdateError, setEmailUpdateError] = useState('')
  const [isUpdatingEmail, setIsUpdatingEmail] = useState(false)

  const handleOpenEmailModal = (profile) => {
    setEmailModalCollege(profile)
    setNewLoginEmail(profile.loginEmail || profile.locationContact?.admissionEmail || '')
    setEmailUpdateError('')
  }

  const handleSaveLoginEmail = async (e) => {
    e.preventDefault()
    if (!emailModalCollege) return
    const trimmed = newLoginEmail.trim()
    if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setEmailUpdateError('Please enter a valid email address.')
      return
    }
    const collegeId = emailModalCollege.id || emailModalCollege.slug || emailModalCollege._id
    try {
      setIsUpdatingEmail(true)
      setEmailUpdateError('')
      await adminService.updateCollegeLoginEmail(collegeId, trimmed)
      setEmailModalCollege(null)
    } catch (err) {
      setEmailUpdateError(err.message || 'Failed to update college login email.')
    } finally {
      setIsUpdatingEmail(false)
    }
  }

  const homeFeaturedCount = useMemo(
    () => profiles.filter((p) => p.showOnHome).length,
    [profiles]
  )

  const spotlightCount = useMemo(
    () => profiles.filter((p) => Number(p.featuredOrder) >= 1 && Number(p.featuredOrder) <= 5).length,
    [profiles]
  )

  const [updatingSpotlightId, setUpdatingSpotlightId] = useState(null)

  const handleChangeFeaturedOrder = async (profile, newOrder) => {
    const collegeId = profile.id || profile.slug || profile._id
    if (!collegeId) return

    const orderNum = Number(newOrder) || 0
    if (orderNum > 0 && profile.profileStatus !== 'published') {
      setHomeToggleNotice('Only published colleges can be featured in the homepage Spotlight section.')
      setTimeout(() => setHomeToggleNotice(''), 3000)
      return
    }

    try {
      setUpdatingSpotlightId(collegeId)
      setHomeToggleNotice('')
      // If another college already holds this slot, clear it locally too via backend
      const existingHolder = orderNum > 0
        ? profiles.find((p) => (p.id || p.slug || p._id) !== collegeId && Number(p.featuredOrder) === orderNum)
        : null
      await handleSaveCollegeEdits(collegeId, { featuredOrder: orderNum })
      if (existingHolder && onUpdateCollege) {
        const oldId = existingHolder.id || existingHolder.slug || existingHolder._id
        await handleSaveCollegeEdits(oldId, { featuredOrder: 0 })
      }
    } catch (err) {
      setHomeToggleNotice(err.message || 'Failed to update spotlight order.')
      setTimeout(() => setHomeToggleNotice(''), 3000)
    } finally {
      setUpdatingSpotlightId(null)
    }
  }

  const handleToggleShowOnHome = async (profile) => {
    const collegeId = profile.id || profile.slug || profile._id
    if (!collegeId) return

    const nextValue = !profile.showOnHome
    if (nextValue && profile.profileStatus !== 'published') {
      setHomeToggleNotice('Only published colleges can be pinned to the homepage.')
      setTimeout(() => setHomeToggleNotice(''), 3000)
      return
    }
    if (nextValue && homeFeaturedCount >= 4) {
      setHomeToggleNotice('Maximum 4 colleges can be shown below the homepage search bar. Untick one first.')
      setTimeout(() => setHomeToggleNotice(''), 3500)
      return
    }

    try {
      setTogglingHomeId(collegeId)
      setHomeToggleNotice('')
      await handleSaveCollegeEdits(collegeId, { showOnHome: nextValue })
    } catch (err) {
      setHomeToggleNotice(err.message || 'Failed to update homepage visibility.')
      setTimeout(() => setHomeToggleNotice(''), 3000)
    } finally {
      setTogglingHomeId(null)
    }
  }

  // Save college edits handler
  const handleSaveCollegeEdits = async (collegeId, updates) => {
    if (onUpdateCollege) {
      await onUpdateCollege(collegeId, updates)
    } else {
      await adminService.updateCollegeProfile(collegeId, updates)
    }
    // Update local reviewing profile if currently open
    if (
      reviewingProfile &&
      (reviewingProfile.id === collegeId ||
        reviewingProfile.slug === collegeId ||
        reviewingProfile._id === collegeId)
    ) {
      setReviewingProfile((prev) => ({ ...prev, ...updates }))
    }
  }

  // Real-time Single Profile Refresher
  const handleOpenReview = async (profile) => {
    setReviewingProfile(profile)
    const collegeId = profile.id || profile.slug || profile._id
    if (collegeId) {
      try {
        setIsRefreshingProfile(true)
        const fresh = await adminService.getProfileById(collegeId)
        if (fresh) {
          setReviewingProfile(fresh)
        }
      } catch (err) {
        console.warn('Real-time single profile fetch error:', err)
      } finally {
        setIsRefreshingProfile(false)
      }
    }
  }

  const handleRefreshCurrentProfile = async () => {
    if (!reviewingProfile) return
    const collegeId = reviewingProfile.id || reviewingProfile.slug || reviewingProfile._id
    if (collegeId) {
      try {
        setIsRefreshingProfile(true)
        const fresh = await adminService.getProfileById(collegeId)
        if (fresh) {
          setReviewingProfile(fresh)
        }
      } catch (err) {
        console.warn('Refresh current profile error:', err)
      } finally {
        setIsRefreshingProfile(false)
      }
    }
  }

  // Filtered Profiles for Queue
  const filteredProfiles = useMemo(() => {
    return profiles.filter((p) => {
      const matchSearch =
        p.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (p.shortName && p.shortName.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (p.stream && p.stream.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (p.city && p.city.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (p.locationContact?.city && p.locationContact.city.toLowerCase().includes(searchQuery.toLowerCase()))

      // If 'all', show all profiles from database
      let matchStatus = false
      if (filterStatus === 'all') {
        matchStatus = true
      } else {
        matchStatus = p.profileStatus === filterStatus
      }

      return matchSearch && matchStatus
    })
  }, [profiles, searchQuery, filterStatus])

  // Counts for Badges
  const counts = useMemo(() => {
    return {
      all: profiles.length,
      under_review: profiles.filter((p) => p.profileStatus === 'under_review').length,
      changes_requested: profiles.filter((p) => p.profileStatus === 'changes_requested').length,
      published: profiles.filter((p) => p.profileStatus === 'published').length,
      draft: profiles.filter((p) => p.profileStatus === 'draft' || !p.profileStatus).length,
      rejected: profiles.filter((p) => p.profileStatus === 'rejected').length,
    }
  }, [profiles])

  // Confirmation Handlers
  const handleConfirmPublish = async () => {
    if (!reviewingProfile) return
    const collegeId = reviewingProfile.id || reviewingProfile.slug || reviewingProfile._id
    setIsProcessing(true)
    try {
      await onApproveAndPublish(collegeId)
      setApprovePublishModalOpen(false)
      setReviewingProfile(null)
    } catch (err) {
      console.error('Failed to approve profile:', err)
      alert(err.message || 'Failed to approve and publish profile. Please try again.')
    } finally {
      setIsProcessing(false)
    }
  }

  const handleConfirmRequestChanges = async () => {
    if (!reviewingProfile) return
    const collegeId = reviewingProfile.id || reviewingProfile.slug || reviewingProfile._id
    if (!feedbackComment.trim()) {
      alert('Please provide specific feedback notes for the college representative.')
      return
    }
    setIsProcessing(true)
    try {
      await onRequestChanges(collegeId, feedbackComment)
      setRequestChangesModalOpen(false)
      setFeedbackComment('')
      setReviewingProfile(null)
    } catch (err) {
      console.error('Failed to request changes:', err)
      alert(err.message || 'Failed to request changes. Please try again.')
    } finally {
      setIsProcessing(false)
    }
  }

  const handleConfirmUnpublish = async () => {
    if (!reviewingProfile) return
    const collegeId = reviewingProfile.id || reviewingProfile.slug || reviewingProfile._id
    setIsProcessing(true)
    try {
      await onUnpublish(collegeId)
      setUnpublishModalOpen(false)
      setReviewingProfile(null)
    } catch (err) {
      console.error('Failed to unpublish profile:', err)
      alert(err.message || 'Failed to unpublish profile. Please try again.')
    } finally {
      setIsProcessing(false)
    }
  }

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <h2 className="font-serif text-xl sm:text-2xl font-bold text-slate-900 flex items-center gap-2.5">
            <span>College Profiles CMS Review</span>
            <span className="text-xs px-2.5 py-0.5 rounded-full bg-[#EBF2FA] text-[#033C8D] font-bold border border-[#033C8D]/20">
              {counts.under_review} Awaiting Approval
            </span>
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Inspect submitted 10-step institutional data across programs, cutoffs, placements, rankings, and true costs before live publishing.
          </p>
        </div>

        {/* Search Box */}
        <div className="relative w-full sm:w-64">
          <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by college name, city..."
            className="w-full pl-9 pr-3 py-2 bg-white border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-1 focus:ring-[#033C8D] shadow-2xs"
          />
        </div>
      </div>

      {/* KPI Overview Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div
          onClick={() => setFilterStatus('under_review')}
          className={`p-3.5 rounded-xl border transition-all cursor-pointer shadow-2xs ${
            filterStatus === 'under_review'
              ? 'bg-[#EBF2FA] border-[#033C8D]/40 text-[#033C8D]'
              : 'bg-white border-slate-200 hover:border-slate-300'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Under Review</span>
            <span className="h-2 w-2 rounded-full bg-[#033C8D]" />
          </div>
          <p className="text-xl font-black text-slate-900 mt-1">{counts.under_review}</p>
          <span className="text-[11px] text-[#033C8D] font-semibold mt-0.5 block">Requires Editorial Audit</span>
        </div>

        <div
          onClick={() => setFilterStatus('published')}
          className={`p-3.5 rounded-xl border transition-all cursor-pointer shadow-2xs ${
            filterStatus === 'published'
              ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
              : 'bg-white border-slate-200 hover:border-slate-300'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Published Live</span>
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
          </div>
          <p className="text-xl font-black text-slate-900 mt-1">{counts.published}</p>
          <span className="text-[11px] text-emerald-600 font-semibold mt-0.5 block">Live in Student Search</span>
        </div>

        <div
          onClick={() => setFilterStatus('changes_requested')}
          className={`p-3.5 rounded-xl border transition-all cursor-pointer shadow-2xs ${
            filterStatus === 'changes_requested'
              ? 'bg-amber-50 border-amber-300 text-amber-800'
              : 'bg-white border-slate-200 hover:border-slate-300'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Changes Requested</span>
            <span className="h-2 w-2 rounded-full bg-amber-500" />
          </div>
          <p className="text-xl font-black text-slate-900 mt-1">{counts.changes_requested}</p>
          <span className="text-[11px] text-amber-700 font-semibold mt-0.5 block">Returned with Notes</span>
        </div>

        <div
          onClick={() => setFilterStatus('all')}
          className={`p-3.5 rounded-xl border transition-all cursor-pointer shadow-2xs ${
            filterStatus === 'all'
              ? 'bg-purple-50 border-purple-300 text-purple-800'
              : 'bg-white border-slate-200 hover:border-slate-300'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Actionable Queue</span>
            <span className="h-2 w-2 rounded-full bg-purple-500" />
          </div>
          <p className="text-xl font-black text-slate-900 mt-1">{counts.all}</p>
          <span className="text-[11px] text-purple-700 font-semibold mt-0.5 block">Total Tracked Profiles</span>
        </div>
      </div>

      {/* Filter Tabs Bar */}
      <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-xl border border-slate-200 overflow-x-auto">
        {[
          { id: 'all', label: 'All Actionable', count: counts.all },
          { id: 'under_review', label: 'Under Review', count: counts.under_review },
          { id: 'changes_requested', label: 'Changes Requested', count: counts.changes_requested },
          { id: 'published', label: 'Published', count: counts.published },
          { id: 'draft', label: 'Draft', count: counts.draft },
          { id: 'rejected', label: 'Rejected', count: counts.rejected },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setFilterStatus(tab.id)}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
              filterStatus === tab.id
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <span>{tab.label}</span>
            <span
              className={`px-1.5 py-0.2 rounded-full text-[10px] font-bold ${
                filterStatus === tab.id
                  ? 'bg-[#033C8D] text-white'
                  : 'bg-slate-200 text-slate-600'
              }`}
            >
              {tab.count}
            </span>
          </button>
        ))}
      </div>

      {/* Home Pinning Notice */}
      {homeToggleNotice && (
        <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl flex items-center gap-2 text-xs font-semibold text-amber-800">
          <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600" />
          <span>{homeToggleNotice}</span>
        </div>
      )}

      {/* Main Review Queue Table */}
      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-2xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead className="bg-slate-50/80 border-b border-slate-200 text-slate-700 font-bold">
              <tr>
                <th className="py-3.5 px-4 min-w-[240px]">Institution Name & Campus</th>
                <th className="py-3.5 px-4 min-w-[140px]">Stream & Ownership</th>
                <th className="py-3.5 px-4 min-w-[100px]">NIRF Rank</th>
                <th className="py-3.5 px-4 min-w-[120px]">Avg Package</th>
                <th className="py-3.5 px-4 min-w-[90px]">Programs</th>
                <th className="py-3.5 px-4 min-w-[100px]">Views</th>
                <th className="py-3.5 px-4 min-w-[110px] text-center">
                  Home ({homeFeaturedCount}/4)
                </th>
                <th className="py-3.5 px-4 min-w-[130px] text-center">
                  Spotlight ({spotlightCount}/5)
                </th>
                <th className="py-3.5 px-4 min-w-[130px]">Status</th>
                <th className="py-3.5 px-4 text-right min-w-[130px]">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredProfiles.map((profile) => {
                const city = profile.locationContact?.city || profile.city || profile.location || 'India'
                const state = profile.locationContact?.state || profile.state || ''
                const nirf = profile.rankings?.nirfRank || profile.nirfRank || 'N/A'
                const avgSalary = profile.placements?.avgPackage || profile.avgPackage || 'Not Specified'
                const coursesCount = profile.coursesOffered?.length || 0

                return (
                  <tr key={profile.id || profile._id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-3">
                        <div className="h-8 w-8 rounded-lg bg-[#033C8D]/10 text-[#033C8D] flex items-center justify-center font-bold text-xs shrink-0 border border-[#033C8D]/20">
                          {profile.shortName?.slice(0, 2).toUpperCase() || 'IN'}
                        </div>
                        <div>
                          <p className="font-bold text-slate-900 text-xs sm:text-sm">{profile.name}</p>
                          <p className="text-[11px] text-slate-500 mt-0.5 flex items-center gap-1">
                            <MapPin className="h-3 w-3 text-slate-400 shrink-0" />
                            <span>{city}{state ? `, ${state}` : ''}</span>
                            <span className="mx-1">•</span>
                            <span className="font-semibold text-slate-700">{profile.shortName}</span>
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="py-3.5 px-4 text-slate-700 capitalize font-medium">
                      <p className="text-slate-900 font-semibold">{profile.stream}</p>
                      <p className="text-[11px] text-slate-400">{profile.ownership || 'Government'}</p>
                    </td>

                    <td className="py-3.5 px-4 font-bold text-[#033C8D]">
                      #{nirf}
                    </td>

                    <td className="py-3.5 px-4 font-bold text-emerald-600">
                      {avgSalary}
                    </td>

                    <td className="py-3.5 px-4 font-semibold text-slate-700">
                      <span className="px-2 py-0.5 rounded-md bg-purple-50 text-purple-700 font-bold border border-purple-200 text-[11px]">
                        {coursesCount} Courses
                      </span>
                    </td>

                    <td className="py-3.5 px-4 font-bold text-slate-800">
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-indigo-50/70 border border-indigo-100 text-[#033C8D] font-extrabold text-[11px]">
                        <Eye className="h-3 w-3 text-[#033C8D]" />
                        <span>{(profile.views || 0).toLocaleString()}</span>
                      </span>
                    </td>

                    <td className="py-3.5 px-4 text-center">
                      {(() => {
                        const cid = profile.id || profile.slug || profile._id
                        const isPinned = Boolean(profile.showOnHome)
                        const isPublished = profile.profileStatus === 'published'
                        const isToggling = togglingHomeId === cid
                        return (
                          <button
                            type="button"
                            disabled={isToggling}
                            onClick={() => handleToggleShowOnHome(profile)}
                            title={
                              !isPublished
                                ? 'Publish college first to show on homepage'
                                : isPinned
                                ? 'Remove from homepage 4 cards'
                                : 'Show in homepage 4 cards below search bar'
                            }
                            className={`inline-flex items-center justify-center h-6 w-6 rounded-md border transition-all cursor-pointer ${
                              isPinned
                                ? 'bg-[#033C8D] border-[#033C8D] text-white shadow-xs'
                                : isPublished
                                ? 'bg-white border-slate-300 text-transparent hover:border-[#033C8D]'
                                : 'bg-slate-100 border-slate-200 text-transparent opacity-50 cursor-not-allowed'
                            }`}
                          >
                            {isToggling ? (
                              <RefreshCw className="h-3.5 w-3.5 animate-spin text-current" />
                            ) : (
                              <CheckCircle2 className={`h-4 w-4 ${isPinned ? 'text-white' : 'text-transparent'}`} />
                            )}
                          </button>
                        )
                      })()}
                    </td>

                    <td className="py-3.5 px-4 text-center">
                      {(() => {
                        const cid = profile.id || profile.slug || profile._id
                        const isPublished = profile.profileStatus === 'published'
                        const currentSlot = Number(profile.featuredOrder) || 0
                        const isUpdating = updatingSpotlightId === cid
                        return (
                          <select
                            disabled={!isPublished || isUpdating}
                            value={currentSlot}
                            onChange={(e) => handleChangeFeaturedOrder(profile, e.target.value)}
                            title={
                              !isPublished
                                ? 'Publish college first to feature in Spotlight'
                                : 'Set position (#1 to #5) in Homepage Featured Spotlight'
                            }
                            className={`px-2 py-1 rounded-lg border text-xs font-bold transition-all cursor-pointer outline-none ${
                              currentSlot > 0
                                ? 'bg-amber-50 border-amber-300 text-amber-800'
                                : isPublished
                                ? 'bg-white border-slate-200 text-slate-600 hover:border-[#033C8D]'
                                : 'bg-slate-100 border-slate-200 text-slate-400 opacity-60 cursor-not-allowed'
                            }`}
                          >
                            <option value={0}>Off</option>
                            <option value={1}>#1 Top</option>
                            <option value={2}>#2</option>
                            <option value={3}>#3</option>
                            <option value={4}>#4</option>
                            <option value={5}>#5</option>
                          </select>
                        )
                      })()}
                    </td>

                    <td className="py-3.5 px-4">
                      <AdminStatusBadge status={profile.profileStatus} />
                    </td>

                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => handleOpenEmailModal(profile)}
                          className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 hover:text-[#033C8D] hover:border-[#033C8D]/40 text-xs font-bold cursor-pointer shadow-2xs inline-flex items-center gap-1.5 transition-all"
                          title={`Change Login Email (${profile.loginEmail || 'Not set'})`}
                        >
                          <Mail className="h-3.5 w-3.5 text-[#033C8D]" />
                          <span>Email</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => setEditingCollege(profile)}
                          className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 hover:text-[#033C8D] hover:border-[#033C8D]/40 text-xs font-bold cursor-pointer shadow-2xs inline-flex items-center gap-1.5 transition-all"
                          title="Edit Institutional Details"
                        >
                          <Edit3 className="h-3.5 w-3.5 text-[#033C8D]" />
                          <span>Edit</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleOpenReview(profile)}
                          className="btn bg-[#033C8D] hover:bg-[#022B66] text-white btn-sm text-xs font-bold cursor-pointer shadow-2xs inline-flex items-center gap-1.5"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          <span>Inspect</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                )
              })}

              {filteredProfiles.length === 0 && (
                <tr>
                  <td colSpan={9} className="py-12 text-center text-xs text-slate-400 space-y-2">
                    <FileCheck className="h-9 w-9 text-slate-300 mx-auto" />
                    <p className="font-bold text-slate-800 text-sm">No Institutional Profiles in this Filter</p>
                    <p className="text-slate-500 max-w-sm mx-auto">
                      Colleges that submit their complete 10-step institutional CMS profile will appear here with full verification controls.
                    </p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ================= FULL-SCREEN / EXPANSIVE REVIEW STUDIO ================= */}
      {reviewingProfile && (
        <ErrorBoundary onReset={() => setReviewingProfile(null)}>
          <CollegeReviewStudio
            profile={reviewingProfile}
            onClose={() => setReviewingProfile(null)}
            onApproveAndPublish={() => setApprovePublishModalOpen(true)}
            onRequestChanges={() => setRequestChangesModalOpen(true)}
            onUnpublish={() => setUnpublishModalOpen(true)}
            onRefreshProfile={handleRefreshCurrentProfile}
            onEditCollege={(col) => setEditingCollege(col || reviewingProfile)}
            isRefreshing={isRefreshingProfile}
          />
        </ErrorBoundary>
      )}

      {/* ================= MODALS ================= */}

      {/* 1. Approve & Publish Live Confirmation Modal */}
      <AdminModal
        isOpen={approvePublishModalOpen}
        onClose={() => setApprovePublishModalOpen(false)}
        onConfirm={handleConfirmPublish}
        title="Approve & Publish College Profile Live"
        description={`Validate and publish ${reviewingProfile?.name} to VidyaScope student discovery platform.`}
        confirmText="Approve & Publish Live"
        type="success"
        isLoading={isProcessing}
      >
        <div className="space-y-3 text-xs text-slate-600">
          <p>
            By publishing this profile, all 10 verified sections (Courses, Cutoffs, Placements, Rankings, Facilities, and Fee Structure) will instantly become searchable and live on VidyaScope website for thousands of prospective students.
          </p>
          <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-[11px] font-semibold">
            ✓ College representative will be notified that their profile has been officially approved and published.
          </div>
        </div>
      </AdminModal>

      {/* 2. Request Changes Modal with Custom Feedback */}
      <AdminModal
        isOpen={requestChangesModalOpen}
        onClose={() => setRequestChangesModalOpen(false)}
        onConfirm={handleConfirmRequestChanges}
        title="Request Institutional Profile Revisions"
        description={`Send specific verification feedback notes to ${reviewingProfile?.name}.`}
        confirmText="Send Revision Feedback"
        type="warning"
        isLoading={isProcessing}
      >
        <div className="space-y-2.5">
          <label className="block text-xs font-bold text-slate-800">
            Specific Changes Required by Editorial Council:
          </label>
          <textarea
            rows={4}
            value={feedbackComment}
            onChange={(e) => setFeedbackComment(e.target.value)}
            placeholder="e.g. Please upload latest 2025 NIRF certificate and verify General closing cutoffs for Computer Science..."
            className="w-full text-xs font-medium text-slate-900 border border-slate-300 rounded-xl p-3 focus:outline-none focus:ring-1 focus:ring-[#033C8D] shadow-2xs leading-relaxed"
          />
          <p className="text-[11px] text-slate-500">
            The profile will be unlocked for the college representative to make corrections and re-submit for approval.
          </p>
        </div>
      </AdminModal>

      {/* 3. Unpublish Profile Modal */}
      <AdminModal
        isOpen={unpublishModalOpen}
        onClose={() => setUnpublishModalOpen(false)}
        onConfirm={handleConfirmUnpublish}
        title="Unpublish Institutional Profile"
        description={`Withdraw ${reviewingProfile?.name} from live public search.`}
        confirmText="Unpublish Profile"
        type="danger"
        isLoading={isProcessing}
      >
        <p className="text-slate-600 text-xs">
          The institutional profile will be reverted to draft mode and immediately hidden from student search queries until re-approved.
        </p>
      </AdminModal>

      {/* 4. Comprehensive Admin College Details Editor Modal */}
      <AdminCollegeEditModal
        isOpen={!!editingCollege}
        college={editingCollege}
        onClose={() => setEditingCollege(null)}
        onSave={handleSaveCollegeEdits}
      />

      {/* 5. Change College Login Email Modal */}
      <AdminModal
        isOpen={!!emailModalCollege}
        onClose={() => setEmailModalCollege(null)}
        onConfirm={handleSaveLoginEmail}
        title="Change College Login Email"
        description={`Update the portal login email for ${emailModalCollege?.name || ''}.`}
        confirmText="Save New Email"
        type="primary"
        isLoading={isUpdatingEmail}
      >
        <div className="space-y-3">
          {emailModalCollege?.loginEmail && (
            <p className="text-xs text-slate-500">
              Current login email:{' '}
              <strong className="text-slate-800">{emailModalCollege.loginEmail}</strong>
            </p>
          )}
          <div>
            <label className="block text-xs font-bold text-slate-800 mb-1.5">
              New Login Email Address
            </label>
            <input
              type="email"
              value={newLoginEmail}
              onChange={(e) => setNewLoginEmail(e.target.value)}
              placeholder="registrar@institution.edu.in"
              className="w-full text-xs font-medium text-slate-900 border border-slate-300 rounded-xl p-3 focus:outline-none focus:ring-1 focus:ring-[#033C8D] shadow-2xs"
            />
          </div>
          {emailUpdateError && (
            <p className="text-xs font-semibold text-rose-600">{emailUpdateError}</p>
          )}
          <p className="text-[11px] text-slate-500">
            After saving, the college representative must log in using this new email address.
          </p>
        </div>
      </AdminModal>

    </div>
  )
}

export default CollegeProfilesReviewPage
