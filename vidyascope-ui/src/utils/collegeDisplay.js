/**
 * Display helpers for college metrics:
 * - Never fabricate fake ratings when reviewsCount is 0
 * - Never display NIRF #0 or 0% placement
 * - Render NIRF rank bands like "101-150" as "NIRF 101-150" (not "NIRF #101")
 * - Use each college's real feesPeriod instead of hardcoded "4 Years"
 */

export const formatNirfBadge = (nirfRank) => {
  if (nirfRank == null) return null
  const str = String(nirfRank).trim().replace('–', '-')
  if (!str || str === '0') return null
  if (/[-+]/.test(str)) {
    return `NIRF ${str}`
  }
  const num = Number(str)
  if (Number.isFinite(num) && num <= 0) return null
  return `NIRF #${str}`
}

export const hasValidRating = (college) => {
  if (!college) return false
  const reviews = Number(college.reviewsCount)
  const rating = Number(college.rating)
  return Number.isFinite(reviews) && reviews > 0 && Number.isFinite(rating) && rating > 0
}

export const getPlacementPercent = (college) => {
  if (!college) return 0
  const raw = college.placementPercent ?? college.placements?.placementRate
  const num = Number(raw)
  return Number.isFinite(num) && num > 0 ? num : 0
}

export const getCleanMetric = (val) => {
  if (val == null) return ''
  const str = String(val).trim()
  if (!str || str === '0' || /^(n\/?a|not\s*available|not\s*confirmed|none|null|-+)$/i.test(str)) return ''
  return str
}

export const formatFeesLabel = (feesPeriod) => {
  const clean = getCleanMetric(feesPeriod)
  return clean ? `Total Fees (${clean})` : 'Total Fees'
}
