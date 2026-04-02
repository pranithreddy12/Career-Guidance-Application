import { useState } from 'react';
import { motion } from 'framer-motion';
import { Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { SCENARIO_QUESTIONS } from '@/types';
import { useOnboardingStore } from '@/store/onboardingStore';
import { onboardingApi } from '@/api/student.api';

export default function ScenarioTest({ onNext }: { onNext: () => void }) {
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const { setScenarioAnswer } = useOnboardingStore();

  const handleChange = (idx: number, val: string) => {
    setAnswers((a) => ({ ...a, [`q${idx}`]: val }));
    setScenarioAnswer(`q${idx}`, val);
  };

  const allAnswered = SCENARIO_QUESTIONS.every((_, i) => (answers[`q${i}`] ?? '').trim().length >= 10);

  const handleSubmit = async () => {
    if (!allAnswered) { toast.error('Please answer all questions (at least a sentence each)'); return; }
    setSaving(true);
    try {
      const result = await onboardingApi.saveScenario(answers);
      const score = (result.data as { data?: { score?: number } })?.data?.score;
      if (score) toast.success(`Career maturity score: ${score}/100 🎯`);
      onNext();
    } catch {
      toast.error('Failed to save answers');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="glass p-8 space-y-6">
      <div>
        <h2 className="font-display font-bold text-2xl text-white mb-2">Career Awareness Scenarios</h2>
        <p className="text-[#94A3B8] text-sm">Answer each scenario in 2–3 sentences. There are no right or wrong answers — just be honest.</p>
      </div>

      {SCENARIO_QUESTIONS.map((question, idx) => (
        <motion.div key={idx} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: idx * 0.1 }}>
          <label className="block text-sm font-medium text-white mb-2">
            <span className="inline-flex w-6 h-6 rounded-full bg-[#6366F1]/20 text-[#6366F1] text-xs items-center justify-center font-bold mr-2">{idx + 1}</span>
            {question}
          </label>
          <textarea
            value={answers[`q${idx}`] ?? ''}
            onChange={(e) => handleChange(idx, e.target.value)}
            rows={3}
            placeholder="Share your thoughts..."
            className="input-field resize-none text-sm"
          />
          {(answers[`q${idx}`] ?? '').length > 0 && (answers[`q${idx}`] ?? '').length < 10 && (
            <p className="text-amber-400 text-xs mt-1">Please write at least a sentence</p>
          )}
        </motion.div>
      ))}

      <button onClick={handleSubmit} disabled={saving || !allAnswered} className="btn-primary w-full flex items-center justify-center gap-2 disabled:opacity-50">
        {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
        {saving ? 'AI is evaluating your answers...' : 'Submit & Complete Onboarding'}
      </button>
    </div>
  );
}
