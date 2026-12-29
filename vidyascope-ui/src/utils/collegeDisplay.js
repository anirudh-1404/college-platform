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

export const formatNaacBadge = (naacGrade) => {
  const clean = getCleanMetric(naacGrade)
  if (!clean) return null
  // Extract actual NAAC letter grade (e.g. "Grade A (Cycle 2)" -> "NAAC A", "A++ (3.88 CGPA)" -> "NAAC A++")
  const gradeMatch = clean.match(/\b(A\+\+|A\+|A|B\+\+|B\+|B|C)\b/i)
  if (gradeMatch) {
    return `NAAC ${gradeMatch[1].toUpperCase()}`
  }
  if (/ugc/i.test(clean)) return 'UGC'
  if (/aicte/i.test(clean)) return 'AICTE'
  return clean.split('(')[0].trim().slice(0, 14) || null
}

/**
 * Returns true only when a college has a real campus photo (excluding empty URLs
 * and auto-generated Cloudinary text/colorize "Campus photo coming soon" banners).
 */
export const hasRealCollegeImage = (college) => {
  const url = String(college?.image || '').trim()
  if (!url) return false
  if (/e_colorize:|l_text:|coming[%20_+ -]*soon|placeholder/i.test(url)) return false
  return true
}
