import { useParams, Link } from 'react-router-dom';
import { useQuery, useMutation } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { ArrowLeft, Clock, Zap, Star, BookOpen, TrendingUp, CheckCircle, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import SkillGapChart from '@/components/dashboard/SkillGapChart';
import { careerApi } from '@/api/career.api';
import { studentApi } from '@/api/student.api';

export default function CareerDetailPage() {
  const { id } = useParams<{ id: string }>();

  const { data: dashData } = useQuery({
    queryKey: ['dashboard'],
    queryFn: () => studentApi.getDashboard().then((r) => r.data.data),
  });

  const { data: skillGapData, isLoading: skillGapLoading } = useQuery({
    queryKey: ['skillGap', id],
    queryFn: () => careerApi.getSkillGap(id!).then((r) => r.data.data),
    enabled: !!id,
  });

  const { data: dailyLifeData, isLoading: dailyLoading } = useQuery({
    queryKey: ['dailyLife', id],
    queryFn: () => careerApi.getDailyLife(id!).then((r) => r.data.data),
    enabled: !!id,
  });

  const selectMutation = useMutation({
    mutationFn: () => careerApi.selectCareer(id!),
    onSuccess: () => toast.success('Career goal set! Now generate your roadmap from the dashboard.'),
    onError: () => toast.error('Failed to set career goal'),
  });

  const careerResult = dashData?.careerResult;
  const suggestions = (careerResult?.suggestions ?? []) as import('@/types').CareerSuggestion[];
  const career = suggestions[parseInt(id ?? '0', 10)];

  if (!career) return (
    <>
      <Navbar />
      <div className="min-h-screen flex items-center justify-center pt-20">
        <div className="glass p-10 text-center">
          <p className="text-[#94A3B8]">Career not found. <Link to="/dashboard" className="text-[#6366F1] hover:underline">Go to dashboard</Link></p>
        </div>
      </div>
    </>
  );

  const demandColor = career.demandLevel === 'high' ? 'badge-success' : career.demandLevel === 'medium' ? 'badge-warning' : 'badge-danger';

  return (
    <>
      <Navbar />
      <main className="min-h-screen pt-20 pb-12 px-4 max-w-5xl mx-auto">
        <Link to="/dashboard" className="flex items-center gap-2 text-[#94A3B8] hover:text-white transition-colors mb-6 text-sm">
          <ArrowLeft className="w-4 h-4" /> Back to Dashboard
        </Link>

        {/* Hero */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass p-8 mb-6">
          <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <h1 className="font-display font-bold text-3xl text-white">{career.career}</h1>
                <span className={`badge text-xs ${demandColor}`}>{career.demandLevel} demand</span>
              </div>
              <p className="text-[#94A3B8] text-sm max-w-2xl leading-relaxed">{career.description}</p>
            </div>
            <div className="text-center">
              <div className="font-display font-black text-4xl gradient-text">{career.compatibilityScore}%</div>
              <div className="text-[#94A3B8] text-xs">Compatibility</div>
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
            {[
              { label: 'Avg. Salary', value: career.averageSalary, icon: TrendingUp },
              { label: 'Time to Entry', value: career.timeToEntry, icon: Clock },
              { label: 'Education', value: career.educationPath.split('.')[0], icon: BookOpen },
              { label: 'Compatibility', value: `${career.compatibilityScore}/100`, icon: Star },
            ].map(({ label, value, icon: Icon }) => (
              <div key={label} className="glass-light p-3 rounded-xl">
                <Icon className="w-4 h-4 text-[#6366F1] mb-1" />
                <p className="text-xs text-[#94A3B8]">{label}</p>
                <p className="text-sm font-semibold text-white mt-0.5 line-clamp-2">{value}</p>
              </div>
            ))}
          </div>

          <button
            onClick={() => selectMutation.mutate()}
            disabled={selectMutation.isPending}
            className="btn-primary mt-6 flex items-center gap-2"
          >
            {selectMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Zap className="w-4 h-4" />}
            Set as My Career Goal
          </button>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Why it fits */}
          <div className="glass p-6">
            <h2 className="font-semibold text-white mb-4">Why It Fits You</h2>
            <div className="space-y-2">
              {career.whyItFits.map((r) => (
                <div key={r} className="flex items-start gap-2">
                  <CheckCircle className="w-4 h-4 text-[#14B8A6] flex-shrink-0 mt-0.5" />
                  <span className="text-sm text-[#94A3B8]">{r}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Key skills */}
          <div className="glass p-6">
            <h2 className="font-semibold text-white mb-4">Key Skills Required</h2>
            <div className="flex flex-wrap gap-2">
              {career.keySkillsRequired.map((s) => (
                <span key={s} className="badge-primary text-xs">{s}</span>
              ))}
            </div>
            <div className="mt-4 pt-4 border-t border-[#2D2D5E]">
              <p className="text-xs text-[#94A3B8] mb-2 font-medium">Education Path</p>
              <p className="text-sm text-white">{career.educationPath}</p>
            </div>
          </div>

          {/* Day in the life */}
          <div className="glass p-6 md:col-span-2">
            <div className="flex items-center gap-2 mb-4">
              <Clock className="w-4 h-4 text-[#14B8A6]" />
              <h2 className="font-semibold text-white">A Day in the Life</h2>
            </div>
            {dailyLoading ? (
              <div className="flex items-center gap-2 text-[#94A3B8]"><Loader2 className="w-4 h-4 animate-spin" /> Generating your daily life preview...</div>
            ) : dailyLifeData ? (
              <>
                <p className="text-[#94A3B8] text-sm leading-relaxed mb-6">{dailyLifeData.narrative}</p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  {dailyLifeData.timeline?.map((entry) => (
                    <div key={entry.time} className="flex items-start gap-3 glass-light p-3 rounded-lg">
                      <span className="text-[#6366F1] text-xs font-bold w-16 flex-shrink-0">{entry.time}</span>
                      <span className="text-sm text-[#94A3B8]">{entry.activity}</span>
                    </div>
                  ))}
                </div>
                <div className="grid grid-cols-2 gap-4 mt-4 pt-4 border-t border-[#2D2D5E]">
                  <div>
                    <p className="text-xs font-medium text-green-400 mb-1">Best Part</p>
                    <p className="text-sm text-[#94A3B8]">{dailyLifeData.bestPart}</p>
                  </div>
                  <div>
                    <p className="text-xs font-medium text-amber-400 mb-1">Biggest Challenge</p>
                    <p className="text-sm text-[#94A3B8]">{dailyLifeData.hardestPart}</p>
                  </div>
                </div>
              </>
            ) : (
              <p className="text-[#94A3B8] text-sm">{career.dailyLifePreview}</p>
            )}
          </div>

          {/* Skill gap */}
          {skillGapLoading ? (
            <div className="glass p-6 flex items-center gap-2 text-[#94A3B8] md:col-span-2">
              <Loader2 className="w-4 h-4 animate-spin" /> Analysing skill gap...
            </div>
          ) : skillGapData ? (
            <div className="md:col-span-2"><SkillGapChart skillGap={skillGapData} /></div>
          ) : null}

          {/* Famous examples */}
          <div className="glass p-6">
            <h2 className="font-semibold text-white mb-4">Famous Examples</h2>
            <div className="flex flex-wrap gap-2">
              {career.famousExamples.map((e) => (
                <span key={e} className="badge-accent text-xs">{e}</span>
              ))}
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
