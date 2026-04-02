import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronRight, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { QUIZ_QUESTIONS } from '@/types';
import { useOnboardingStore } from '@/store/onboardingStore';
import { onboardingApi } from '@/api/student.api';

export default function PersonalityQuiz({ onNext }: { onNext: () => void }) {
  const [current, setCurrent] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const { setQuizAnswer } = useOnboardingStore();
  const q = QUIZ_QUESTIONS[current];
  const total = QUIZ_QUESTIONS.length;
  const progress = ((current) / total) * 100;

  const handleSelect = (trait: string) => {
    const updated = { ...answers, [q.id]: trait };
    setAnswers(updated);
    setQuizAnswer(q.id, trait);
    setTimeout(async () => {
      if (current < total - 1) {
        setCurrent((c) => c + 1);
      } else {
        setSaving(true);
        try {
          // Group answers by trait
          const grouped: Record<string, string[]> = {};
          Object.values(updated).forEach((t) => {
            grouped[t] = [...(grouped[t] ?? []), t];
          });
          await onboardingApi.saveQuiz(grouped);
          onNext();
        } catch {
          toast.error('Failed to save quiz answers');
        } finally {
          setSaving(false);
        }
      }
    }, 300);
  };

  return (
    <div className="glass p-8">
      {/* Progress bar */}
      <div className="flex items-center justify-between text-xs text-[#94A3B8] mb-3">
        <span>Question {current + 1} of {total}</span>
        <span>{Math.round(progress)}% complete</span>
      </div>
      <div className="w-full h-2 bg-[#2D2D5E] rounded-full mb-8 overflow-hidden">
        <motion.div
          className="h-full bg-gradient-to-r from-[#6366F1] to-[#14B8A6] rounded-full"
          animate={{ width: `${progress}%` }}
          transition={{ duration: 0.4 }}
        />
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={q.id}
          initial={{ opacity: 0, x: 40 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -40 }}
          transition={{ duration: 0.25 }}
        >
          <h2 className="font-display font-bold text-xl text-white mb-8 leading-snug">{q.question}</h2>
          <div className="space-y-3">
            {q.options.map((opt) => (
              <motion.button
                key={opt.trait}
                whileHover={{ x: 4 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => handleSelect(opt.trait)}
                disabled={saving}
                className={`w-full flex items-center justify-between p-4 rounded-xl border text-left transition-all duration-200 group ${
                  answers[q.id] === opt.trait
                    ? 'bg-[#6366F1]/20 border-[#6366F1] text-white'
                    : 'bg-[#1A1A35] border-[#2D2D5E] text-[#94A3B8] hover:border-[#6366F1]/50 hover:text-white'
                }`}
              >
                <span className="text-sm font-medium">{opt.label}</span>
                <ChevronRight className="w-4 h-4 opacity-40 group-hover:opacity-100 transition-opacity" />
              </motion.button>
            ))}
          </div>
        </motion.div>
      </AnimatePresence>

      {saving && (
        <div className="flex items-center justify-center gap-2 mt-6 text-[#94A3B8]">
          <Loader2 className="w-4 h-4 animate-spin" /> Saving your answers...
        </div>
      )}
    </div>
  );
}
