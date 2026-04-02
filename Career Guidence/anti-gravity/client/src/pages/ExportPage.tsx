import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { Download, FileText, Loader2, Eye } from 'lucide-react';
import { toast } from 'sonner';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import { studentApi, exportApi } from '@/api/student.api';
import { useAuthStore } from '@/store/authStore';

export default function ExportPage() {
  const { user } = useAuthStore();
  const [downloading, setDownloading] = useState(false);

  const { data: dashData, isLoading } = useQuery({
    queryKey: ['dashboard'],
    queryFn: () => studentApi.getDashboard().then((r) => r.data.data),
  });

  const handleDownload = async () => {
    setDownloading(true);
    try {
      const { data } = await exportApi.downloadPdf();
      const url = URL.createObjectURL(new Blob([data], { type: 'application/pdf' }));
      const a = document.createElement('a');
      a.href = url;
      a.download = `CareerAssist_Report_${(user?.name ?? 'Student').replace(/\s+/g, '_')}.pdf`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      toast.success('Report downloaded successfully!');
    } catch {
      toast.error('Failed to generate PDF. Please try again.');
    } finally {
      setDownloading(false);
    }
  };

  const profile = dashData?.profile;
  const careerResult = dashData?.careerResult;
  const roadmap = dashData?.roadmap;
  const suggestions = (careerResult?.suggestions as import('@/types').CareerSuggestion[]) ?? [];

  return (
    <>
      <Navbar />
      <main className="min-h-screen pt-20 pb-12 px-4 max-w-4xl mx-auto">
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <h1 className="font-display font-bold text-3xl text-white mb-2">Export Your Report</h1>
          <p className="text-[#94A3B8]">Download your complete career guidance plan as a professional PDF.</p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          {/* Report contents */}
          <div className="glass p-6">
            <div className="flex items-center gap-2 mb-4">
              <FileText className="w-5 h-5 text-[#6366F1]" />
              <h2 className="font-semibold text-white">What's Included</h2>
            </div>
            <div className="space-y-3">
              {[
                { label: 'Cover Page', desc: 'Branded with your name and date', ready: true },
                { label: 'Profile Summary', desc: 'Traits, interests, maturity score', ready: !!profile },
                { label: 'Top 3 Career Suggestions', desc: 'With compatibility scores', ready: suggestions.length > 0 },
                { label: 'Skill Gap Analysis', desc: 'Visual skills comparison', ready: !!careerResult?.skillGap },
                { label: '90-Day Roadmap', desc: 'Week-by-week learning plan', ready: !!roadmap },
                { label: 'Course Recommendations', desc: 'Top 6 matched courses', ready: !!(dashData?.courseProgress?.length) },
                { label: 'Peer Stories', desc: 'Inspiring student journeys', ready: !!(dashData?.stories?.length) },
              ].map((item) => (
                <div key={item.label} className="flex items-center gap-3">
                  <div className={`w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 ${item.ready ? 'bg-green-500/20' : 'bg-[#2D2D5E]'}`}>
                    {item.ready ? <span className="text-green-400 text-xs">✓</span> : <span className="text-[#94A3B8] text-xs">○</span>}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-white">{item.label}</p>
                    <p className="text-xs text-[#94A3B8]">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Preview card + download */}
          <div className="space-y-4">
            <div className="glass p-6 bg-gradient-to-br from-[#6366F1]/10 to-[#14B8A6]/5 border border-[#6366F1]/30 text-center">
              <div className="w-32 h-44 mx-auto rounded-xl border-2 border-[#6366F1]/40 bg-gradient-to-br from-[#6366F1] to-[#14B8A6] flex flex-col items-center justify-center mb-4 shadow-2xl shadow-indigo-500/30">
                <span className="font-display font-black text-white text-sm tracking-widest">CareerAssist</span>
                <div className="w-8 h-0.5 bg-white/40 my-2" />
                <span className="text-white/70 text-[10px]">Career Report</span>
                <span className="text-white font-semibold text-xs mt-2">{user?.name}</span>
              </div>

              {isLoading ? (
                <div className="flex items-center justify-center gap-2 text-[#94A3B8]">
                  <Loader2 className="w-4 h-4 animate-spin" /> Loading...
                </div>
              ) : (
                <>
                  <button
                    onClick={handleDownload}
                    disabled={downloading}
                    className="btn-primary w-full flex items-center justify-center gap-2 mb-3"
                  >
                    {downloading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
                    {downloading ? 'Generating PDF...' : 'Download PDF Report'}
                  </button>
                  <p className="text-[#94A3B8] text-xs">
                    File: CareerAssist_Report_{(user?.name ?? 'Student').replace(/\s+/g, '_')}.pdf
                  </p>
                </>
              )}
            </div>

            {/* Tips */}
            <div className="glass p-5">
              <div className="flex items-center gap-2 mb-3">
                <Eye className="w-4 h-4 text-[#14B8A6]" />
                <h3 className="text-sm font-medium text-white">Tips for using this report</h3>
              </div>
              <ul className="space-y-1.5">
                {[
                  'Share with your parents for a career conversation',
                  'Discuss with your school counselor',
                  'Use as a reference while preparing for entrance exams',
                  'Re-run the AI after clearing exams to update your report',
                ].map((tip) => (
                  <li key={tip} className="text-xs text-[#94A3B8] flex items-start gap-2">
                    <span className="text-[#14B8A6] mt-0.5">→</span>{tip}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
