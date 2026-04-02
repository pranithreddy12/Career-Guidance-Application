import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, User, Briefcase } from 'lucide-react';
import type { PeerStory } from '@/types';

export default function PeopleLikeYou({ stories }: { stories: PeerStory[] }) {
  const [expanded, setExpanded] = useState<string | null>(null);

  return (
    <div className="glass p-6">
      <h3 className="font-semibold text-white mb-4">People Like You</h3>
      <div className="space-y-3">
        {stories.slice(0, 4).map((story) => (
          <div key={story.id} className="border border-[#2D2D5E] rounded-xl overflow-hidden hover:border-[#14B8A6]/40 transition-colors">
            <button
              className="w-full flex items-center gap-3 p-3 text-left"
              onClick={() => setExpanded(expanded === story.id ? null : story.id)}
            >
              <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#14B8A6]/30 to-[#6366F1]/30 flex items-center justify-center flex-shrink-0">
                <User className="w-4 h-4 text-[#14B8A6]" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-white">{story.name}</p>
                <div className="flex items-center gap-1 text-[#14B8A6] text-xs">
                  <Briefcase className="w-3 h-3" />{story.career}
                </div>
              </div>
              <ChevronDown className={`w-4 h-4 text-[#94A3B8] transition-transform ${expanded === story.id ? 'rotate-180' : ''}`} />
            </button>

            <AnimatePresence>
              {expanded === story.id && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  className="overflow-hidden"
                >
                  <div className="px-3 pb-3 space-y-2">
                    <p className="text-[#94A3B8] text-xs">{story.background}</p>
                    <p className="text-white text-sm leading-relaxed">{story.story}</p>
                    <div className="flex flex-wrap gap-1">
                      {story.tags.map((t) => <span key={t} className="badge-accent text-[10px] px-2 py-0.5">{t}</span>)}
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        ))}
      </div>
    </div>
  );
}
