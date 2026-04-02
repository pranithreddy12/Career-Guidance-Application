import { useState } from 'react';
import { motion } from 'framer-motion';
import { Check, Loader2, Plus } from 'lucide-react';
import { toast } from 'sonner';
import { INTERESTS } from '@/types';
import { useOnboardingStore } from '@/store/onboardingStore';
import { onboardingApi } from '@/api/student.api';

const INTEREST_ICONS: Record<string, string> = {
  Technology: '💻', Arts: '🎨', Science: '🔬', Business: '💼',
  'Health & Medicine': '🏥', Sports: '⚽', 'Social Work': '🤝',
  Design: '✏️', Law: '⚖️', Finance: '📈', Education: '📚',
  Environment: '🌱', Music: '🎵', Writing: '✍️', Photography: '📷',
  Engineering: '⚙️', Research: '🔍', Entrepreneurship: '🚀',
  'Media & Film': '🎬', Agriculture: '🌾', "I don't know what I like": '🤔',
};

export default function InterestSelector({ onNext }: { onNext: () => void }) {
  const { interests, setInterests } = useOnboardingStore();
  const [selected, setSelected] = useState<string[]>(interests);
  const [other, setOther] = useState('');
  const [saving, setSaving] = useState(false);

  const toggle = (i: string) => {
    setSelected((prev) =>
      prev.includes(i) ? prev.filter((x) => x !== i) : [...prev, i],
    );
  };

  const handleNext = async () => {
    const all = other.trim() ? [...selected, other.trim()] : selected;
    const realInterests = all.filter((x) => x !== "I don't know what I like");
    if (realInterests.length < 1 && !all.includes("I don't know what I like")) {
      toast.error('Please select at least one interest or "I don\'t know"');
      return;
    }
    setSaving(true);
    try {
      await onboardingApi.saveInterests(realInterests, []);
      setInterests(realInterests, []);
      onNext();
    } catch {
      toast.error('Failed to save interests');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="glass p-8">
      <h2 className="font-display font-bold text-2xl text-white mb-2">What excites you?</h2>
      <p className="text-[#94A3B8] text-sm mb-8">
        Select all that apply. This helps us understand your world.
        <span className="text-[#6366F1] ml-1">({selected.length} selected)</span>
      </p>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-6">
        {INTERESTS.map((interest) => {
          const isSelected = selected.includes(interest);
          return (
            <motion.button
              key={interest}
              whileTap={{ scale: 0.96 }}
              onClick={() => toggle(interest)}
              className={`relative flex items-center gap-2.5 p-3.5 rounded-xl border text-sm font-medium transition-all duration-200 text-left ${
                isSelected
                  ? 'bg-[#6366F1]/20 border-[#6366F1] text-white shadow-md shadow-indigo-500/20'
                  : 'bg-[#1A1A35] border-[#2D2D5E] text-[#94A3B8] hover:border-[#6366F1]/50 hover:text-white'
              }`}
            >
              <span className="text-lg">{INTEREST_ICONS[interest] ?? '⭐'}</span>
              <span className="flex-1 leading-snug">{interest}</span>
              {isSelected && (
                <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="w-5 h-5 rounded-full bg-[#6366F1] flex items-center justify-center flex-shrink-0">
                  <Check className="w-3 h-3 text-white" />
                </motion.div>
              )}
            </motion.button>
          );
        })}
      </div>

      {/* Other input */}
      <div className="flex gap-2 mb-8">
        <div className="relative flex-1">
          <Plus className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#94A3B8]" />
          <input
            value={other}
            onChange={(e) => setOther(e.target.value)}
            placeholder="Add another interest..."
            className="input-field pl-9"
          />
        </div>
      </div>

      <button onClick={handleNext} disabled={saving} className="btn-primary w-full flex items-center justify-center gap-2">
        {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
        Continue to Personality Quiz →
      </button>
    </div>
  );
}
