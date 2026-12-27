import React from 'react'
import { motion } from 'framer-motion'
import { MapPin, Star, TrendingUp, Heart, ArrowUpRight } from 'lucide-react'
import {
  formatNirfBadge,
  hasValidRating,
  getPlacementPercent,
  getCleanMetric,
  formatFeesLabel,
} from '../utils/collegeDisplay'

const CollegeCard = ({
  college,
  viewMode = 'list',
  isCompared,
  onToggleCompare,
  onSelectCollege,
  isShortlisted = false,
  onToggleShortlist,
}) => {
  const isGrid = viewMode === 'grid'
  const nirfBadge = formatNirfBadge(college.nirfRank)
  const showRating = hasValidRating(college)
  const placementPercent = getPlacementPercent(college)
  const avgPackage = getCleanMetric(college.avgPackage)
  const totalFees = getCleanMetric(college.totalFees)
  const highestPackage = getCleanMetric(college.highestPackage)
  const feesLabel = formatFeesLabel(college.feesPeriod)

  return (
    <motion.div
      whileHover={{ y: -4 }}
      transition={{ duration: 0.2 }}
      className={`group bg-white border border-slate-200/95 hover:border-[#033C8D]/45 rounded-2xl shadow-[0_2px_12px_-4px_rgba(15,23,42,0.06)] hover:shadow-[0_14px_30px_-12px_rgba(3,60,141,0.16)] transition-all duration-200 overflow-hidden flex p-3.5 gap-4 ${
        isGrid ? 'flex-col' : 'flex-col sm:flex-row'
      }`}
    >
      {/* Framed Campus Thumbnail */}
      <div
        className={`relative overflow-hidden bg-slate-100 rounded-xl flex-shrink-0 cursor-pointer ${
          isGrid ? 'w-full h-44' : 'w-full sm:w-56 h-44 sm:h-auto'
        }`}
        onClick={() => onSelectCollege && onSelectCollege(college.id)}
      >
        <img
          src={college.image}
          alt={college.name}
          loading="lazy"
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/45 via-transparent to-black/10 pointer-events-none" />

        {/* Top-Left Amber Rank Badge */}
        {nirfBadge && (
          <div className="absolute top-2.5 left-2.5 z-10">
            <span className="px-2.5 py-0.5 rounded-lg bg-[#F59E0B] text-slate-950 text-[10px] font-extrabold uppercase shadow-xs">
              {nirfBadge}
            </span>
          </div>
        )}

        {/* Bottom-Left Ownership Pill */}
        {college.ownership && (
          <div className="absolute bottom-2.5 left-2.5 z-10">
            <span className="px-2.5 py-0.5 rounded-full bg-white/95 text-slate-900 text-[10px] font-bold shadow-xs">
              {college.ownership}
            </span>
          </div>
        )}

        {/* Shortlist Button */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation()
            onToggleShortlist && onToggleShortlist(college.id)
          }}
          className={`absolute top-2.5 right-2.5 p-2 rounded-full transition-all z-10 cursor-pointer shadow-sm ${
            isShortlisted
              ? 'bg-rose-500 text-white'
              : 'bg-white/90 text-slate-700 hover:bg-rose-500 hover:text-white'
          }`}
          title={isShortlisted ? 'Remove from Saved' : 'Save College'}
        >
          <Heart className={`h-3.5 w-3.5 ${isShortlisted ? 'fill-white' : ''}`} />
        </button>
      </div>

      {/* Content Body */}
      <div className="flex-1 py-0.5 px-1 flex flex-col justify-between gap-3 min-w-0">
        <div>
          {/* Header Row */}
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <h3
                onClick={() => onSelectCollege && onSelectCollege(college.id)}
                className="font-bold text-base sm:text-lg text-slate-950 hover:text-[#033C8D] transition-colors cursor-pointer line-clamp-1"
              >
                {college.name}
              </h3>
              <p className="flex items-center gap-1.5 text-xs text-slate-500 font-medium mt-1 truncate">
                <MapPin className="h-3.5 w-3.5 text-slate-400 flex-shrink-0" />
                <span className="truncate">{college.location}</span>
                {college.establishmentYear && (
                  <>
                    <span>•</span>
                    <span className="shrink-0">Est. {college.establishmentYear}</span>
                  </>
                )}
              </p>
            </div>

            {/* Rating (hidden when no reviews) */}
            {showRating && (
              <div className="flex items-center gap-1 px-2.5 py-1 bg-amber-50 border border-amber-200/80 rounded-lg flex-shrink-0 text-xs font-bold text-amber-900">
                <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                <span>{college.rating}</span>
              </div>
            )}
          </div>

          {/* Exam & Placement Pills */}
          <div className="flex flex-wrap items-center gap-1.5 mt-2.5">
            {college.examAccepted &&
              college.examAccepted.slice(0, 3).map((exam) => (
                <span
                  key={exam}
                  className="px-2.5 py-0.5 rounded-md bg-slate-50 border border-slate-200/80 text-slate-600 text-[11px] font-medium"
                >
                  {exam}
                </span>
              ))}
            {placementPercent > 0 && (
              <span className="px-2.5 py-0.5 rounded-md bg-emerald-50 border border-emerald-200/80 text-emerald-700 text-[11px] font-semibold flex items-center gap-1">
                <TrendingUp className="h-3 w-3" />
                <span>{placementPercent}% Placement</span>
              </span>
            )}
          </div>
        </div>

        {/* Clean Bordered Stats Row (only real values) */}
        {(avgPackage || totalFees || highestPackage) && (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 bg-slate-50/80 p-3 rounded-xl border border-slate-200/70 text-xs">
            {avgPackage && (
              <div>
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">
                  Avg Package
                </span>
                <span className="font-extrabold text-emerald-700">{avgPackage}</span>
              </div>
            )}

            {totalFees && (
              <div className={avgPackage ? 'border-l border-slate-200 pl-2 sm:pl-3' : ''}>
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">
                  {feesLabel}
                </span>
                <span className="font-extrabold text-slate-900">{totalFees}</span>
              </div>
            )}

            {highestPackage && (
              <div className="col-span-2 sm:col-span-1 border-t sm:border-t-0 sm:border-l border-slate-200 pt-1.5 sm:pt-0 pl-0 sm:pl-3">
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">
                  Highest Offer
                </span>
                <span className="font-extrabold text-[#033C8D]">{highestPackage}</span>
              </div>
            )}
          </div>
        )}

        {/* Editorial Bottom Actions Row */}
        <div className="flex items-center justify-between gap-3 pt-2.5 border-t border-slate-100 text-xs">
          <label className="flex items-center gap-1.5 font-semibold text-slate-600 cursor-pointer hover:text-slate-900 select-none">
            <input
              type="checkbox"
              checked={isCompared}
              onChange={() => onToggleCompare && onToggleCompare(college)}
              className="w-3.5 h-3.5 rounded text-[#033C8D] border-slate-300 focus:ring-[#033C8D] accent-[#033C8D] cursor-pointer"
            />
            <span>Compare</span>
          </label>

          <button
            type="button"
            onClick={() => onSelectCollege && onSelectCollege(college.id)}
            className="inline-flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-wider text-slate-900 hover:text-[#033C8D] transition-colors cursor-pointer"
          >
            <span>Know More</span>
            <span className="w-7 h-7 rounded-full bg-[#F59E0B]/20 group-hover:bg-[#033C8D] text-[#033C8D] group-hover:text-white flex items-center justify-center transition-colors">
              <ArrowUpRight className="h-3.5 w-3.5" />
            </span>
          </button>
        </div>
      </div>
    </motion.div>
  )
}

export default CollegeCard
