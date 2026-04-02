import { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { motion } from 'framer-motion';
import { Upload, FileText, CheckCircle, Loader2, SkipForward } from 'lucide-react';
import { toast } from 'sonner';
import { uploadApi } from '@/api/student.api';
import { useOnboardingStore } from '@/store/onboardingStore';
import type { OcrData } from '@/types';

export default function MarksheetUpload({ onNext }: { onNext: () => void }) {
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [ocrData, setOcrData] = useState<OcrData | null>(null);
  const { setMarksheetUploaded } = useOnboardingStore();

  const onDrop = useCallback((accepted: File[]) => {
    if (accepted[0]) setFile(accepted[0]);
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop, accept: { 'image/*': [], 'application/pdf': [] }, maxFiles: 1,
  });

  const handleUpload = async () => {
    if (!file) return;
    setUploading(true);
    try {
      const res = await uploadApi.uploadMarksheet(file, setProgress);
      setOcrData(res.data.data?.ocrData as OcrData);
      setMarksheetUploaded(true);
      toast.success('Marksheet processed successfully!');
    } catch {
      toast.error('Upload failed. Please try again or skip.');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="glass p-8">
      <h2 className="font-display font-bold text-2xl text-white mb-2">Upload Your Marksheet</h2>
      <p className="text-[#94A3B8] text-sm mb-8">Optional but recommended. We'll auto-extract your subject scores to improve career matching.</p>

      {!ocrData ? (
        <>
          <div
            {...getRootProps()}
            className={`border-2 border-dashed rounded-2xl p-12 text-center cursor-pointer transition-all duration-200 ${
              isDragActive ? 'border-[#6366F1] bg-[#6366F1]/10' : 'border-[#2D2D5E] hover:border-[#6366F1]/50 hover:bg-[#6366F1]/5'
            }`}
          >
            <input {...getInputProps()} />
            <Upload className="w-10 h-10 text-[#6366F1] mx-auto mb-4" />
            {file ? (
              <div className="flex items-center justify-center gap-2">
                <FileText className="w-4 h-4 text-[#14B8A6]" />
                <span className="text-white font-medium text-sm">{file.name}</span>
              </div>
            ) : (
              <>
                <p className="text-white font-medium mb-1">Drag & drop your marksheet</p>
                <p className="text-[#94A3B8] text-sm">PDF, JPG or PNG — up to 10 MB</p>
              </>
            )}
          </div>

          {file && (
            <div className="mt-4">
              {uploading && (
                <div className="mb-3">
                  <div className="flex justify-between text-xs text-[#94A3B8] mb-1">
                    <span>Uploading & processing...</span><span>{progress}%</span>
                  </div>
                  <div className="w-full h-2 bg-[#2D2D5E] rounded-full overflow-hidden">
                    <motion.div className="h-full bg-gradient-to-r from-[#6366F1] to-[#14B8A6]" animate={{ width: `${progress}%` }} />
                  </div>
                </div>
              )}
              <button onClick={handleUpload} disabled={uploading} className="btn-primary w-full flex items-center justify-center gap-2">
                {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
                {uploading ? 'Processing...' : 'Upload & Analyse'}
              </button>
            </div>
          )}
        </>
      ) : (
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
          <div className="flex items-center gap-3 p-4 bg-green-500/10 border border-green-500/30 rounded-xl">
            <CheckCircle className="w-5 h-5 text-green-400 flex-shrink-0" />
            <div>
              <p className="text-green-400 font-semibold text-sm">Marksheet processed!</p>
              <p className="text-[#94A3B8] text-xs">Overall: {ocrData.overallPercentage}%</p>
            </div>
          </div>
          {Object.keys(ocrData.subjects).length > 0 && (
            <div className="space-y-2">
              <p className="text-sm font-medium text-[#94A3B8]">Extracted Subjects</p>
              {Object.entries(ocrData.subjects).map(([subj, score]) => (
                <div key={subj} className="flex items-center justify-between">
                  <span className="text-sm text-white">{subj}</span>
                  <span className={`badge text-xs ${score >= 75 ? 'badge-success' : score >= 50 ? 'badge-warning' : 'badge-danger'}`}>{score}%</span>
                </div>
              ))}
            </div>
          )}
        </motion.div>
      )}

      <div className="flex gap-3 mt-6">
        {ocrData && <button onClick={onNext} className="btn-primary flex-1">Continue →</button>}
        <button onClick={onNext} className={`flex items-center justify-center gap-1.5 text-[#94A3B8] hover:text-white text-sm transition-colors ${ocrData ? '' : 'w-full btn-secondary'}`}>
          <SkipForward className="w-4 h-4" /> {ocrData ? 'or skip' : 'Skip this step'}
        </button>
      </div>
    </div>
  );
}
