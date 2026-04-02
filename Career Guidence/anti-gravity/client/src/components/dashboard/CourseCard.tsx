import { motion } from 'framer-motion';
import { ExternalLink, Star, BookOpen } from 'lucide-react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { courseApi } from '@/api/course.api';
import { toast } from 'sonner';
import type { Course, CourseProgress } from '@/types';

const LEVEL_BADGE: Record<string, string> = {
  beginner: 'badge-success',
  intermediate: 'badge-warning',
  advanced: 'badge-danger',
};

const PROVIDER_COLORS: Record<string, string> = {
  Udemy: 'bg-orange-500/20 text-orange-400',
  Coursera: 'bg-blue-500/20 text-blue-400',
  edX: 'bg-red-500/20 text-red-400',
  NPTEL: 'bg-green-500/20 text-green-400',
};

interface Props {
  course: Course;
  progress?: CourseProgress;
}

export default function CourseCard({ course, progress }: Props) {
  const qc = useQueryClient();

  const startMutation = useMutation({
    mutationFn: () => courseApi.start(course.id),
    onSuccess: () => { toast.success('Course started!'); qc.invalidateQueries({ queryKey: ['courseProgress'] }); },
    onError: () => toast.error('Could not start course'),
  });

  const pct = progress?.percent ?? 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass p-4 flex flex-col gap-3 hover:border-[#6366F1]/40 transition-all duration-200 group"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1 min-w-0">
          <h4 className="text-sm font-semibold text-white leading-snug line-clamp-2 group-hover:text-[#6366F1] transition-colors">{course.title}</h4>
          <div className="flex items-center gap-2 mt-1.5">
            <span className={`badge text-xs ${PROVIDER_COLORS[course.provider] ?? 'badge-primary'}`}>
              {course.provider}
            </span>
            <span className={`badge text-xs ${LEVEL_BADGE[course.level]}`}>{course.level}</span>
          </div>
        </div>
        <BookOpen className="w-8 h-8 text-[#6366F1]/40 flex-shrink-0 group-hover:text-[#6366F1] transition-colors" />
      </div>

      <div className="flex items-center gap-3 text-xs text-[#94A3B8]">
        <span className="flex items-center gap-1"><Star className="w-3 h-3 text-amber-400 fill-amber-400" /> {course.rating.toFixed(1)}</span>
        <span>•</span>
        <span>{course.duration}</span>
      </div>

      <div className="flex flex-wrap gap-1">
        {course.skills.slice(0, 3).map((s) => (
          <span key={s} className="badge-primary text-[10px] px-2 py-0.5">{s}</span>
        ))}
      </div>

      {progress ? (
        <div>
          <div className="flex justify-between text-xs text-[#94A3B8] mb-1">
            <span>{pct >= 100 ? '✅ Completed' : 'In Progress'}</span>
            <span>{pct}%</span>
          </div>
          <div className="w-full h-1.5 bg-[#2D2D5E] rounded-full overflow-hidden">
            <motion.div
              className="h-full rounded-full bg-gradient-to-r from-[#6366F1] to-[#14B8A6]"
              animate={{ width: `${pct}%` }}
              transition={{ duration: 0.6 }}
            />
          </div>
        </div>
      ) : (
        <div className="flex gap-2 mt-auto">
          <button
            onClick={() => startMutation.mutate()}
            className="btn-primary text-xs py-2 px-3 flex-1"
            disabled={startMutation.isPending}
          >
            Start Course
          </button>
          <a href={course.url} target="_blank" rel="noreferrer" className="btn-secondary text-xs py-2 px-3 flex items-center gap-1">
            <ExternalLink className="w-3 h-3" />
          </a>
        </div>
      )}
    </motion.div>
  );
}
