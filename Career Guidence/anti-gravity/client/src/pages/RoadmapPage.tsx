import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { Loader2, Map, CheckCircle, Clock, Circle } from 'lucide-react';
import { toast } from 'sonner';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import { roadmapApi } from '@/api/roadmap.api';
import { studentApi } from '@/api/student.api';
import type { RoadmapWeek, RoadmapDay } from '@/types';

const TYPE_COLOR: Record<string, string> = {
  learn: 'bg-[#6366F1]/20 text-[#6366F1] border-[#6366F1]/30',
  practice: 'bg-[#14B8A6]/20 text-[#14B8A6] border-[#14B8A6]/30',
  explore: 'bg-purple-500/20 text-purple-400 border-purple-500/30',
  reflect: 'bg-amber-500/20 text-amber-400 border-amber-500/30',
};

export default function RoadmapPage() {
  const qc = useQueryClient();
  const { data: dashData, isLoading } = useQuery({
    queryKey: ['dashboard'],
    queryFn: () => studentApi.getDashboard().then((r) => r.data.data),
  });

  const weekMutation = useMutation({
    mutationFn: ({ weekNum, status }: { weekNum: number; status: string }) =>
      roadmapApi.updateWeekStatus(weekNum, status),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['dashboard'] }),
    onError: () => toast.error('Failed to update'),
  });

  const dayMutation = useMutation({
    mutationFn: ({ dayNum, completed }: { dayNum: number; completed: boolean }) =>
      roadmapApi.updateDayComplete(dayNum, completed),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['dashboard'] }),
  });

  const roadmap = dashData?.roadmap;

  if (isLoading) return (
    <div className="min-h-screen flex items-center justify-center"><Loader2 className="w-8 h-8 text-[#6366F1] animate-spin" /></div>
  );

  if (!roadmap) return (
    <>
      <Navbar />
      <div className="min-h-screen flex items-center justify-center pt-20 text-center">
        <div className="glass p-10 max-w-md">
          <Map className="w-14 h-14 text-[#6366F1] mx-auto mb-4" />
          <h2 className="font-display font-bold text-2xl text-white mb-3">No Roadmap Yet</h2>
          <p className="text-[#94A3B8] mb-5">Generate your personalized 90-day roadmap from the dashboard after selecting a career goal.</p>
        </div>
      </div>
    </>
  );

  const weeks = roadmap.plan90Days as RoadmapWeek[];
  const days = roadmap.plan30Days as RoadmapDay[];
  const weekStatus = roadmap.weekStatus ?? {};
  const dayStatus = roadmap.dayStatus ?? {};
  const completedDays = Object.values(dayStatus).filter(Boolean).length;
  const completedWeeks = Object.values(weekStatus).filter((s) => s === 'done').length;

  const cycleWeek = (weekNum: number) => {
    const curr = weekStatus[String(weekNum)] ?? 'not_started';
    const next = curr === 'not_started' ? 'in_progress' : curr === 'in_progress' ? 'done' : 'not_started';
    weekMutation.mutate({ weekNum, status: next });
  };

  return (
    <>
      <Navbar />
      <main className="min-h-screen pt-20 pb-12 px-4 max-w-5xl mx-auto">
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="mb-6">
          <h1 className="font-display font-bold text-3xl text-white">Your 90-Day Roadmap</h1>
          <p className="text-[#94A3B8] mt-1">Goal: <span className="text-[#14B8A6] font-medium">{roadmap.careerGoal}</span></p>
          <div className="flex gap-4 mt-3">
            <span className="badge-success text-xs">{completedWeeks}/14 weeks done</span>
            <span className="badge-primary text-xs">{completedDays}/30 days complete</span>
          </div>
        </motion.div>

        {/* Week timeline */}
        <div className="glass p-6 mb-6">
          <h2 className="font-semibold text-white mb-4">Weekly Plan</h2>
          <div className="space-y-3">
            {weeks.map((week, idx) => {
              const status = (weekStatus[String(week.weekNumber)] ?? 'not_started') as string;
              const StatusIcon = status === 'done' ? CheckCircle : status === 'in_progress' ? Clock : Circle;
              const statusColor = status === 'done' ? 'text-green-400' : status === 'in_progress' ? 'text-amber-400' : 'text-[#94A3B8]';
              return (
                <motion.div key={week.weekNumber} initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: idx * 0.03 }}
                  className={`p-4 rounded-xl border cursor-pointer transition-all duration-200 hover:border-[#6366F1]/40 ${
                    status === 'done' ? 'border-green-500/30 bg-green-500/5' :
                    status === 'in_progress' ? 'border-amber-500/30 bg-amber-500/5' :
                    'border-[#2D2D5E] bg-[#1A1A35]'
                  }`}
                  onClick={() => cycleWeek(week.weekNumber)}
                >
                  <div className="flex items-start gap-3">
                    <StatusIcon className={`w-5 h-5 ${statusColor} flex-shrink-0 mt-0.5`} />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-xs font-bold text-[#6366F1]">WEEK {week.weekNumber}</span>
                        <span className="text-sm font-semibold text-white">{week.theme}</span>
                      </div>
                      <div className="flex flex-wrap gap-1.5 mb-2">
                        {week.goals.map((g) => <span key={g} className="text-xs text-[#94A3B8]">• {g}</span>)}
                      </div>
                      <p className="text-xs text-[#6366F1]/70 italic">Milestone: {week.milestoneCheck}</p>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* 30-day calendar */}
        <div className="glass p-6">
          <h2 className="font-semibold text-white mb-4">30-Day Daily Plan</h2>
          <div className="grid grid-cols-5 sm:grid-cols-6 lg:grid-cols-10 gap-2 mb-6">
            {days.map((day) => {
              const done = !!dayStatus[String(day.day)];
              return (
                <motion.button key={day.day} whileTap={{ scale: 0.9 }}
                  title={`Day ${day.day}: ${day.task}`}
                  onClick={() => dayMutation.mutate({ dayNum: day.day, completed: !done })}
                  className={`aspect-square rounded-xl flex items-center justify-center text-xs font-bold border transition-all duration-200 ${
                    done ? 'bg-green-500/20 border-green-500/50 text-green-400' : 'bg-[#1A1A35] border-[#2D2D5E] text-[#94A3B8] hover:border-[#6366F1]/50'
                  }`}
                >
                  {done ? '✓' : day.day}
                </motion.button>
              );
            })}
          </div>

          <div className="space-y-2">
            {days.map((day) => (
              <div key={day.day} className={`flex items-center gap-3 p-3 rounded-lg border transition-all ${
                dayStatus[String(day.day)] ? 'opacity-50 border-[#2D2D5E]' : 'border-[#2D2D5E] hover:border-[#6366F1]/30'
              }`}>
                <span className="text-xs font-bold text-[#6366F1] w-12 flex-shrink-0">Day {day.day}</span>
                <span className={`badge text-[10px] px-2 py-0.5 border flex-shrink-0 ${TYPE_COLOR[day.type]}`}>{day.type}</span>
                <span className="text-sm text-[#94A3B8] flex-1 truncate">{day.task}</span>
                <span className="text-xs text-[#94A3B8] flex-shrink-0">{day.duration}</span>
              </div>
            ))}
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
