import mongoose from "mongoose";
import { College } from "../models/College.js";
import { CareerGuide } from "../models/CareerGuide.js";
import { Exam } from "../models/Exam.js";
import { Inquiry } from "../models/Inquiry.js";
import { LiveIntel } from "../models/LiveIntel.js";
import { Blog } from "../models/Blog.js";
import { TrafficLog } from "../models/TrafficLog.js";
import { sendInquiryNotificationEmail } from "../utils/emailService.js";

// Helpers: Clean formatting without fabricating fake ratings, NIRF ranks, placements, or fee periods
const extractNirfBandFromExtras = (c, numericRank) => {
  const bandRegex = /\b(\d+\s*[-–]\s*\d+|\d+\+)\b/;
  // 1. Check rankings.nirfCategory / nirfCategory (e.g. "University (101-150 band)")
  const catTexts = [c.rankings?.nirfCategory, c.nirfCategory].filter(Boolean);
  for (const catText of catTexts) {
    const match = String(catText).match(bandRegex);
    if (match) {
      return match[1].replace(/\s+/g, "").replace("–", "-");
    }
  }
  // 2. Check otherRankings / additionalRankings for NIRF band
  const extras = [
    ...(Array.isArray(c.rankings?.otherRankings) ? c.rankings.otherRankings : []),
    ...(Array.isArray(c.additionalRankings) ? c.additionalRankings : []),
  ];
  for (const entry of extras) {
    const text =
      typeof entry === "string"
        ? entry
        : entry && typeof entry === "object"
        ? `${entry.agency || ""} ${entry.rank || ""} ${entry.category || ""}`
        : "";
    if (!/nirf/i.test(text)) continue;
    const match = text.match(bandRegex);
    if (match) {
      const normalized = match[1].replace(/\s+/g, "").replace("–", "-");
      if (!numericRank || normalized.startsWith(`${numericRank}-`) || normalized.startsWith(`${numericRank}+`)) {
        return normalized;
      }
    }
  }
  return null;
};

const resolveNirfRank = (c) => {
  const explicitBand = [
    c.rankings?.nirfRankBand,
    c.rankings?.nirfBand,
    c.nirfRankBand,
    c.nirfBand,
  ]
    .map((v) => (v == null ? "" : String(v).trim()))
    .find((v) => v && v !== "0");
  if (explicitBand) return explicitBand.replace("–", "-");

  const raw = c.rankings?.nirfRank ?? c.nirfRank;
  if (raw == null || raw === "") {
    return extractNirfBandFromExtras(c, null);
  }

  if (typeof raw === "string") {
    const trimmed = raw.trim().replace("–", "-");
    if (!trimmed || trimmed === "0") return extractNirfBandFromExtras(c, null);
    if (/[-+]/.test(trimmed)) return trimmed;
    const parsed = Number(trimmed);
    if (!Number.isFinite(parsed) || parsed <= 0) return extractNirfBandFromExtras(c, null);
    return extractNirfBandFromExtras(c, parsed) || parsed;
  }

  const num = Number(raw);
  if (!Number.isFinite(num) || num <= 0) return extractNirfBandFromExtras(c, null);
  return extractNirfBandFromExtras(c, num) || num;
};

const nirfSortKey = (nirfRank) => {
  if (nirfRank == null || nirfRank === "" || nirfRank === 0) return Number.MAX_SAFE_INTEGER;
  const match = String(nirfRank).match(/\d+/);
  const num = match ? Number(match[0]) : NaN;
  return Number.isFinite(num) && num > 0 ? num : Number.MAX_SAFE_INTEGER;
};

const resolvePlacementPercent = (c) => {
  const raw = c.placements?.placementRate ?? c.placementPercent;
  const num = Number(raw);
  return Number.isFinite(num) && num > 0 ? num : 0;
};

const resolveCleanText = (val) => {
  if (val == null) return "";
  const s = String(val).trim();
  if (!s || s === "0" || /^n\/?a$/i.test(s)) return "";
  return s;
};

const resolveRatingAndReviews = (c) => {
  const reviewsCount = Number(c.reviewsCount) > 0 ? Number(c.reviewsCount) : 0;
  const rawRating = Number(c.rating);
  const rating = reviewsCount > 0 && Number.isFinite(rawRating) && rawRating > 0 ? rawRating : null;
  return { rating, reviewsCount };
};

const resolveFeesPeriod = (c) => {
  const direct = resolveCleanText(c.feesPeriod);
  if (direct) return direct;
  const courseDuration = resolveCleanText(c.coursesOffered?.[0]?.duration);
  return courseDuration || "";
};

const resolveTotalFees = (c) => {
  return resolveCleanText(c.totalFees) || resolveCleanText(c.coursesOffered?.[0]?.fee) || "";
};

// 1. GET ALL PUBLISHED COLLEGES (With Search & Filter Query Support)
export const getPublicColleges = async (req, res) => {
  try {
    const { stream, query, location, sort, minPackage, maxFees, ownership } = req.query;

    const filter = { profileStatus: "published" };

    if (stream && stream !== "all") {
      filter.stream = stream.toLowerCase();
    }

    if (ownership && ownership !== "all") {
      filter.ownership = new RegExp(ownership, "i");
    }

    if (location && location !== "all") {
      filter.$or = [
        { "locationContact.city": new RegExp(location, "i") },
        { "locationContact.state": new RegExp(location, "i") },
      ];
    }

    if (query && query.trim() !== "") {
      const regex = new RegExp(query.trim(), "i");
      filter.$or = [
        { name: regex },
        { shortName: regex },
        { "locationContact.city": regex },
        { "locationContact.state": regex },
        { "coursesOffered.name": regex },
      ];
    }

    const colleges = await College.find(filter).sort({ updatedAt: -1 });

    // Map to clean format for public frontend consumption
    const formatted = colleges.map((c) => {
      const nirfRank = resolveNirfRank(c);
      const { rating, reviewsCount } = resolveRatingAndReviews(c);
      const placementPercent = resolvePlacementPercent(c);
      const avgPackage = resolveCleanText(c.placements?.avgPackage) || resolveCleanText(c.avgPackage);
      const highestPackage = resolveCleanText(c.placements?.highestDomestic) || resolveCleanText(c.highestPackage);
      const totalFees = resolveTotalFees(c);
      const feesPeriod = resolveFeesPeriod(c);

      return {
        id: c.slug || c._id,
        slug: c.slug,
        name: c.name,
        shortName: c.shortName || c.name,
        stream: c.stream,
        ownership: c.ownership,
        establishmentYear: c.establishmentYear,
        campusArea: c.campusArea,
        description: c.description,
        logo: c.logo,
        image: c.image,
        location: `${c.locationContact?.city || ""}${c.locationContact?.city && c.locationContact?.state ? ", " : ""}${c.locationContact?.state || "India"}`,
        locationContact: c.locationContact,
        nirfRank,
        nirfCategory: resolveCleanText(c.rankings?.nirfCategory || c.nirfCategory).replace(/\s*\([^)]*band[^)]*\)/i, "").trim(),
        naacGrade: resolveCleanText(c.rankings?.naacGrade) || resolveCleanText(c.naacGrade),
        rating,
        reviewsCount,
        avgPackage,
        highestPackage,
        totalFees,
        feesPeriod,
        examAccepted: c.examAccepted?.length ? c.examAccepted : (c.admissions?.examAccepted || []),
        placementPercent,
        facilities: c.facilities || [],
        coursesOffered: c.coursesOffered || [],
        admissionCutoffs: c.admissionCutoffs || [],
        placements: c.placements,
        hiddenCosts: c.hiddenCosts,
        gallery: c.gallery,
        prosAndCons: c.prosAndCons,
        similarColleges: c.similarColleges,
        snapshot: c.snapshot,
        showOnHome: Boolean(c.showOnHome),
        featuredOrder: Number(c.featuredOrder) || 0,
        seoTitle: resolveCleanText(c.seoTitle),
        metaDescription: resolveCleanText(c.metaDescription),
      };
    });

    // Clean JS sort so unranked (null/0) colleges don't sort ahead of NIRF #1
    if (sort === "rating") {
      formatted.sort((a, b) => (b.rating || 0) - (a.rating || 0));
    } else if (sort === "nirf") {
      formatted.sort((a, b) => {
        if (a.showOnHome !== b.showOnHome) return a.showOnHome ? -1 : 1;
        return nirfSortKey(a.nirfRank) - nirfSortKey(b.nirfRank);
      });
    } else {
      formatted.sort((a, b) => nirfSortKey(a.nirfRank) - nirfSortKey(b.nirfRank));
    }

    return res.status(200).json({
      success: true,
      count: formatted.length,
      colleges: formatted,
    });
  } catch (error) {
    console.error("getPublicColleges error:", error);
    return res.status(500).json({ success: false, message: "Failed to fetch published colleges." });
  }
};

// 2. GET SINGLE COLLEGE DETAIL
export const getPublicCollegeDetail = async (req, res) => {
  try {
    const { id } = req.params;

    let college = await College.findOne({ slug: id });
    if (!college && mongoose.Types.ObjectId.isValid(id)) {
      college = await College.findById(id);
    }

    if (!college) {
      return res.status(404).json({ success: false, message: "College not found or not yet published." });
    }

    const nirfRank = resolveNirfRank(college);
    const { rating, reviewsCount } = resolveRatingAndReviews(college);
    const placementPercent = resolvePlacementPercent(college);
    const avgPackage = resolveCleanText(college.placements?.avgPackage) || resolveCleanText(college.avgPackage);
    const highestPackage = resolveCleanText(college.placements?.highestDomestic) || resolveCleanText(college.highestPackage);
    const totalFees = resolveTotalFees(college);
    const feesPeriod = resolveFeesPeriod(college);

    const formatted = {
      id: college.slug || college._id,
      slug: college.slug,
      name: college.name,
      shortName: college.shortName || college.name,
      stream: college.stream,
      ownership: college.ownership,
      establishmentYear: college.establishmentYear,
      campusArea: college.campusArea,
      description: college.description,
      logo: college.logo,
      image: college.image,
      location: `${college.locationContact?.city || ""}${college.locationContact?.city && college.locationContact?.state ? ", " : ""}${college.locationContact?.state || "India"}`,
      locationContact: college.locationContact,
      nirfRank,
      nirfCategory: resolveCleanText(college.rankings?.nirfCategory || college.nirfCategory).replace(/\s*\([^)]*band[^)]*\)/i, "").trim(),
      naacGrade: resolveCleanText(college.rankings?.naacGrade) || resolveCleanText(college.naacGrade),
      rating,
      reviewsCount,
      avgPackage,
      highestPackage,
      totalFees,
      feesPeriod,
      examAccepted: college.examAccepted?.length ? college.examAccepted : (college.admissions?.examAccepted || []),
      placementPercent,
      facilities: college.facilities || [],
      coursesOffered: college.coursesOffered || [],
      admissions: college.admissions,
      admissionStatus: college.admissionStatus || college.admissions?.status || "Admissions Open",
      academicYear: college.academicYear || "2026 - 2027",
      applicationStartDate: college.applicationStartDate || college.admissions?.applicationStart || "",
      applicationEndDate: college.applicationEndDate || college.admissions?.applicationEnd || "",
      admissionPortalUrl: college.admissionPortalUrl || "",
      admissionOverview: college.admissionOverview || "",
      admissionProcessSteps: college.admissionProcessSteps || [],
      admissionCutoffs: college.admissionCutoffs || [],
      placements: college.placements,
      rankings: college.rankings,
      hostelDetails: college.hostelDetails || {},
      hiddenCosts: college.hiddenCosts,
      gallery: college.gallery,
      prosAndCons: college.prosAndCons,
      similarColleges: college.similarColleges,
      snapshot: college.snapshot,
      showOnHome: Boolean(college.showOnHome),
      featuredOrder: Number(college.featuredOrder) || 0,
      seoTitle: resolveCleanText(college.seoTitle),
      metaDescription: resolveCleanText(college.metaDescription),
      views: (college.views || 0) + 1,
    };

    // Increment college views count asynchronously
    College.findByIdAndUpdate(college._id, { $inc: { views: 1 } }).catch(() => {});

    return res.status(200).json({ success: true, college: formatted });
  } catch (error) {
    console.error("getPublicCollegeDetail error:", error);
    return res.status(500).json({ success: false, message: "Failed to fetch college details." });
  }
};

// 3. GET DYNAMIC COURSES & EXAMS DIRECTORY
export const getPublicCourses = async (req, res) => {
  try {
    const colleges = await College.find({ profileStatus: "published" });

    const allCourses = [];
    colleges.forEach((c) => {
      (c.coursesOffered || []).forEach((crs) => {
        allCourses.push({
          ...crs.toObject(),
          collegeName: c.name,
          collegeSlug: c.slug,
          nirfRank: c.rankings?.nirfRank,
        });
      });
    });

    return res.status(200).json({ success: true, count: allCourses.length, courses: allCourses });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Failed to fetch courses directory." });
  }
};

// 4. GET PUBLIC CAREER GUIDES (Roadmaps)
export const getPublicCareerGuides = async (req, res) => {
  try {
    const { category, query } = req.query;
    const filter = { published: true };

    if (category && category !== "all" && category !== "All Disciplines") {
      filter.category = category;
    }

    if (query && query.trim() !== "") {
      const regex = new RegExp(query.trim(), "i");
      filter.$or = [
        { title: regex },
        { shortDescription: regex },
        { summary: regex },
        { badge: regex },
        { requiredDegrees: regex },
        { targetExams: regex },
      ];
    }

    const guides = await CareerGuide.find(filter).sort({ createdAt: -1 });

    const formatted = guides.map((g) => ({
      id: g.slug || g._id,
      _id: g._id,
      slug: g.slug,
      title: g.title,
      category: g.category,
      badge: g.badge || g.category,
      image: g.image || "https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=800&q=80",
      readTime: g.readTime || "5 min read",
      author: g.author || "VidyaScope Editorial Team",
      summary: g.summary || g.shortDescription || "",
      shortDescription: g.shortDescription || g.summary || "",
      averageSalary: g.averageSalary,
      eligibility: g.eligibility,
      requiredDegrees: g.requiredDegrees || [],
      targetExams: g.targetExams || [],
      topRecruiters: g.topRecruiters || [],
      roadmapSteps: g.roadmapSteps || [],
      content: g.content || "",
      published: g.published,
      date: g.createdAt
        ? new Date(g.createdAt).toLocaleDateString("en-US", {
            month: "short",
            day: "2-digit",
            year: "numeric",
          })
        : "Aug 2026",
      createdAt: g.createdAt,
    }));

    return res.status(200).json({
      success: true,
      count: formatted.length,
      guides: formatted,
    });
  } catch (error) {
    console.error("getPublicCareerGuides error:", error);
    return res.status(500).json({ success: false, message: "Failed to fetch career roadmaps." });
  }
};

// 5. GET SINGLE PUBLIC CAREER GUIDE DETAIL
export const getPublicCareerGuideDetail = async (req, res) => {
  try {
    const { slugOrId } = req.params;

    let guide = await CareerGuide.findOne({ slug: slugOrId, published: true });
    if (!guide && slugOrId.match(/^[0-9a-fA-F]{24}$/)) {
      guide = await CareerGuide.findById(slugOrId);
    }

    if (!guide || !guide.published) {
      return res.status(404).json({ success: false, message: "Career roadmap not found." });
    }

    return res.status(200).json({
      success: true,
      guide: {
        id: guide.slug || guide._id,
        _id: guide._id,
        slug: guide.slug,
        title: guide.title,
        category: guide.category,
        badge: guide.badge || guide.category,
        image: guide.image || "https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=800&q=80",
        readTime: guide.readTime || "5 min read",
        author: guide.author || "VidyaScope Editorial Team",
        summary: guide.summary || guide.shortDescription || "",
        shortDescription: guide.shortDescription || guide.summary || "",
        averageSalary: guide.averageSalary,
        eligibility: guide.eligibility,
        requiredDegrees: guide.requiredDegrees || [],
        targetExams: guide.targetExams || [],
        topRecruiters: guide.topRecruiters || [],
        roadmapSteps: guide.roadmapSteps || [],
        content: guide.content || "",
        published: guide.published,
        date: guide.createdAt
          ? new Date(guide.createdAt).toLocaleDateString("en-US", {
              month: "short",
              day: "2-digit",
              year: "numeric",
            })
          : "Aug 2026",
        createdAt: guide.createdAt,
      },
    });
  } catch (error) {
    console.error("getPublicCareerGuideDetail error:", error);
    return res.status(500).json({ success: false, message: "Failed to fetch career roadmap." });
  }
};

// 6. GET PUBLIC ENTRANCE EXAMS (With Category & Search Filter)
export const getPublicExams = async (req, res) => {
  try {
    const { category, query } = req.query;
    const filter = { published: true };

    if (category && category !== "all") {
      filter.category = category.toLowerCase();
    }

    if (query && query.trim() !== "") {
      const regex = new RegExp(query.trim(), "i");
      filter.$or = [
        { name: regex },
        { shortName: regex },
        { conductingBody: regex },
        { eligibility: regex },
      ];
    }

    const exams = await Exam.find(filter).sort({ createdAt: -1 });

    const formatted = exams.map((e) => ({
      id: e.slug || e._id,
      slug: e.slug,
      name: e.name,
      shortName: e.shortName,
      category: e.category,
      conductingBody: e.conductingBody,
      level: e.level,
      mode: e.mode,
      frequency: e.frequency,
      duration: e.duration,
      totalMarks: e.totalMarks,
      eligibility: e.eligibility,
      examDates: e.examDates,
      targetCollegesCount: e.targetCollegesCount,
      overview: e.overview,
      syllabusHighlights: e.syllabusHighlights || [],
      published: e.published,
      createdAt: e.createdAt,
    }));

    return res.status(200).json({
      success: true,
      count: formatted.length,
      exams: formatted,
    });
  } catch (error) {
    console.error("getPublicExams error:", error);
    return res.status(500).json({ success: false, message: "Failed to fetch entrance exams." });
  }
};

// 7. GET SINGLE PUBLIC EXAM DETAIL
export const getPublicExamDetail = async (req, res) => {
  try {
    const { slugOrId } = req.params;

    let exam = await Exam.findOne({ slug: slugOrId, published: true });
    if (!exam) {
      exam = await Exam.findById(slugOrId);
    }

    if (!exam || !exam.published) {
      return res.status(404).json({ success: false, message: "Entrance exam not found." });
    }

    return res.status(200).json({
      success: true,
      exam: {
        id: exam.slug || exam._id,
        slug: exam.slug,
        name: exam.name,
        shortName: exam.shortName,
        category: exam.category,
        conductingBody: exam.conductingBody,
        level: exam.level,
        mode: exam.mode,
        frequency: exam.frequency,
        duration: exam.duration,
        totalMarks: exam.totalMarks,
        eligibility: exam.eligibility,
        examDates: exam.examDates,
        targetCollegesCount: exam.targetCollegesCount,
        overview: exam.overview,
        syllabusHighlights: exam.syllabusHighlights || [],
        published: exam.published,
        createdAt: exam.createdAt,
      },
    });
  } catch (error) {
    console.error("getPublicExamDetail error:", error);
    return res.status(500).json({ success: false, message: "Failed to fetch entrance exam." });
  }
};

// 6. CREATE PUBLIC INQUIRY / COUNSELING REQUEST
export const createPublicInquiry = async (req, res) => {
  try {
    const {
      studentName,
      name,
      email,
      phone,
      stream,
      targetScore,
      preferredLocation,
      budgetRange,
      admissionYear,
      targetYear,
      notes,
      collegeId,
      collegeName,
      source,
    } = req.body;

    const resolvedName = (studentName || name || "").trim();
    const resolvedPhone = (phone || "").trim();

    if (!resolvedName) {
      return res.status(400).json({ success: false, message: "Student name is required." });
    }

    if (!resolvedPhone) {
      return res.status(400).json({ success: false, message: "Contact phone number is required." });
    }

    let resolvedCollegeName = (collegeName || "").trim() || null;
    let resolvedCollegeId = (collegeId || "").toString().trim() || null;

    if (resolvedCollegeId && !resolvedCollegeName) {
      try {
        const idFilter = mongoose.Types.ObjectId.isValid(resolvedCollegeId)
          ? [{ _id: resolvedCollegeId }, { slug: resolvedCollegeId }]
          : [{ slug: resolvedCollegeId }];
        const found = await College.findOne({ $or: idFilter }).select("name");
        if (found) resolvedCollegeName = found.name;
      } catch (err) {
        // non-blocking fallback
      }
    }

    const newInquiry = await Inquiry.create({
      studentName: resolvedName,
      email: (email || "").trim(),
      phone: resolvedPhone,
      stream: stream || "engineering",
      targetScore: targetScore || "",
      preferredLocation: preferredLocation || "",
      budgetRange: budgetRange || "under-10",
      admissionYear: admissionYear || targetYear || new Date().getFullYear().toString(),
      notes: notes || "",
      collegeId: resolvedCollegeId,
      collegeName: resolvedCollegeName,
      source: source || (resolvedCollegeName ? "college_detail_page" : "counseling_modal"),
      status: "new",
    });

    // Dispatch email notification to info@vidyascope.com & student@vidyascope.com (non-blocking)
    sendInquiryNotificationEmail({
      studentName: newInquiry.studentName,
      phone: newInquiry.phone,
      email: newInquiry.email,
      stream: newInquiry.stream,
      targetScore: newInquiry.targetScore,
      preferredLocation: newInquiry.preferredLocation,
      budgetRange: newInquiry.budgetRange,
      admissionYear: newInquiry.admissionYear,
      collegeName: newInquiry.collegeName,
      source: newInquiry.source,
      notes: newInquiry.notes,
    }).catch((err) => console.error("sendInquiryNotificationEmail error:", err));

    return res.status(201).json({
      success: true,
      message: "Your counseling request has been received. Our expert will contact you shortly.",
      inquiry: {
        id: newInquiry._id,
        studentName: newInquiry.studentName,
        createdAt: newInquiry.createdAt,
      },
    });
  } catch (error) {
    console.error("createPublicInquiry error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to submit counseling request. Please try again.",
      error: error.message,
    });
  }
};

// 7. GET LIVE INTEL ALERTS (Active only for Topbar Ticker)
export const getPublicLiveIntel = async (req, res) => {
  try {
    const alerts = await LiveIntel.find({ isActive: true }).sort({ priority: -1, createdAt: -1 });
    return res.status(200).json({ success: true, alerts });
  } catch (error) {
    console.error("getPublicLiveIntel error:", error);
    return res.status(500).json({ success: false, message: "Failed to fetch live intel." });
  }
};

// 8. GET ALL PUBLISHED BLOGS
export const getPublicBlogs = async (req, res) => {
  try {
    const { category, query, limit, exclude } = req.query;
    const filter = { status: "published" };

    if (
      category &&
      category !== "all" &&
      category !== "All" &&
      category !== "All Categories" &&
      category !== "All Articles"
    ) {
      filter.category = new RegExp(`^${category.trim()}$`, "i");
    }

    if (exclude) {
      filter.$and = filter.$and || [];
      filter.$and.push({ slug: { $ne: exclude } });
      if (exclude.match(/^[0-9a-fA-F]{24}$/)) {
        filter.$and.push({ _id: { $ne: exclude } });
      }
    }

    if (query && query.trim() !== "") {
      const regex = new RegExp(query.trim(), "i");
      filter.$or = [
        { title: regex },
        { excerpt: regex },
        { content: regex },
        { tags: regex },
        { "author.name": regex },
      ];
    }

    let queryBuilder = Blog.find(filter).sort({ publishedAt: -1, createdAt: -1 });

    if (limit && !isNaN(Number(limit))) {
      queryBuilder = queryBuilder.limit(Number(limit));
    }

    const blogs = await queryBuilder;

    const formatted = blogs.map((b) => ({
      id: b.slug || b._id,
      _id: b._id,
      slug: b.slug,
      title: b.title,
      category: b.category,
      badge: b.badge,
      coverImage: b.coverImage,
      readTime: b.readTime,
      author: b.author,
      excerpt: b.excerpt,
      content: b.content,
      tags: b.tags || [],
      seoTitle: b.seoTitle || "",
      metaDescription: b.metaDescription || "",
      status: b.status,
      views: b.views || 0,
      publishedAt: b.publishedAt || b.createdAt,
      date: (b.publishedAt || b.createdAt)
        ? new Date(b.publishedAt || b.createdAt).toLocaleDateString("en-US", {
            month: "short",
            day: "2-digit",
            year: "numeric",
          })
        : "Recent",
    }));

    return res.status(200).json({
      success: true,
      count: formatted.length,
      blogs: formatted,
    });
  } catch (error) {
    console.error("getPublicBlogs error:", error);
    return res.status(500).json({ success: false, message: "Failed to fetch blogs." });
  }
};

// 9. GET SINGLE PUBLIC BLOG DETAIL
export const getPublicBlogDetail = async (req, res) => {
  try {
    const { slugOrId } = req.params;

    let blog = await Blog.findOne({ slug: slugOrId, status: "published" });
    if (!blog && slugOrId.match(/^[0-9a-fA-F]{24}$/)) {
      blog = await Blog.findById(slugOrId);
    }

    if (!blog || blog.status !== "published") {
      return res.status(404).json({ success: false, message: "Blog article not found." });
    }

    // Increment view count asynchronously
    Blog.findByIdAndUpdate(blog._id, { $inc: { views: 1 } }).catch(() => {});

    return res.status(200).json({
      success: true,
      blog: {
        id: blog.slug || blog._id,
        _id: blog._id,
        slug: blog.slug,
        title: blog.title,
        category: blog.category,
        badge: blog.badge,
        coverImage: blog.coverImage,
        readTime: blog.readTime,
        author: blog.author,
        excerpt: blog.excerpt,
        content: blog.content,
        tags: blog.tags || [],
        seoTitle: blog.seoTitle || "",
        metaDescription: blog.metaDescription || "",
        status: blog.status,
        views: (blog.views || 0) + 1,
        publishedAt: blog.publishedAt || blog.createdAt,
        date: (blog.publishedAt || blog.createdAt)
          ? new Date(blog.publishedAt || blog.createdAt).toLocaleDateString("en-US", {
              month: "short",
              day: "2-digit",
              year: "numeric",
            })
          : "Recent",
      },
    });
  } catch (error) {
    console.error("getPublicBlogDetail error:", error);
    return res.status(500).json({ success: false, message: "Failed to fetch blog details." });
  }
};

// Helper: Parse user-agent for analytics
function parseUserAgent(ua = "") {
  const lower = ua.toLowerCase();

  let device = "Desktop";
  if (/mobile|android|touch|webos|hpwos/i.test(lower)) {
    device = "Mobile";
  } else if (/tablet|ipad/i.test(lower)) {
    device = "Tablet";
  }

  let os = "Other";
  if (lower.includes("windows")) os = "Windows";
  else if (lower.includes("macintosh") || lower.includes("mac os")) os = "macOS";
  else if (lower.includes("android")) os = "Android";
  else if (lower.includes("iphone") || lower.includes("ipad") || lower.includes("ios")) os = "iOS";
  else if (lower.includes("linux")) os = "Linux";

  let browser = "Other";
  if (lower.includes("edg/")) browser = "Edge";
  else if (lower.includes("chrome") && !lower.includes("chromium")) browser = "Chrome";
  else if (lower.includes("safari") && !lower.includes("chrome")) browser = "Safari";
  else if (lower.includes("firefox")) browser = "Firefox";
  else if (lower.includes("opera") || lower.includes("opr/")) browser = "Opera";

  return { device, os, browser };
}

// 12. TRACK PUBLIC TRAFFIC & VISITOR VIEW
// Lightweight in-memory IP -> City/State/ISP cache (6 hours TTL) so repeated hits never slow down trackPublicView
const ipGeoCache = new Map();
const IP_GEO_TTL_MS = 6 * 60 * 60 * 1000;

const resolveIpGeo = async (ip) => {
  if (!ip || ip === "anonymous" || ip === "::1" || ip.startsWith("127.") || ip.startsWith("10.") || ip.startsWith("192.168.")) {
    return { city: "", state: "", country: "India", isp: "" };
  }
  const cached = ipGeoCache.get(ip);
  if (cached && Date.now() - cached.ts < IP_GEO_TTL_MS) {
    return cached.data;
  }
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 1800);
    const res = await fetch(
      `http://ip-api.com/json/${encodeURIComponent(ip)}?fields=status,country,regionName,city,isp`,
      { signal: controller.signal }
    );
    clearTimeout(timer);
    const json = await res.json();
    if (json && json.status === "success") {
      const data = {
        city: json.city || "",
        state: json.regionName || "",
        country: json.country || "India",
        isp: json.isp || "",
      };
      ipGeoCache.set(ip, { ts: Date.now(), data });
      if (ipGeoCache.size > 1000) {
        const firstKey = ipGeoCache.keys().next().value;
        ipGeoCache.delete(firstKey);
      }
      return data;
    }
  } catch {
    // Non-blocking fallback
  }
  return { city: "", state: "", country: "India", isp: "" };
};

export const trackPublicView = async (req, res) => {
  try {
    const { path, pageTitle, pageType, collegeId, collegeName, referrer } = req.body;
    if (!path) {
      return res.status(400).json({ success: false, message: "Path is required." });
    }

    const ua = req.headers["user-agent"] || "";
    const botPattern =
      /bot|crawl|spider|slurp|mediapartners|headless|puppeteer|playwright|phantomjs|lighthouse|pagespeed|gtmetrix|pingdom|uptime|curl|wget|python-requests|axios|node-fetch|go-http-client|scrapy|bytespider|ahrefs|semrush|mj12bot|dotbot|bingpreview|facebookexternalhit|whatsapp|twitterbot|linkedinbot|discordbot|telegrambot|applebot|yandex|baidu|duckduckbot|petalbot|sogou|exabot|facebot|ia_archiver|chatgpt|gptbot|claudebot|anthropic|perplexity/i;

    const { device, os, browser } = parseUserAgent(ua);

    // Ignore automated crawlers, headless bots, and unknown non-browser user-agents
    if (!ua || botPattern.test(ua) || (browser === "Other" && os === "Other")) {
      return res.status(200).json({ success: true, ignored: "bot" });
    }

    const rawIp = (req.headers["x-forwarded-for"] || req.socket.remoteAddress || "").split(",")[0].trim();
    const ip = rawIp ? rawIp.replace(/^::ffff:/, "") : "anonymous";

    let resolvedCollegeName = collegeName || null;
    let resolvedCollegeId = collegeId || null;

    if (resolvedCollegeId || resolvedCollegeName) {
      const query = resolvedCollegeId
        ? {
            $or: [
              { slug: resolvedCollegeId },
              { _id: mongoose.Types.ObjectId.isValid(resolvedCollegeId) ? resolvedCollegeId : null },
            ],
          }
        : { name: resolvedCollegeName };

      const updated = await College.findOneAndUpdate(
        query,
        { $inc: { views: 1 } },
        { new: true }
      ).select("name slug views");

      if (updated) {
        resolvedCollegeId = updated.slug || updated._id;
        resolvedCollegeName = updated.name;
      }
    }

    let cleanReferrer = "Direct";
    if (referrer) {
      try {
        const refUrl = new URL(referrer);
        cleanReferrer = refUrl.hostname.replace("www.", "");
      } catch (e) {
        cleanReferrer = String(referrer).slice(0, 50);
      }
    }

    const geo = await resolveIpGeo(ip);

    await TrafficLog.create({
      path: String(path).slice(0, 200),
      pageTitle: String(pageTitle || "").slice(0, 150),
      pageType: pageType || "other",
      collegeId: resolvedCollegeId,
      collegeName: resolvedCollegeName,
      ip,
      device,
      os,
      browser,
      referrer: cleanReferrer,
      city: geo.city,
      state: geo.state,
      country: geo.country,
      isp: geo.isp,
      timestamp: new Date(),
    });

    return res.status(200).json({ success: true });
  } catch (error) {
    console.error("trackPublicView error:", error);
    return res.status(500).json({ success: false, message: "Failed to record traffic." });
  }
};

// 12. DYNAMIC REAL-TIME SEO SITEMAP GENERATOR
export const getDynamicSitemap = async (req, res) => {
  try {
    const baseUrl = "https://vidyascope.com";
    const today = new Date().toISOString().split("T")[0];

    const escapeXml = (unsafe) => {
      if (!unsafe) return "";
      return String(unsafe)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&apos;");
    };

    const formatDate = (date) => {
      try {
        if (!date) return today;
        const d = new Date(date);
        if (isNaN(d.getTime())) return today;
        return d.toISOString().split("T")[0];
      } catch {
        return today;
      }
    };

    // Core static platform pages
    const staticPages = [
      { loc: `${baseUrl}/`, priority: "1.0", changefreq: "daily", lastmod: today },
      { loc: `${baseUrl}/colleges`, priority: "0.9", changefreq: "daily", lastmod: today },
      { loc: `${baseUrl}/categories`, priority: "0.8", changefreq: "weekly", lastmod: today },
      { loc: `${baseUrl}/courses`, priority: "0.8", changefreq: "weekly", lastmod: today },
      { loc: `${baseUrl}/exams`, priority: "0.8", changefreq: "weekly", lastmod: today },
      { loc: `${baseUrl}/career-guide`, priority: "0.8", changefreq: "weekly", lastmod: today },
      { loc: `${baseUrl}/blogs`, priority: "0.8", changefreq: "daily", lastmod: today },
      { loc: `${baseUrl}/compare`, priority: "0.7", changefreq: "weekly", lastmod: today },
      { loc: `${baseUrl}/counseling`, priority: "0.7", changefreq: "weekly", lastmod: today },
    ];

    // 1. Fetch all published colleges dynamically
    const publishedColleges = await College.find(
      { profileStatus: "published" },
      { slug: 1, updatedAt: 1, createdAt: 1 }
    ).lean();

    const collegePages = (publishedColleges || [])
      .filter((c) => c && c.slug)
      .map((c) => ({
        loc: `${baseUrl}/colleges/${encodeURIComponent(c.slug)}`,
        priority: "0.9",
        changefreq: "weekly",
        lastmod: formatDate(c.updatedAt || c.createdAt),
      }));

    // 2. Fetch all published blogs dynamically
    const publishedBlogs = await Blog.find(
      { status: "published" },
      { slug: 1, updatedAt: 1, publishedAt: 1, createdAt: 1 }
    ).lean();

    const blogPages = (publishedBlogs || [])
      .filter((b) => b && b.slug)
      .map((b) => ({
        loc: `${baseUrl}/blogs/${encodeURIComponent(b.slug)}`,
        priority: "0.8",
        changefreq: "weekly",
        lastmod: formatDate(b.updatedAt || b.publishedAt || b.createdAt),
      }));

    // 3. Fetch all published entrance exams dynamically
    const publishedExams = await Exam.find(
      { published: true },
      { slug: 1, updatedAt: 1, createdAt: 1 }
    ).lean();

    const examPages = (publishedExams || [])
      .filter((ex) => ex && ex.slug)
      .map((ex) => ({
        loc: `${baseUrl}/exams?exam=${encodeURIComponent(ex.slug)}`,
        priority: "0.8",
        changefreq: "monthly",
        lastmod: formatDate(ex.updatedAt || ex.createdAt),
      }));

    // 4. Fetch all published career roadmaps dynamically
    const publishedCareerGuides = await CareerGuide.find(
      { published: true },
      { slug: 1, updatedAt: 1, createdAt: 1 }
    ).lean();

    const careerGuidePages = (publishedCareerGuides || [])
      .filter((g) => g && g.slug)
      .map((g) => ({
        loc: `${baseUrl}/career-guide?id=${encodeURIComponent(g.slug)}`,
        priority: "0.8",
        changefreq: "monthly",
        lastmod: formatDate(g.updatedAt || g.createdAt),
      }));

    // Combine all URLs
    const allUrls = [...staticPages, ...collegePages, ...blogPages, ...examPages, ...careerGuidePages];

    const xmlUrls = allUrls
      .map(
        (page) => `  <url>
    <loc>${escapeXml(page.loc)}</loc>
    <lastmod>${page.lastmod}</lastmod>
    <changefreq>${page.changefreq}</changefreq>
    <priority>${page.priority}</priority>
  </url>`
      )
      .join("\n");

    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${xmlUrls}
</urlset>`;

    res.header("Content-Type", "application/xml; charset=utf-8");
    res.header("Cache-Control", "public, max-age=1800, s-maxage=3600");
    return res.status(200).send(xml);
  } catch (error) {
    console.error("getDynamicSitemap error:", error);
    res.header("Content-Type", "application/xml; charset=utf-8");
    return res.status(500).send(
      `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>https://vidyascope.com/</loc></url></urlset>`
    );
  }
};


