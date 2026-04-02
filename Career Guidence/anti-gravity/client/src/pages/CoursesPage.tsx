import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { Search, Filter } from 'lucide-react';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import CourseCard from '@/components/dashboard/CourseCard';
import { courseApi } from '@/api/course.api';

const LEVELS = ['All', 'beginner', 'intermediate', 'advanced'];
const PROVIDERS = ['All', 'Udemy', 'Coursera', 'edX', 'NPTEL'];
const CATEGORIES = ['All', 'Technology', 'Design', 'Finance', 'Healthcare', 'Business', 'Science', 'Law', 'Education', 'Engineering', 'Arts'];

export default function CoursesPage() {
  const [search, setSearch] = useState('');
  const [level, setLevel] = useState('All');
  const [provider, setProvider] = useState('All');
  const [category, setCategory] = useState('All');

  const { data: courses = [], isLoading } = useQuery({
    queryKey: ['courses', level, provider, category],
    queryFn: () => courseApi.getAll({
      ...(level !== 'All' ? { level } : {}),
      ...(provider !== 'All' ? { provider } : {}),
      ...(category !== 'All' ? { category } : {}),
    }).then((r) => r.data.data ?? []),
  });

  const { data: progress = [] } = useQuery({
    queryKey: ['courseProgress'],
    queryFn: () => courseApi.getProgress().then((r) => r.data.data ?? []),
  });

  const progressMap = Object.fromEntries(progress.map((p) => [p.courseId, p]));
  const filtered = courses.filter((c) =>
    search === '' || c.title.toLowerCase().includes(search.toLowerCase()) || c.skills.some((s) => s.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <>
      <Navbar />
      <main className="min-h-screen pt-20 pb-12 px-4 max-w-7xl mx-auto">
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <h1 className="font-display font-bold text-3xl text-white mb-2">Course Library</h1>
          <p className="text-[#94A3B8]">Curated courses matched to your career goals and skill gaps.</p>
        </motion.div>

        {/* Search + filters */}
        <div className="glass p-4 mb-6 flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#94A3B8]" />
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search courses or skills..." className="input-field pl-9" />
          </div>
          <div className="flex gap-2 flex-wrap">
            {[{ state: level, set: setLevel, opts: LEVELS, label: 'Level' },
              { state: provider, set: setProvider, opts: PROVIDERS, label: 'Provider' },
              { state: category, set: setCategory, opts: CATEGORIES, label: 'Category' },
            ].map(({ state, set, opts, label }) => (
              <div key={label} className="flex items-center gap-1.5">
                <Filter className="w-3.5 h-3.5 text-[#94A3B8]" />
                <select value={state} onChange={(e) => set(e.target.value)}
                  className="bg-[#1A1A35] border border-[#2D2D5E] text-white text-sm rounded-lg px-3 py-2 focus:outline-none focus:border-[#6366F1]">
                  {opts.map((o) => <option key={o}>{o}</option>)}
                </select>
              </div>
            ))}
          </div>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {[...Array(8)].map((_, i) => <div key={i} className="skeleton h-52 rounded-xl" />)}
          </div>
        ) : (
          <>
            <p className="text-[#94A3B8] text-sm mb-4">{filtered.length} courses found</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {filtered.map((course) => (
                <CourseCard key={course.id} course={course} progress={progressMap[course.id]} />
              ))}
            </div>
            {filtered.length === 0 && (
              <div className="text-center py-20 glass rounded-2xl">
                <p className="text-[#94A3B8]">No courses found matching your filters.</p>
              </div>
            )}
          </>
        )}
      </main>
      <Footer />
    </>
  );
}
