import { motion } from 'framer-motion';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import type { SkillGap } from '@/types';

function getColor(current: number, required: number) {
  const ratio = current / required;
  if (ratio >= 1) return '#22C55E';
  if (ratio >= 0.5) return '#F59E0B';
  return '#EF4444';
}

export default function SkillGapChart({ skillGap }: { skillGap: SkillGap }) {
  const chartData = [
    ...skillGap.partialSkills.map((s) => ({
      name: s.skill.length > 14 ? s.skill.slice(0, 14) + '…' : s.skill,
      current: s.currentLevel,
      required: s.requiredLevel,
    })),
    ...skillGap.missingSkills.slice(0, 4).map((s) => ({
      name: s.length > 14 ? s.slice(0, 14) + '…' : s,
      current: 0,
      required: 80,
    })),
  ].slice(0, 8);

  return (
    <div className="glass p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold text-white">Skill Gap Analysis</h3>
        <div className="flex items-center gap-3 text-xs text-[#94A3B8]">
          <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-[#6366F1]" />Current</span>
          <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-[#2D2D5E]" />Required</span>
        </div>
      </div>

      <div className="flex gap-3 mb-4">
        <span className="badge-success text-xs">{skillGap.hasSkills.length} have</span>
        <span className="badge-warning text-xs">{skillGap.partialSkills.length} partial</span>
        <span className="badge-danger text-xs">{skillGap.missingSkills.length} missing</span>
      </div>

      <ResponsiveContainer width="100%" height={180}>
        <BarChart data={chartData} layout="vertical" margin={{ left: 0, right: 16, top: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#2D2D5E" horizontal={false} />
          <XAxis type="number" domain={[0, 100]} tick={{ fill: '#94A3B8', fontSize: 10 }} axisLine={false} tickLine={false} />
          <YAxis type="category" dataKey="name" tick={{ fill: '#94A3B8', fontSize: 10 }} width={80} axisLine={false} tickLine={false} />
          <Tooltip
            contentStyle={{ background: '#1A1A35', border: '1px solid #2D2D5E', borderRadius: '8px', color: '#fff', fontSize: '12px' }}
          />
          <Bar dataKey="required" fill="#2D2D5E" radius={[0, 4, 4, 0]} barSize={8} />
          <Bar dataKey="current" radius={[0, 4, 4, 0]} barSize={8}>
            {chartData.map((entry, i) => (
              <Cell key={i} fill={getColor(entry.current, entry.required)} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>

      {skillGap.priorityLearningPath && (
        <div className="mt-4 pt-4 border-t border-[#2D2D5E]">
          <p className="text-xs font-medium text-[#94A3B8] mb-2">Priority Skills to Learn</p>
          <div className="flex flex-wrap gap-1.5">
            {skillGap.priorityLearningPath.map((s, i) => (
              <motion.span key={s} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.1 }} className="badge-primary text-xs">
                #{i + 1} {s}
              </motion.span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
