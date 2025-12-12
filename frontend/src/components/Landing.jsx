import React from "react";
import { useNavigate } from "react-router-dom";
import {
  Sparkles,
  ArrowRight,
  Palette,
  Zap,
  Settings,
  Star,
  ChevronDown,
  Play
} from "lucide-react";

const Landing = () => {
  const navigate = useNavigate();

  return (
    <div className="flex flex-col min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 text-slate-800">
      {/* Background pattern */}
      <div className="absolute inset-0 opacity-5">
        <div className="absolute inset-0 bg-gradient-to-r from-primary-500/10 via-transparent to-secondary-500/10" />
        <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id="gridPattern" x="0" y="0" width="40" height="40" patternUnits="userSpaceOnUse">
              <circle cx="20" cy="20" r="1" fill="currentColor" className="text-primary-400" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#gridPattern)" />
        </svg>
      </div>

      <header className="relative w-full px-6 sm:px-10 py-6 flex items-center justify-between z-10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-secondary-500 rounded-xl flex items-center justify-center">
            <Sparkles className="w-6 h-6 text-white" />
          </div>
          <div className="font-bold text-2xl bg-gradient-to-r from-primary-600 to-secondary-600 bg-clip-text text-transparent">
            Mirai
          </div>
        </div>
        <button
          onClick={() => navigate("/home")}
          className="hidden sm:inline-flex items-center gap-2 px-6 py-3 rounded-full bg-gradient-to-r from-primary-500 to-secondary-500 hover:from-primary-600 hover:to-secondary-600 text-white font-semibold transition-all duration-300 hover:-translate-y-1 hover:shadow-lg"
        >
          Get Started
          <ArrowRight className="w-4 h-4" />
        </button>
      </header>

      <main className="relative flex-1 flex flex-col items-center justify-center px-6 sm:px-8 py-12 z-10">
        <section className="max-w-5xl text-center space-y-8">
          <div className="space-y-6">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-primary-100 text-primary-700 rounded-full text-sm font-medium">
              <Star className="w-4 h-4" />
              AI-Powered Development Tools
            </div>
            <h1 className="text-5xl sm:text-7xl font-bold leading-tight bg-gradient-to-r from-slate-800 via-primary-600 to-secondary-600 bg-clip-text text-transparent">
              Transform Ideas Into
              <br />
              <span className="bg-gradient-to-r from-primary-500 to-secondary-500 bg-clip-text text-transparent">
                Digital Reality
              </span>
            </h1>
            <p className="text-xl sm:text-2xl text-slate-600 max-w-3xl mx-auto leading-relaxed">
              Embrace the future of development with Mirai. Generate stunning portfolios, analyze code quality, and create learning paths with cutting-edge AI technology.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center pt-8">
            <button
              onClick={() => navigate("/home")}
              className="group px-8 py-4 rounded-full bg-gradient-to-r from-primary-500 to-secondary-500 hover:from-primary-600 hover:to-secondary-600 text-white font-bold text-lg transition-all duration-300 hover:-translate-y-2 hover:shadow-2xl hover:shadow-primary-500/25 transform flex items-center gap-2"
            >
              Begin Your Journey
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </button>
            <button
              onClick={() => navigate("/portfolio-generator")}
              className="group px-8 py-4 rounded-full border-2 border-primary-500 text-primary-600 hover:bg-primary-500 hover:text-white font-semibold text-lg transition-all duration-300 hover:-translate-y-1 flex items-center gap-2"
            >
              <Play className="w-5 h-5" />
              Quick Generate
            </button>
          </div>

          {/* Feature highlights */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mt-16">
            <div className="group bg-white/80 backdrop-blur-sm rounded-2xl p-8 shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1 border border-slate-200">
              <div className="w-12 h-12 bg-gradient-to-br from-primary-500 to-secondary-500 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <Palette className="w-6 h-6 text-white" />
              </div>
              <h3 className="font-bold text-xl mb-3 text-slate-800">Portfolio Generation</h3>
              <p className="text-slate-600 leading-relaxed">Create stunning, professional portfolios with modern design and responsive layouts using AI-powered content generation.</p>
            </div>
            <div className="group bg-white/80 backdrop-blur-sm rounded-2xl p-8 shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1 border border-slate-200">
              <div className="w-12 h-12 bg-gradient-to-br from-secondary-500 to-accent-500 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <Zap className="w-6 h-6 text-white" />
              </div>
              <h3 className="font-bold text-xl mb-3 text-slate-800">AI-Powered Analysis</h3>
              <p className="text-slate-600 leading-relaxed">Advanced code analysis, security auditing, and skill gap matching with intelligent insights and actionable recommendations.</p>
            </div>
            <div className="group bg-white/80 backdrop-blur-sm rounded-2xl p-8 shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1 border border-slate-200">
              <div className="w-12 h-12 bg-gradient-to-br from-accent-500 to-primary-500 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <Settings className="w-6 h-6 text-white" />
              </div>
              <h3 className="font-bold text-xl mb-3 text-slate-800">Fully Customizable</h3>
              <p className="text-slate-600 leading-relaxed">Complete control over your projects with interactive diagrams, learning flows, and comprehensive development tools.</p>
            </div>
          </div>

          {/* Scroll indicator */}
          <div className="pt-12">
            <div className="flex flex-col items-center gap-2 text-slate-500">
              <span className="text-sm font-medium">Explore More</span>
              <ChevronDown className="w-5 h-5 animate-bounce" />
            </div>
          </div>
        </section>
      </main>

      <footer className="relative w-full px-6 sm:px-10 py-8 text-center z-10">
        <div className="flex items-center justify-center gap-2 mb-3">
          <Sparkles className="w-4 h-4 text-primary-500" />
          <span className="text-sm text-slate-600 font-medium">Powered by Advanced AI</span>
        </div>
        <p className="text-xs text-slate-500">Mirai - Where Innovation Meets Intelligence</p>
      </footer>
    </div>
  );
};

export default Landing;
