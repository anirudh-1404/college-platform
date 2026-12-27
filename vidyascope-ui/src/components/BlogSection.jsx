import React, { useState, useEffect } from 'react'
import { Clock, ArrowRight, ArrowUpRight, BookOpen } from 'lucide-react'
import { motion } from 'framer-motion'
import { publicApi } from '../api/publicApi'
import { fadeInUp, cardVariant, staggerContainer } from '../utils/animations'

const BlogSection = ({ onNavigate }) => {
  const [articles, setArticles] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let isMounted = true
    const fetchArticles = async () => {
      try {
        const data = await publicApi.getBlogs({ limit: 3 })
        if (isMounted) {
          setArticles(Array.isArray(data) ? data : [])
        }
      } catch (err) {
        console.error('Failed to load blogs from backend:', err)
        if (isMounted) setArticles([])
      } finally {
        if (isMounted) setLoading(false)
      }
    }
    fetchArticles()
    return () => {
      isMounted = false
    }
  }, [])

  if (!loading && articles.length === 0) {
    return null
  }

  return (
    <section className="py-14 sm:py-18 bg-slate-50/50 border-b border-border-color overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-60px' }}
          variants={fadeInUp}
          className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 sm:mb-10 gap-3"
        >
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-brand-primary/10 text-brand-primary text-[11px] font-bold tracking-wide uppercase mb-2">
              <BookOpen className="w-3.5 h-3.5" />
              <span>Guides &amp; Updates</span>
            </div>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-text-primary">
              Latest Admission &amp; Career Guides
            </h2>
            <p className="text-xs sm:text-sm text-text-secondary mt-1 max-w-xl">
              Practical articles on cutoffs, college comparisons, placements, and exam preparation.
            </p>
          </div>
          <button
            onClick={() => onNavigate && onNavigate('blogs')}
            className="text-xs sm:text-sm font-bold text-brand-primary hover:text-brand-primary-hover flex items-center gap-1.5 cursor-pointer self-start sm:self-auto transition-colors group"
          >
            <span>View all articles</span>
            <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
          </button>
        </motion.div>

        {/* Dynamic Blog Cards (Limit: 3) */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="bg-white border border-slate-200/90 rounded-2xl overflow-hidden p-0 animate-pulse"
              >
                <div className="aspect-[16/10] bg-slate-200" />
                <div className="p-5 space-y-3">
                  <div className="h-3 bg-slate-200 rounded w-1/3" />
                  <div className="h-5 bg-slate-200 rounded w-3/4" />
                  <div className="h-3 bg-slate-200 rounded w-full" />
                  <div className="h-3 bg-slate-200 rounded w-2/3" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-40px' }}
            variants={staggerContainer}
            className="grid grid-cols-1 md:grid-cols-3 gap-6"
          >
            {articles.slice(0, 3).map((post) => (
              <motion.article
                key={post.id || post._id || post.slug}
                variants={cardVariant}
                whileHover={{ y: -4, transition: { duration: 0.2 } }}
                onClick={() => onNavigate && onNavigate('blog-detail', post.slug || post.id)}
                className="bg-white border border-slate-200/95 hover:border-[#033C8D]/45 rounded-2xl p-3.5 shadow-[0_2px_12px_-4px_rgba(15,23,42,0.06)] hover:shadow-[0_14px_30px_-12px_rgba(3,60,141,0.16)] transition-all cursor-pointer flex flex-col justify-between group"
              >
                <div>
                  <div className="relative overflow-hidden aspect-[16/10] rounded-xl bg-slate-100 mb-3.5">
                    <img
                      src={post.coverImage || 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=800&q=80'}
                      alt={post.title}
                      onError={(e) => {
                        e.currentTarget.onerror = null
                        e.currentTarget.src = 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=800&q=80'
                      }}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <span className="absolute top-2.5 left-2.5 bg-[#F59E0B] text-slate-950 text-[10px] font-extrabold px-2.5 py-1 rounded-lg uppercase tracking-wider shadow-xs">
                      {post.badge || post.category}
                    </span>
                  </div>

                  <div className="px-1">
                    <div className="flex items-center gap-2 text-[11px] text-slate-500 mb-2">
                      <span>{post.date || 'Recent'}</span>
                      <span>•</span>
                      <span className="flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {post.readTime || '5 min read'}
                      </span>
                    </div>

                    <h3 className="font-bold text-[15px] sm:text-base text-slate-950 group-hover:text-[#033C8D] transition-colors leading-snug mb-1.5 line-clamp-2">
                      {post.title}
                    </h3>
                    <p className="text-xs text-slate-600 leading-relaxed line-clamp-2 mb-3">
                      {post.excerpt || post.summary}
                    </p>
                  </div>
                </div>

                <div className="mt-2 pt-3 px-1 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-900 group-hover:text-[#033C8D] transition-colors">
                    Read Article
                  </span>
                  <span className="w-7 h-7 rounded-full bg-[#F59E0B]/20 group-hover:bg-[#033C8D] text-[#033C8D] group-hover:text-white flex items-center justify-center transition-colors">
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </span>
                </div>
              </motion.article>
            ))}
          </motion.div>
        )}

      </div>
    </section>
  )
}

export default BlogSection

