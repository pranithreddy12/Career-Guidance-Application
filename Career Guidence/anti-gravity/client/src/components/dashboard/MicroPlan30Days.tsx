import { motion } from 'framer-motion';
import { CheckCircle2 } from 'lucide-react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { roadmapApi } from '@/api/roadmap.api';
import type { Roadmap } from '@/types';

const TYPE_COLOR = {
  learn: 'bg-[#6366F1]/20 text-[#6366F1]',
  practice: 'bg-[#14B8A6]/20 text-[#14B8A6]',
  explore: 'bg-purple-500/20 text-purple-400',
  reflect: 'bg-amber-500/20 text-amber-400',
};

export default function MicroPlan30Days({ roadmap }: { roadmap: Roadmap }) {
  const qc = useQueryClient();
  const days = roadmap.plan30Days ?? [];
  const dayStatus = roadmap.dayStatus ?? {};

  const mutation = useMutation({
    mutationFn: ({ dayNum, completed }: { dayNum: number; completed: boolean }) =>
      roadmapApi.updateDayComplete(dayNum, completed),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['dashboard'] }),
  });

  const completedCount = Object.values(dayStatus).filter(Boolean).length;

  return (
    <div className="glass p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold text-white">30-Day Micro Plan</h3>
        <span className="badge-primary text-xs">{completedCount}/30 done</span>
      </div>

      <div className="grid grid-cols-6 gap-1.5 mb-4">
        {days.map((day) => {
          const done = !!dayStatus[String(day.day)];
          return (
            <motion.button
              key={day.day}
              whileTap={{ scale: 0.9 }}
              title={`Day ${day.day}: ${day.focus}`}
              onClick={() => mutation.mutate({ dayNum: day.day, completed: !done })}
              className={`aspect-square rounded-lg flex items-center justify-center text-xs font-bold transition-all duration-200 relative ${
                done
                  ? 'bg-green-500/30 border border-green-500/50 text-green-400'
                  : 'bg-[#1A1A35] border border-[#2D2D5E] text-[#94A3B8] hover:border-[#6366F1]/50'
              }`}
            >
              {done ? <CheckCircle2 className="w-3.5 h-3.5" /> : day.day}
            </motion.button>
          );
        })}
      </div>

      <div className="space-y-2 max-h-40 overflow-y-auto">
        {days.slice(0, 5).map((day) => (
          <div key={day.day} className="flex items-center gap-3 text-sm">
            <span className={`badge text-xs flex-shrink-0 ${TYPE_COLOR[day.type]}`}>{day.type}</span>
            <span className="text-[#94A3B8] truncate">{day.task}</span>
            <span className="text-[#94A3B8] text-xs flex-shrink-0">{day.duration}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
