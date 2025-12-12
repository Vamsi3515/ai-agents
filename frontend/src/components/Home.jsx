import React from "react";
import { useNavigate } from "react-router-dom";
import {
  Palette,
  Sprout,
  Search,
  Shield,
  BarChart3,
  GitBranch,
  ArrowRight,
  Sparkles,
  Zap,
  Target
} from "lucide-react";

const cards = [
  {
    title: "Portfolio Generator",
    description:
      "Transform your profile, projects and skills into a magnificent portfolio codebase with modern design and professional presentation.",
    route: "/portfolio-generator",
    icon: Palette,
    gradient: "from-primary-500 to-secondary-500",
    category: "Creative",
  },
  {
    title: "Learning Flow Generator",
    description:
      "Create structured, visual learning roadmaps with interactive diagrams and curated educational resources for any technology topic.",
    route: "/learning-flow",
    icon: Sprout,
    gradient: "from-accent-500 to-primary-500",
    category: "Education",
  },
  {
    title: "GitHub Analyzer",
    description:
      "Evaluate real code quality, documentation, and developer skills from GitHub repositories with AI-powered insights and metrics.",
    route: "/github-analyzer",
    icon: Search,
    gradient: "from-secondary-500 to-accent-500",
    category: "Analysis",
  },
  {
    title: "Security Auditor",
    description:
      "Scan code for OWASP & CWE vulnerabilities including SQLi, XSS, IDOR, insecure headers, and provide actionable security fixes.",
    route: "/security-auditor",
    icon: Shield,
    gradient: "from-accent-500 to-secondary-500",
    category: "Security",
  },
  {
    title: "Skill Gap Matcher",
    description:
      "Analyze resume vs job description to identify skill gaps, missing technologies, and create personalized development study paths.",
    route: "/skill-gap-matcher",
    icon: BarChart3,
    gradient: "from-primary-500 to-accent-500",
    category: "Career",
  },
  {
    title: "Code-to-Diagram Engine",
    description:
      "Transform code into architecture diagrams: interactive class diagrams, API routes, folder structures, and dependency graphs.",
    route: "/code-to-diagram",
    icon: GitBranch,
    gradient: "from-secondary-500 to-primary-500",
    category: "Development",
  },
];

const Home = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen px-6 sm:px-10 py-6 flex flex-col gap-6 bg-gradient-to-br from-slate-50 to-blue-50">
      <header className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-secondary-500 rounded-xl flex items-center justify-center">
            <Sparkles className="w-6 h-6 text-white" />
          </div>
          <div className="font-bold text-2xl bg-gradient-to-r from-primary-600 to-secondary-600 bg-clip-text text-transparent">
            Mirai
          </div>
        </div>
        <button
          onClick={() => navigate("/")}
          className="px-4 py-2 text-sm font-medium text-primary-600 hover:text-primary-700 hover:bg-primary-50 rounded-lg transition-all duration-200 flex items-center gap-2"
        >
          <ArrowRight className="w-4 h-4 rotate-180" />
          Back to Landing
        </button>
      </header>

      <main className="flex-1 flex flex-col gap-8 fade-in-up">
        <div className="text-center space-y-4">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-primary-100 text-primary-700 rounded-full text-sm font-medium mb-4">
            <Zap className="w-4 h-4" />
            Your Creative Workspace
          </div>
          <h2 className="text-4xl sm:text-5xl font-bold bg-gradient-to-r from-slate-800 via-primary-600 to-secondary-600 bg-clip-text text-transparent">
            Transform Ideas Into Reality
          </h2>
          <p className="text-lg text-slate-600 max-w-2xl mx-auto leading-relaxed">
            Choose your path in this innovative space of creation. Our AI-powered tools help you build, analyze, and secure your digital future.
          </p>
        </div>

        <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {cards.map((card) => {
            const IconComponent = card.icon;
            return (
              <button
                key={card.title}
                onClick={() => card.route && navigate(card.route)}
                className={`group relative text-left rounded-2xl border border-slate-200 bg-white/80 backdrop-blur-sm p-6 flex flex-col gap-4 transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl hover:shadow-primary-500/10 hover:border-primary-200 overflow-hidden ${
                  card.route ? "cursor-pointer" : "cursor-not-allowed opacity-70"
                }`}
              >
                {/* Background gradient overlay */}
                <div className={`absolute inset-0 bg-gradient-to-br ${card.gradient} opacity-0 group-hover:opacity-5 transition-opacity duration-300`} />

                {/* Category badge */}
                <div className="flex items-center justify-between">
                  <span className="px-3 py-1 bg-slate-100 text-slate-600 rounded-full text-xs font-medium">
                    {card.category}
                  </span>
                  <div className={`p-3 rounded-xl bg-gradient-to-br ${card.gradient} text-white group-hover:scale-110 transition-transform duration-300`}>
                    <IconComponent className="w-6 h-6" />
                  </div>
                </div>

                <div className="flex-1">
                  <h3 className="text-xl font-bold text-slate-800 mb-3 group-hover:text-primary-600 transition-colors">
                    {card.title}
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    {card.description}
                  </p>
                </div>

                {card.route ? (
                  <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                    <span className="text-sm font-semibold text-primary-600 group-hover:text-primary-700 transition-colors">
                      Get Started
                    </span>
                    <ArrowRight className="w-4 h-4 text-primary-600 group-hover:translate-x-1 transition-transform" />
                  </div>
                ) : (
                  <div className="pt-2 border-t border-slate-100">
                    <span className="text-sm text-slate-500 italic">
                      Coming Soon
                    </span>
                  </div>
                )}
              </button>
            );
          })}
        </section>

        {/* Inspirational quote */}
        <div className="text-center py-8">
          <div className="max-w-4xl mx-auto">
            <blockquote className="text-xl italic text-slate-600 border-l-4 border-primary-500 pl-6 mb-4">
              "The future belongs to those who believe in the beauty of their dreams."
            </blockquote>
            <p className="text-sm text-primary-600 font-medium">— Eleanor Roosevelt</p>
            <div className="mt-6 flex items-center justify-center gap-2">
              <Target className="w-5 h-5 text-accent-500" />
              <span className="text-sm text-slate-500">Powered by Mirai AI</span>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Home;
