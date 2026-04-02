import { motion } from 'framer-motion';
import { TrendingUp, MapPin } from 'lucide-react';
import type { FuturePosition } from '@/types';

export default function FuturePositionCard({ data }: { data: FuturePosition }) {
  return (
    <div className="glass p-6">
      <div className="flex items-center gap-2 mb-4">
        <TrendingUp className="w-4 h-4 text-[#14B8A6]" />
        <h3 className="font-semibold text-white">Your Future Position</h3>
      </div>

      <div className="text-center py-4">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="font-display font-bold text-xl gradient-text mb-1"
        >
          {data.title}
        </motion.div>
        <p className="text-[#94A3B8] text-xs mb-3">{data.timeline}</p>
        <div className="badge-accent text-sm font-bold px-4 py-1.5">{data.salaryRange}</div>
      </div>

      <div className="space-y-2 my-4">
        {data.milestones.map((m, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, x: -12 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.1 }}
            className="flex items-start gap-2 text-sm"
          >
            <span className="w-5 h-5 rounded-full bg-[#6366F1]/20 text-[#6366F1] text-xs flex items-center justify-center flex-shrink-0 mt-0.5 font-bold">{i + 1}</span>
            <span className="text-[#94A3B8]">{m}</span>
          </motion.div>
        ))}
      </div>

      {data.trendingIn?.length > 0 && (
        <div className="flex items-center gap-1.5 flex-wrap mt-3 pt-3 border-t border-[#2D2D5E]">
          <MapPin className="w-3 h-3 text-[#94A3B8]" />
          <span className="text-[#94A3B8] text-xs">Trending in:</span>
          {data.trendingIn.map((city) => (
            <span key={city} className="text-xs text-white font-medium">{city}</span>
          ))}
        </div>
      )}
    </div>
  );
}
