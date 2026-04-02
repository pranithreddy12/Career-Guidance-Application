import { motion } from 'framer-motion';
import { CheckCircle, Circle, Clock } from 'lucide-react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { roadmapApi } from '@/api/roadmap.api';
import type { Roadmap } from '@/types';

const STATUS_ICONS = {
  done: <CheckCircle className="w-4 h-4 text-green-400" />,
  in_progress: <Clock className="w-4 h-4 text-amber-400" />,
  not_started: <Circle className="w-4 h-4 text-[#94A3B8]" />,
};

const STATUS_COLORS = {
  done: 'border-green-500/40 bg-green-500/10',
  in_progress: 'border-amber-500/40 bg-amber-500/10',
  not_started: 'border-[#2D2D5E] bg-[#1A1A35]',
};

export default function RoadmapTimeline({ roadmap }: { roadmap: Roadmap }) {
  const qc = useQueryClient();
  const weeks = roadmap.plan90Days ?? [];
  const weekStatus = roadmap.weekStatus ?? {};

  const mutation = useMutation({
    mutationFn: ({ weekNum, status }: { weekNum: number; status: string }) =>
      roadmapApi.updateWeekStatus(weekNum, status),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['dashboard'] }),
  });

  const cycleStatus = (weekNum: number, current: string) => {
    const next = current === 'not_started' ? 'in_progress' : current === 'in_progress' ? 'done' : 'not_started';
    mutation.mutate({ weekNum, status: next });
  };

  return (
    <div className="glass p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold text-white">90-Day Roadmap</h3>
        <span className="badge-accent text-xs">{roadmap.careerGoal}</span>
      </div>
      <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
        {weeks.slice(0, 14).map((week, idx) => {
          const status = (weekStatus[String(week.weekNumber)] ?? 'not_started') as keyof typeof STATUS_ICONS;
          return (
            <motion.div
              key={week.weekNumber}
              initial={{ opacity: 0, x: -16 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: idx * 0.04 }}
              onClick={() => cycleStatus(week.weekNumber, status)}
              className={`flex items-start gap-3 p-3 rounded-xl border cursor-pointer transition-all duration-200 hover:border-[#6366F1]/40 ${STATUS_COLORS[status]}`}
            >
              <div className="mt-0.5 flex-shrink-0">{STATUS_ICONS[status]}</div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-[#6366F1]">WK {week.weekNumber}</span>
                  <span className="text-sm font-medium text-white truncate">{week.theme}</span>
                </div>
                <p className="text-[#94A3B8] text-xs mt-0.5 truncate">{week.milestoneCheck}</p>
              </div>
            </motion.div>
          );
        })}
      </div>
      <p className="text-[#94A3B8] text-xs mt-3 text-center">Click a week to cycle: Not Started → In Progress → Done</p>
    </div>
  );
}
