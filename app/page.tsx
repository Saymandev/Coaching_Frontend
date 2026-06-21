import Link from 'next/link';
import { 
  ArrowRight, 
  BrainCircuit, 
  LineChart, 
  GraduationCap, 
  Zap, 
  ShieldCheck 
} from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background text-foreground font-sans selection:bg-brand-500/30">
      {/* Background Effects */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-brand-500/10 blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-blue-500/10 blur-[120px]" />
      </div>

      {/* Navigation */}
      <nav className="relative z-10 border-b border-border bg-background/80 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-brand-400 to-brand-600 flex items-center justify-center shadow-sm">
              <GraduationCap className="h-6 w-6 text-foreground" />
            </div>
            <span className="text-xl font-black uppercase tracking-tighter italic text-foreground">
              Zahid Vai <span className="text-brand-600 dark:text-brand-500">Coaching</span>
            </span>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/login">
              <Button variant="ghost" className="text-xs font-bold uppercase tracking-widest text-muted-foreground hover:text-foreground">
                Admin Login
              </Button>
            </Link>
            <Link href="/student/login">
              <Button className="bg-brand-500 hover:bg-brand-600 text-white dark:text-black text-xs font-black uppercase tracking-widest rounded-xl px-6 shadow-md">
                Student Portal
              </Button>
            </Link>
          </div>
        </div>
      </nav>

      <main className="relative z-10 flex flex-col items-center">
        {/* Hero Section */}
        <section className="w-full max-w-7xl mx-auto px-6 pt-32 pb-24 flex flex-col items-center text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-brand-50 border border-brand-200 dark:bg-brand-950/50 dark:border-brand-900 text-brand-700 dark:text-brand-400 mb-8 shadow-sm">
            <Zap className="h-4 w-4" />
            <span className="text-[10px] font-black uppercase tracking-[0.2em]">Next-Generation Learning Platform</span>
          </div>
          
          <h1 className="text-5xl md:text-7xl font-black uppercase italic tracking-tighter leading-[0.9] mb-8 text-foreground">
            Empowering the <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-500 to-brand-700 dark:from-brand-400 dark:to-brand-600">
              Next Generation
            </span>
          </h1>
          
          <p className="max-w-2xl text-lg md:text-xl text-muted-foreground font-medium mb-12 leading-relaxed">
            Experience education reimagined. With our advanced AI-powered OMR engine, real-time analytics, and expert faculty, we guarantee a transformative journey to academic excellence.
          </p>
          
          <div className="flex flex-col sm:flex-row items-center gap-4">
            <Link href="/student/login">
              <Button className="h-14 px-8 bg-brand-500 hover:bg-brand-600 text-white dark:text-black text-sm font-black uppercase tracking-widest rounded-2xl group shadow-lg shadow-brand-500/20">
                Enter Student Portal
                <ArrowRight className="ml-2 h-5 w-5 transition-transform group-hover:translate-x-1" />
              </Button>
            </Link>
            <Link href="/teacher">
              <Button variant="outline" className="h-14 px-8 bg-background border-border hover:bg-accent text-foreground text-sm font-black uppercase tracking-widest rounded-2xl shadow-sm">
                Faculty Access
              </Button>
            </Link>
          </div>
        </section>

        {/* Statistics Banner */}
        <section className="w-full border-y border-border bg-muted/30 backdrop-blur-md">
          <div className="max-w-7xl mx-auto px-6 py-12">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8 divide-x divide-border">
              {[
                { label: "Active Students", value: "10,000+" },
                { label: "Success Rate", value: "98.5%" },
                { label: "Expert Teachers", value: "50+" },
                { label: "Exams Conducted", value: "1M+" }
              ].map((stat, i) => (
                <div key={i} className="flex flex-col items-center justify-center text-center px-4">
                  <span className="text-3xl md:text-5xl font-black text-foreground tracking-tighter mb-2">{stat.value}</span>
                  <span className="text-[10px] font-black text-brand-600 dark:text-brand-500 uppercase tracking-[0.2em]">{stat.label}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section className="w-full max-w-7xl mx-auto px-6 py-32">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-5xl font-black uppercase italic tracking-tighter mb-4 text-foreground">
              Institutional <span className="text-brand-600 dark:text-brand-500">Excellence</span>
            </h2>
            <p className="text-muted-foreground font-medium max-w-2xl mx-auto">
              Built on a foundation of cutting-edge technology to provide unmatched educational experiences.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                icon: <BrainCircuit className="h-8 w-8 text-brand-600 dark:text-brand-400" />,
                title: "AI-Powered OMR",
                description: "Lightning-fast, bulletproof optical mark recognition for instant and flawless grading."
              },
              {
                icon: <LineChart className="h-8 w-8 text-blue-600 dark:text-blue-400" />,
                title: "Real-Time Analytics",
                description: "Deep insights into student performance, identifying weaknesses before they become problems."
              },
              {
                icon: <ShieldCheck className="h-8 w-8 text-amber-600 dark:text-amber-400" />,
                title: "Secure Infrastructure",
                description: "Enterprise-grade security ensuring all student data and examination records are completely protected."
              }
            ].map((feature, i) => (
              <div key={i} className="p-8 rounded-[2rem] bg-card border border-border shadow-sm hover:border-brand-500/30 hover:shadow-md transition-all group">
                <div className="w-16 h-16 rounded-2xl bg-muted border border-border flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                  {feature.icon}
                </div>
                <h3 className="text-xl font-black uppercase tracking-widest mb-3 text-foreground">{feature.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{feature.description}</p>
              </div>
            ))}
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-border bg-muted/50 mt-20">
        <div className="max-w-7xl mx-auto px-6 py-12 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-3 text-muted-foreground">
            <GraduationCap className="h-5 w-5" />
            <span className="text-sm font-black uppercase tracking-widest">
              Zahid Vai Coaching © {new Date().getFullYear()}
            </span>
          </div>
          <div className="flex gap-6 text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
            <Link href="#" className="hover:text-brand-600 dark:hover:text-brand-400 transition-colors">Privacy Policy</Link>
            <Link href="#" className="hover:text-brand-600 dark:hover:text-brand-400 transition-colors">Terms of Service</Link>
            <Link href="#" className="hover:text-brand-600 dark:hover:text-brand-400 transition-colors">Contact Support</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
