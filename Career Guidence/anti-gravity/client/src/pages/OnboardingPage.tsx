import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle, Loader2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { useOnboardingStore } from '@/store/onboardingStore';
import { onboardingApi } from '@/api/student.api';
import InterestSelector from '@/components/onboarding/InterestSelector';
import PersonalityQuiz from '@/components/onboarding/PersonalityQuiz';
import MarksheetUpload from '@/components/onboarding/MarksheetUpload';
import ScenarioTest from '@/components/onboarding/ScenarioTest';

const STEPS = [
  { id: 1, label: 'Interests' },
  { id: 2, label: 'Personality' },
  { id: 3, label: 'Marksheet' },
  { id: 4, label: 'Scenarios' },
  { id: 5, label: 'Done' },
];

export default function OnboardingPage() {
  const { step, setStep } = useOnboardingStore();
  const navigate = useNavigate();
  const [completing, setCompleting] = useState(false);

  const handleComplete = async () => {
    setCompleting(true);
    try {
      await onboardingApi.complete();
      setStep(5);
      toast.success('Onboarding complete! Welcome to your dashboard 🎉');
      setTimeout(() => navigate('/dashboard'), 1500);
    } catch {
      toast.error('Could not complete onboarding, please try again');
    } finally {
      setCompleting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center px-4 py-12">
      {/* Step indicator */}
      <div className="w-full max-w-2xl mb-10">
        <div className="flex items-center justify-between relative">
          <div className="absolute top-4 left-0 right-0 h-0.5 bg-[#2D2D5E] z-0" />
          <div
            className="absolute top-4 left-0 h-0.5 bg-gradient-to-r from-[#6366F1] to-[#14B8A6] z-0 transition-all duration-500"
            style={{ width: `${((step - 1) / (STEPS.length - 1)) * 100}%` }}
          />
          {STEPS.map((s) => (
            <div key={s.id} className="relative z-10 flex flex-col items-center gap-2">
              <div className={`w-8 h-8 rounded-full border-2 flex items-center justify-center text-xs font-bold transition-all duration-300 ${
                step > s.id ? 'bg-[#14B8A6] border-[#14B8A6] text-white' :
                step === s.id ? 'bg-[#6366F1] border-[#6366F1] text-white shadow-lg shadow-indigo-500/40' :
                'bg-[#1A1A35] border-[#2D2D5E] text-[#94A3B8]'
              }`}>
                {step > s.id ? <CheckCircle className="w-4 h-4" /> : s.id}
              </div>
              <span className={`text-xs font-medium hidden sm:block ${step === s.id ? 'text-white' : 'text-[#94A3B8]'}`}>{s.label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Step content */}
      <div className="w-full max-w-2xl">
        <AnimatePresence mode="wait">
          {step === 1 && (
            <motion.div key="step1" initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -40 }}>
              <InterestSelector onNext={() => setStep(2)} />
            </motion.div>
          )}
          {step === 2 && (
            <motion.div key="step2" initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -40 }}>
              <PersonalityQuiz onNext={() => setStep(3)} />
            </motion.div>
          )}
          {step === 3 && (
            <motion.div key="step3" initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -40 }}>
              <MarksheetUpload onNext={() => setStep(4)} />
            </motion.div>
          )}
          {step === 4 && (
            <motion.div key="step4" initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -40 }}>
              <ScenarioTest onNext={handleComplete} />
            </motion.div>
          )}
          {step === 5 && (
            <motion.div key="step5" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="text-center py-20">
              <div className="w-20 h-20 rounded-full bg-gradient-to-br from-[#6366F1] to-[#14B8A6] flex items-center justify-center mx-auto mb-6 shadow-2xl shadow-indigo-500/40">
                {completing ? <Loader2 className="w-10 h-10 text-white animate-spin" /> : <CheckCircle className="w-10 h-10 text-white" />}
              </div>
              <h2 className="font-display font-bold text-3xl text-white mb-3">You're all set!</h2>
              <p className="text-[#94A3B8]">Taking you to your personalized dashboard...</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
