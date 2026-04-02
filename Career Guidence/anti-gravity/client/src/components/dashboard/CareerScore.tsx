import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Info } from 'lucide-react';

interface Props {
  score: number;
  breakdown?: { interestAlignment: number; personalityFit: number; academicMatch: number; skillReadiness: number };
}

export default function CareerScore({ score, breakdown }: Props) {
  const [displayScore, setDisplayScore] = useState(0);
  const color = score >= 71 ? '#22C55E' : score >= 41 ? '#F59E0B' : '#EF4444';
  const circumference = 2 * Math.PI * 45;
  const dashOffset = circumference - (displayScore / 100) * circumference;

  useEffect(() => {
    let start = 0;
    const step = score / 60;
    const timer = setInterval(() => {
      start += step;
      if (start >= score) { setDisplayScore(score); clearInterval(timer); }
      else setDisplayScore(Math.round(start));
    }, 16);
    return () => clearInterval(timer);
  }, [score]);

  return (
    <div className="glass p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold text-white">Career Compatibility</h3>
        <div className="group relative">
          <Info className="w-4 h-4 text-[#94A3B8] cursor-help" />
          {breakdown && (
            <div className="absolute right-0 top-6 w-56 glass p-3 rounded-xl text-xs space-y-1.5 hidden group-hover:block z-20">
              {Object.entries(breakdown).map(([k, v]) => (
                <div key={k} className="flex justify-between">
                  <span className="text-[#94A3B8] capitalize">{k.replace(/([A-Z])/g, ' $1')}</span>
                  <span className="text-white font-semibold">{v}%</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="flex items-center justify-center py-4">
        <div className="relative w-36 h-36">
          <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
            <circle cx="50" cy="50" r="45" fill="none" stroke="#2D2D5E" strokeWidth="8" />
            <motion.circle
              cx="50" cy="50" r="45" fill="none"
              stroke={color} strokeWidth="8"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={dashOffset}
              initial={{ strokeDashoffset: circumference }}
              animate={{ strokeDashoffset: dashOffset }}
              transition={{ duration: 1.5, ease: 'easeOut' }}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="font-display font-black text-3xl" style={{ color }}>{displayScore}</span>
            <span className="text-[#94A3B8] text-xs">/ 100</span>
          </div>
        </div>
      </div>

      <div className="text-center">
        <span className={`badge text-xs ${score >= 71 ? 'badge-success' : score >= 41 ? 'badge-warning' : 'badge-danger'}`}>
          {score >= 71 ? '🟢 Strong Match' : score >= 41 ? '🟡 Good Potential' : '🔴 Needs Work'}
        </span>
      </div>

      {breakdown && (
        <div className="mt-4 space-y-2">
          {Object.entries(breakdown).map(([key, value]) => (
            <div key={key}>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-[#94A3B8] capitalize">{key.replace(/([A-Z])/g, ' $1')}</span>
                <span className="text-white">{value}%</span>
              </div>
              <div className="w-full h-1.5 bg-[#2D2D5E] rounded-full overflow-hidden">
                <motion.div
                  className="h-full rounded-full bg-gradient-to-r from-[#6366F1] to-[#14B8A6]"
                  initial={{ width: 0 }}
                  animate={{ width: `${value}%` }}
                  transition={{ duration: 1, delay: 0.3 }}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
