import { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Zap, ArrowRight, Brain, Map, BookOpen, TrendingUp, Star, Users, Award } from 'lucide-react';

// Particle background
function ParticleCanvas() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext('2d')!;
    let particles: { x:number; y:number; vx:number; vy:number; r:number; a:number }[] = [];
    const resize = () => { canvas.width = window.innerWidth; canvas.height = window.innerHeight; };
    resize();
    window.addEventListener('resize', resize);

    for (let i = 0; i < 80; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        vx: (Math.random() - 0.5) * 0.3,
        vy: (Math.random() - 0.5) * 0.3,
        r: Math.random() * 1.5 + 0.5,
        a: Math.random(),
      });
    }

    let raf: number;
    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particles.forEach((p, i) => {
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0) p.x = canvas.width;
        if (p.x > canvas.width) p.x = 0;
        if (p.y < 0) p.y = canvas.height;
        if (p.y > canvas.height) p.y = 0;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(99,102,241,${p.a * 0.6})`;
        ctx.fill();
        particles.slice(i + 1).forEach((q) => {
          const dx = p.x - q.x, dy = p.y - q.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 120) {
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.strokeStyle = `rgba(99,102,241,${(1 - dist / 120) * 0.15})`;
            ctx.lineWidth = 0.5;
            ctx.stroke();
          }
        });
      });
      raf = requestAnimationFrame(draw);
    };
    draw();
    return () => { window.removeEventListener('resize', resize); cancelAnimationFrame(raf); };
  }, []);
  return <canvas ref={ref} className="fixed inset-0 pointer-events-none z-0" />;
}

const features = [
  { icon: Brain, title: 'AI Career Engine', desc: 'GPT-4o analyzes your personality, skills, and interests to suggest the perfect careers for you.' },
  { icon: Map, title: '90-Day Roadmap', desc: 'Get a week-by-week learning plan tailored to bridge the gap between where you are and where you want to be.' },
  { icon: BookOpen, title: 'Smart Courses', desc: 'Curated course recommendations from Udemy, Coursera, NPTEL — matched to your missing skills.' },
  { icon: TrendingUp, title: 'Skill Gap Analysis', desc: 'See exactly which skills you have, which you need, and how to close the gap fast.' },
  { icon: Users, title: 'Peer Stories', desc: 'Real stories from students who made it — from small towns to global careers.' },
  { icon: Award, title: 'PDF Report', desc: 'Download your complete career plan as a professional PDF to share with mentors and parents.' },
];

const stats = [
  { value: '50,000+', label: 'Students Guided' },
  { value: '200+', label: 'Career Paths' },
  { value: '95%', label: 'Satisfaction Rate' },
  { value: '6 AI Models', label: 'Powering Insights' },
];

export default function LandingPage() {
  return (
    <div className="relative min-h-screen overflow-hidden">
      <ParticleCanvas />

      {/* Navbar */}
      <nav className="relative z-10 flex items-center justify-between max-w-7xl mx-auto px-6 py-5">
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#6366F1] to-[#14B8A6] flex items-center justify-center shadow-lg shadow-indigo-500/30">
            <Zap className="w-5 h-5 text-white" />
          </div>
          <span className="font-display font-bold text-xl tracking-wide gradient-text">CareerAssist</span>
        </div>
        <Link to="/auth" className="btn-primary text-sm">Get Started →</Link>
      </nav>

      {/* Hero */}
      <section className="relative z-10 flex flex-col items-center text-center max-w-5xl mx-auto px-6 pt-16 pb-24">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
        >
          <div className="badge-primary mb-6 text-sm px-4 py-2">
            <Zap className="w-3.5 h-3.5" />
            Powered by GPT-4o × Indian Career Intelligence
          </div>
          <h1 className="font-display font-black text-5xl sm:text-7xl leading-[1.05] mb-6">
            Your Career.{' '}
            <span className="gradient-text">Your Path.</span>
          </h1>
          <p className="text-[#94A3B8] text-lg sm:text-xl max-w-2xl mx-auto mb-10 leading-relaxed">
            CareerAssist is an AI-powered career guidance platform built for Indian students. Discover your ideal career, get a personalized roadmap, and start building your future — today.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link to="/auth" className="btn-primary flex items-center gap-2 text-base">
              Start for Free <ArrowRight className="w-4 h-4" />
            </Link>
            <Link to="/auth" className="btn-secondary text-base">
              See How It Works
            </Link>
          </div>
        </motion.div>

        {/* Floating card previews */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.3 }}
          className="mt-16 w-full max-w-3xl"
        >
          <div className="glass p-6 rounded-2xl">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[#6366F1] to-[#14B8A6] flex items-center justify-center text-lg font-bold">A</div>
              <div className="text-left">
                <p className="font-semibold text-white">Arjun, Class 12 — Hyderabad</p>
                <p className="text-[#94A3B8] text-sm">Interests: Technology, Design</p>
              </div>
              <div className="ml-auto badge-success">Profile 92% Complete</div>
            </div>
            <div className="grid grid-cols-3 gap-3">
              {[
                { label: 'Top Career', value: 'Software Engineer', color: 'from-indigo-500 to-purple-500' },
                { label: 'Compatibility', value: '89%', color: 'from-teal-500 to-cyan-500' },
                { label: 'Gap Score', value: '32 Skills', color: 'from-amber-500 to-orange-500' },
              ].map((c) => (
                <div key={c.label} className="glass-light p-3 rounded-xl text-center">
                  <div className={`text-xl font-bold bg-gradient-to-r ${c.color} bg-clip-text text-transparent`}>{c.value}</div>
                  <div className="text-[#94A3B8] text-xs mt-1">{c.label}</div>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      </section>

      {/* Stats */}
      <section className="relative z-10 border-y border-[#2D2D5E] py-12">
        <div className="max-w-5xl mx-auto px-6 grid grid-cols-2 md:grid-cols-4 gap-8">
          {stats.map((s, i) => (
            <motion.div
              key={s.label}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="text-center"
            >
              <div className="font-display font-black text-3xl gradient-text">{s.value}</div>
              <div className="text-[#94A3B8] text-sm mt-1">{s.label}</div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="relative z-10 max-w-6xl mx-auto px-6 py-24">
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} className="text-center mb-16">
          <h2 className="font-display font-bold text-4xl text-white mb-4">
            Everything you need to <span className="gradient-text">launch your career</span>
          </h2>
          <p className="text-[#94A3B8] text-lg">Built specifically for Indian students aged 14–22, in every city, from every background.</p>
        </motion.div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="glass p-6 hover:border-[#6366F1]/50 transition-all duration-300 group"
            >
              <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-[#6366F1]/20 to-[#14B8A6]/20 border border-[#6366F1]/30 flex items-center justify-center mb-4 group-hover:from-[#6366F1]/30 group-hover:to-[#14B8A6]/30 transition-all">
                <f.icon className="w-5 h-5 text-[#6366F1]" />
              </div>
              <h3 className="font-semibold text-white mb-2">{f.title}</h3>
              <p className="text-[#94A3B8] text-sm leading-relaxed">{f.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="relative z-10 max-w-3xl mx-auto px-6 pb-24 text-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          className="glass p-12 rounded-3xl border border-[#6366F1]/30"
          style={{ background: 'linear-gradient(135deg, rgba(99,102,241,0.1), rgba(20,184,166,0.05))' }}
        >
          <div className="flex justify-center gap-1 mb-4">
            {[...Array(5)].map((_, i) => <Star key={i} className="w-5 h-5 text-amber-400 fill-amber-400" />)}
          </div>
          <h2 className="font-display font-bold text-3xl text-white mb-4">
            Your career journey starts in <span className="gradient-text">5 minutes</span>
          </h2>
          <p className="text-[#94A3B8] mb-8">Join thousands of students who have already discovered their path.</p>
          <Link to="/auth" className="btn-primary text-lg px-8 py-4 inline-flex items-center gap-2">
            Begin My Journey <Zap className="w-5 h-5" />
          </Link>
        </motion.div>
      </section>
    </div>
  );
}
