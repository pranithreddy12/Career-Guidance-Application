import { Zap, Github, Twitter, Mail } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="border-t border-[#2D2D5E] mt-auto py-8 px-4">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-md bg-gradient-to-br from-[#6366F1] to-[#14B8A6] flex items-center justify-center">
            <Zap className="w-3 h-3 text-white" />
          </div>
          <span className="font-display font-semibold gradient-text text-sm">CareerAssist</span>
        </div>
        <p className="text-[#94A3B8] text-xs">Your career, your path. © {new Date().getFullYear()} CareerAssist</p>
        <div className="flex items-center gap-3">
          {[Github, Twitter, Mail].map((Icon, i) => (
            <button key={i} className="text-[#94A3B8] hover:text-[#6366F1] transition-colors">
              <Icon className="w-4 h-4" />
            </button>
          ))}
        </div>
      </div>
    </footer>
  );
}
