import { motion } from 'framer-motion';
import { TrendingUp, AlertTriangle } from 'lucide-react';

interface Props {
  strengths: string[];
  weaknesses: string[];
}

export default function StrengthWeaknessMap({ strengths, weaknesses }: Props) {
  return (
    <div className="glass p-6">
      <h3 className="font-semibold text-white mb-4">Strengths & Growth Areas</h3>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <div className="flex items-center gap-1.5 mb-3">
            <TrendingUp className="w-4 h-4 text-green-400" />
            <span className="text-sm font-medium text-green-400">Strengths</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {(strengths.length ? strengths : ['Curious learner', 'Problem solver', 'Creative thinker']).map((s, i) => (
              <motion.span
                key={s}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.08 }}
                className="badge bg-green-500/15 text-green-400 border border-green-500/30 text-xs"
              >
                {s}
              </motion.span>
            ))}
          </div>
        </div>
        <div>
          <div className="flex items-center gap-1.5 mb-3">
            <AlertTriangle className="w-4 h-4 text-amber-400" />
            <span className="text-sm font-medium text-amber-400">Growth Areas</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {(weaknesses.length ? weaknesses : ['Public speaking', 'Time management', 'Networking']).map((w, i) => (
              <motion.span
                key={w}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.08 + 0.2 }}
                className="badge bg-amber-500/15 text-amber-400 border border-amber-500/30 text-xs"
              >
                {w}
              </motion.span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
