import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import { Loader2, Map, Zap, ArrowRight, BookOpen, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import CareerScore from '@/components/dashboard/CareerScore';
import StrengthWeaknessMap from '@/components/dashboard/StrengthWeaknessMap';
import RoadmapTimeline from '@/components/dashboard/RoadmapTimeline';
import MicroPlan30Days from '@/components/dashboard/MicroPlan30Days';
import CourseCard from '@/components/dashboard/CourseCard';
import PeopleLikeYou from '@/components/dashboard/PeopleLikeYou';
import FuturePositionCard from '@/components/dashboard/FuturePosition';
import SkillGapChart from '@/components/dashboard/SkillGapChart';
import { studentApi } from '@/api/student.api';
import { careerApi } from '@/api/career.api';
import { roadmapApi } from '@/api/roadmap.api';
import { courseApi } from '@/api/course.api';
import { useAuthStore } from '@/store/authStore';
import type { CareerSuggestion } from '@/types';

export default function DashboardPage() {
  const { user } = useAuthStore();
  const navigate = useNavigate();
  const qc = useQueryClient();

  const { data: dashData, isLoading } = useQuery({
    queryKey: ['dashboard'],
    queryFn: () => studentApi.getDashboard().then((r) => r.data.data),
  });

  const { data: courseProgress } = useQuery({
    queryKey: ['courseProgress'],
    queryFn: () => courseApi.getProgress().then((r) => r.data.data ?? []),
  });

  const suggestMutation = useMutation({
    mutationFn: () => careerApi.suggest(),
    onSuccess: () => { toast.success('Career suggestions generated!'); qc.invalidateQueries({ queryKey: ['dashboard'] }); },
    onError: () => toast.error('Failed to generate suggestions'),
  });

  const generateRoadmapMutation = useMutation({
    mutationFn: (goal: string) => roadmapApi.generate(goal),
    onSuccess: () => { toast.success('90-day roadmap generated!'); qc.invalidateQueries({ queryKey: ['dashboard'] }); },
  });

  if (isLoading) return (
    <div className="min-h-screen flex items-center justify-center">
      <Loader2 className="w-10 h-10 text-[#6366F1] animate-spin" />
    </div>
  );

  const profile = dashData?.profile;
  const careerResult = dashData?.careerResult;
  const roadmap = dashData?.roadmap;
  const stories = dashData?.stories ?? [];
  const suggestions = (careerResult?.suggestions ?? []) as CareerSuggestion[];
  const topCareer = suggestions[0];
  const selectedIdx = profile?.selectedCareerId ? parseInt(profile.selectedCareerId) : 0;
  const selectedCareer = suggestions[selectedIdx];

  // Onboarding incomplete
  if (!dashData?.onboarding?.completed) {
    return (
      <>
        <Navbar />
        <div className="min-h-screen flex items-center justify-center text-center px-4 pt-20">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass p-10 max-w-md">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#6366F1] to-[#14B8A6] flex items-center justify-center mx-auto mb-5">
              <Zap className="w-8 h-8 text-white" />
            </div>
            <h2 className="font-display font-bold text-2xl text-white mb-3">Complete Your Onboarding</h2>
            <p className="text-[#94A3B8] mb-6">Set up your profile to unlock your personalized career guidance.</p>
            <button onClick={() => navigate('/onboarding')} className="btn-primary w-full">Start Onboarding →</button>
          </motion.div>
        </div>
        <Footer />
      </>
    );
  }

  return (
    <>
      <Navbar />
      <main className="min-h-screen pt-20 pb-12 px-4 max-w-7xl mx-auto">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <h1 className="font-display font-bold text-3xl text-white">
            Hey {user?.name?.split(' ')[0]} 👋
          </h1>
          <p className="text-[#94A3B8] mt-1">
            {selectedCareer ? `You're on your way to becoming a ${selectedCareer.career}` : 'Let\'s discover your perfect career path'}
          </p>
        </motion.div>

        {/* No career results yet */}
        {!careerResult && (
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="glass p-8 text-center mb-8">
            <AlertCircle className="w-10 h-10 text-[#6366F1] mx-auto mb-4" />
            <h2 className="font-display font-bold text-xl text-white mb-2">Generate Your Career Suggestions</h2>
            <p className="text-[#94A3B8] mb-5">Let our AI analyze your profile and suggest the best career paths for you.</p>
            <button
              onClick={() => suggestMutation.mutate()}
              disabled={suggestMutation.isPending}
              className="btn-primary flex items-center gap-2 mx-auto"
            >
              {suggestMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Zap className="w-4 h-4" />}
              Generate My Career Suggestions
            </button>
          </motion.div>
        )}

        {/* Main 3-column grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* LEFT: Career cards + actions */}
          <div className="lg:col-span-1 space-y-6">
            {careerResult && (
              <CareerScore
                score={careerResult.compatibilityScore}
                breakdown={{ interestAlignment: 78, personalityFit: 82, academicMatch: 74, skillReadiness: 69 }}
              />
            )}

            {profile && (
              <StrengthWeaknessMap strengths={profile.strengths} weaknesses={profile.weaknesses} />
            )}

            {careerResult?.futurePosition && (
              <FuturePositionCard data={careerResult.futurePosition as import('@/types').FuturePosition} />
            )}

            {/* Career suggestions mini list */}
            {suggestions.length > 0 && (
              <div className="glass p-5">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-semibold text-white text-sm">Top Careers</h3>
                  <Link to="/career/0" className="text-[#6366F1] text-xs hover:underline">View all</Link>
                </div>
                <div className="space-y-2">
                  {suggestions.slice(0, 4).map((c, idx) => (
                    <Link
                      key={idx}
                      to={`/career/${idx}`}
                      className="flex items-center justify-between p-2.5 rounded-lg hover:bg-[#6366F1]/10 transition-colors group"
                    >
                      <div>
                        <p className="text-sm font-medium text-white group-hover:text-[#6366F1]">{c.career}</p>
                        <p className="text-[#94A3B8] text-xs">{c.demandLevel} demand</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-[#14B8A6]">{c.compatibilityScore}%</span>
                        <ArrowRight className="w-3 h-3 text-[#94A3B8] group-hover:text-[#6366F1]" />
                      </div>
                    </Link>
                  ))}
                </div>

                {selectedCareer && !roadmap && (
                  <button
                    onClick={() => generateRoadmapMutation.mutate(selectedCareer.career)}
                    disabled={generateRoadmapMutation.isPending}
                    className="btn-accent w-full mt-3 flex items-center justify-center gap-2 text-sm py-2"
                  >
                    {generateRoadmapMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Map className="w-4 h-4" />}
                    Generate Roadmap
                  </button>
                )}
              </div>
            )}
          </div>

          {/* CENTER: Roadmap + Courses */}
          <div className="lg:col-span-1 space-y-6">
            {roadmap ? (
              <>
                <RoadmapTimeline roadmap={roadmap} />
                <MicroPlan30Days roadmap={roadmap} />
              </>
            ) : (
              <div className="glass p-8 text-center">
                <Map className="w-12 h-12 text-[#94A3B8] mx-auto mb-4" />
                <p className="text-white font-medium mb-2">No Roadmap Yet</p>
                <p className="text-[#94A3B8] text-sm">Select a career goal and generate your personalized 90-day roadmap.</p>
              </div>
            )}

            <PeopleLikeYou stories={stories} />
          </div>

          {/* RIGHT: Courses + Skills */}
          <div className="lg:col-span-1 space-y-6">
            {careerResult?.skillGap && (
              <SkillGapChart skillGap={careerResult.skillGap as import('@/types').SkillGap} />
            )}

            <div className="glass p-5">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-white text-sm">Courses In Progress</h3>
                <Link to="/courses" className="text-[#6366F1] text-xs hover:underline flex items-center gap-1">
                  <BookOpen className="w-3 h-3" /> Browse All
                </Link>
              </div>
              {courseProgress && courseProgress.length > 0 ? (
                <div className="space-y-3">
                  {courseProgress.slice(0, 3).map((cp) => (
                    <CourseCard key={cp.id} course={cp.course} progress={cp} />
                  ))}
                </div>
              ) : (
                <div className="text-center py-6">
                  <BookOpen className="w-8 h-8 text-[#94A3B8] mx-auto mb-2" />
                  <p className="text-[#94A3B8] text-sm">No courses started yet.</p>
                  <Link to="/courses" className="text-[#6366F1] text-sm hover:underline mt-1 inline-block">Browse courses →</Link>
                </div>
              )}
            </div>

            {/* Export card */}
            <div className="glass p-5 bg-gradient-to-br from-[#6366F1]/10 to-[#14B8A6]/5 border border-[#6366F1]/30">
              <h3 className="font-semibold text-white text-sm mb-2">📄 Download Your Report</h3>
              <p className="text-[#94A3B8] text-xs mb-3">Export your complete career plan as a PDF to share with parents and mentors.</p>
              <Link to="/export" className="btn-primary text-sm py-2 w-full text-center block">Export PDF Report</Link>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
