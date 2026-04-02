import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { Loader2, Save, User, School, BookOpen } from 'lucide-react';
import { toast } from 'sonner';
import { RadarChart, PolarGrid, PolarAngleAxis, Radar, ResponsiveContainer } from 'recharts';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import { studentApi } from '@/api/student.api';
import { useAuthStore } from '@/store/authStore';
import type { TraitScores } from '@/types';

export default function ProfilePage() {
  const { user } = useAuthStore();
  const qc = useQueryClient();
  const [editing, setEditing] = useState(false);

  const { data: profile, isLoading } = useQuery({
    queryKey: ['profile'],
    queryFn: () => studentApi.getProfile().then((r) => r.data.data),
  });

  const { register, handleSubmit, formState: { isSubmitting } } = useForm({
    values: { name: user?.name ?? '', grade: profile?.grade ?? '', school: profile?.school ?? '', bio: profile?.bio ?? '' },
  });

  const mutation = useMutation({
    mutationFn: (data: Record<string, string>) => studentApi.updateProfile(data),
    onSuccess: () => { toast.success('Profile updated!'); setEditing(false); qc.invalidateQueries({ queryKey: ['profile'] }); },
    onError: () => toast.error('Failed to update profile'),
  });

  const traits = (profile?.quizScores ?? {}) as Partial<TraitScores>;
  const radarData = Object.entries(traits).map(([key, value]) => ({
    subject: key.replace(/([A-Z])/g, ' $1').replace(/^./, (c) => c.toUpperCase()),
    value: value ?? 0,
    fullMark: 100,
  }));

  // Completeness
  const fields = [profile?.grade, profile?.school, profile?.interests?.length, profile?.quizScores, profile?.careerMaturity, profile?.marksheetUrl];
  const completeness = Math.round((fields.filter(Boolean).length / fields.length) * 100);

  if (isLoading) return (
    <div className="min-h-screen flex items-center justify-center">
      <Loader2 className="w-8 h-8 text-[#6366F1] animate-spin" />
    </div>
  );

  return (
    <>
      <Navbar />
      <main className="min-h-screen pt-20 pb-12 px-4 max-w-4xl mx-auto">
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="mb-6">
          <h1 className="font-display font-bold text-3xl text-white">My Profile</h1>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Left: Avatar + completeness */}
          <div className="space-y-4">
            <div className="glass p-6 text-center">
              <div className="w-20 h-20 rounded-full bg-gradient-to-br from-[#6366F1] to-[#14B8A6] flex items-center justify-center mx-auto mb-4 text-3xl font-bold text-white shadow-xl shadow-indigo-500/30">
                {user?.name?.charAt(0).toUpperCase()}
              </div>
              <h2 className="font-semibold text-white text-lg">{user?.name}</h2>
              <p className="text-[#94A3B8] text-sm">{user?.email}</p>
              {profile?.grade && <span className="badge-primary text-xs mt-2 inline-block">{profile.grade}</span>}

              <div className="mt-4">
                <div className="flex justify-between text-xs text-[#94A3B8] mb-1">
                  <span>Profile Completeness</span><span>{completeness}%</span>
                </div>
                <div className="w-full h-2 bg-[#2D2D5E] rounded-full overflow-hidden">
                  <motion.div className="h-full bg-gradient-to-r from-[#6366F1] to-[#14B8A6]" animate={{ width: `${completeness}%` }} transition={{ duration: 1 }} />
                </div>
              </div>
            </div>

            {/* Career maturity */}
            {profile?.careerMaturity != null && (
              <div className="glass p-5 text-center">
                <p className="text-xs text-[#94A3B8] mb-1">Career Maturity Score</p>
                <div className="font-display font-black text-4xl gradient-text">{profile.careerMaturity}</div>
                <p className="text-xs text-[#94A3B8] mt-1">out of 100</p>
              </div>
            )}

            {/* Interests */}
            {profile?.interests?.length ? (
              <div className="glass p-5">
                <p className="text-xs font-medium text-[#94A3B8] mb-2">Interests</p>
                <div className="flex flex-wrap gap-1.5">
                  {profile.interests.map((i) => <span key={i} className="badge-primary text-xs">{i}</span>)}
                </div>
              </div>
            ) : null}

            {/* Academic performance */}
            {profile?.ocrData && (
              <div className="glass p-5">
                <div className="flex items-center gap-2 mb-3">
                  <BookOpen className="w-4 h-4 text-[#14B8A6]" />
                  <p className="text-sm font-medium text-white">Academic Performance</p>
                </div>
                <p className="text-[#94A3B8] text-xs mb-2">Overall: {(profile.ocrData as { overallPercentage?: number }).overallPercentage ?? '--'}%</p>
                {Object.entries((profile.ocrData as { subjects?: Record<string, number> }).subjects ?? {}).map(([subj, score]) => (
                  <div key={subj} className="flex items-center justify-between mb-1">
                    <span className="text-xs text-[#94A3B8]">{subj}</span>
                    <span className={`text-xs font-semibold ${score >= 75 ? 'text-green-400' : score >= 50 ? 'text-amber-400' : 'text-red-400'}`}>{score}%</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Right: Edit form + Radar */}
          <div className="md:col-span-2 space-y-6">
            {/* Editable info */}
            <div className="glass p-6">
              <div className="flex items-center justify-between mb-5">
                <h3 className="font-semibold text-white flex items-center gap-2"><User className="w-4 h-4 text-[#6366F1]" /> Personal Info</h3>
                {!editing && (
                  <button onClick={() => setEditing(true)} className="btn-secondary text-xs py-1.5 px-3">Edit</button>
                )}
              </div>
              <form onSubmit={handleSubmit((d) => mutation.mutate(d))} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-[#94A3B8] mb-1.5">Full Name</label>
                    <input {...register('name')} disabled={!editing} className="input-field text-sm disabled:opacity-60" />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#94A3B8] mb-1.5">Grade / Class</label>
                    <input {...register('grade')} disabled={!editing} placeholder="e.g. Class 12 / 1st Year" className="input-field text-sm disabled:opacity-60" />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#94A3B8] mb-1.5 flex items-center gap-1"><School className="w-3 h-3" /> School / College</label>
                  <input {...register('school')} disabled={!editing} placeholder="Your school or college name" className="input-field text-sm disabled:opacity-60" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#94A3B8] mb-1.5">Short Bio</label>
                  <textarea {...register('bio')} disabled={!editing} rows={3} placeholder="Tell us a bit about yourself..." className="input-field text-sm resize-none disabled:opacity-60" />
                </div>
                {editing && (
                  <div className="flex gap-3">
                    <button type="submit" disabled={isSubmitting} className="btn-primary flex items-center gap-2 text-sm py-2">
                      {isSubmitting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
                      Save Changes
                    </button>
                    <button type="button" onClick={() => setEditing(false)} className="btn-secondary text-sm py-2">Cancel</button>
                  </div>
                )}
              </form>
            </div>

            {/* Radar chart */}
            {radarData.length > 0 && (
              <div className="glass p-6">
                <h3 className="font-semibold text-white mb-4">Personality Trait Radar</h3>
                <ResponsiveContainer width="100%" height={260}>
                  <RadarChart data={radarData}>
                    <PolarGrid stroke="#2D2D5E" />
                    <PolarAngleAxis dataKey="subject" tick={{ fill: '#94A3B8', fontSize: 11 }} />
                    <Radar name="Traits" dataKey="value" stroke="#6366F1" fill="#6366F1" fillOpacity={0.2} strokeWidth={2} />
                  </RadarChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
