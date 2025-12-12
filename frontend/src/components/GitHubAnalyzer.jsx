import React, { useState } from "react";
import { analyzeGitHubRepo } from "../utils/aiClient";
import {
  Sparkles,
  ArrowLeft,
  Search,
  Github,
  Star,
  GitFork,
  Eye,
  AlertTriangle,
  CheckCircle,
  RotateCcw,
  TrendingUp,
  Code,
  FileText,
  Users,
  Calendar,
  Target
} from "lucide-react";

const GitHubAnalyzer = () => {
  const [repoUrl, setRepoUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);

  const handleAnalyze = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const data = await analyzeGitHubRepo(repoUrl);
      setResult(data);
    } catch (err) {
      console.error(err);
      setError(err.message || "Failed to analyze repository.");
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setRepoUrl("");
    setResult(null);
    setError("");
  };

  const getScoreColor = (score) => {
    if (score >= 80) return "text-emerald-600";
    if (score >= 60) return "text-yellow-600";
    return "text-red-600";
  };

  const getScoreBg = (score) => {
    if (score >= 80) return "bg-emerald-100";
    if (score >= 60) return "bg-yellow-100";
    return "bg-red-100";
  };

  return (
    <div className="min-h-screen px-6 sm:px-10 py-6 bg-gradient-to-br from-slate-50 to-blue-50 flex flex-col gap-6">
      <header className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-secondary-500 rounded-xl flex items-center justify-center">
            <Sparkles className="w-6 h-6 text-white" />
          </div>
          <div className="font-bold text-2xl bg-gradient-to-r from-primary-600 to-secondary-600 bg-clip-text text-transparent">
            Mirai
          </div>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-sm text-slate-600 font-medium">GitHub Analyzer</span>
          <button
            onClick={() => window.history.back()}
            className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-primary-600 hover:text-primary-700 hover:bg-primary-50 rounded-lg transition-all duration-200"
          >
            <ArrowLeft className="w-4 h-4" />
            Back
          </button>
        </div>
      </header>

      <main className="grid grid-cols-1 xl:grid-cols-2 gap-6 fade-in-up">
        {/* Left: Input Form */}
        <section className="rounded-2xl border border-slate-200 bg-white/80 backdrop-blur-sm px-6 py-6 flex flex-col gap-6 shadow-lg">
          <div>
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 bg-gradient-to-br from-secondary-500 to-accent-500 rounded-xl flex items-center justify-center">
                <Search className="w-5 h-5 text-white" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-slate-800">
                  Analyze GitHub Repository
                </h2>
                <p className="text-sm text-slate-600">
                  Enter a GitHub repository URL to get comprehensive analysis of code quality, documentation, activity, and developer skills.
                </p>
              </div>
            </div>
          </div>

          <form onSubmit={handleAnalyze} className="flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              <label className="text-sm font-semibold text-slate-700 flex items-center gap-2">
                <Github className="w-4 h-4" />
                GitHub Repository URL
              </label>
              <input
                required
                type="url"
                className="px-4 py-3 rounded-xl border border-slate-200 bg-white text-sm outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all"
                value={repoUrl}
                onChange={(e) => setRepoUrl(e.target.value)}
                placeholder="https://github.com/username/repository"
              />
              <p className="text-xs text-slate-500">
                Example: https://github.com/microsoft/vscode or just username/repo
              </p>
            </div>

            {error && (
              <div className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg p-3">
                {error}
              </div>
            )}

            <div className="pt-4 flex items-center justify-between gap-4">
              <button
                type="submit"
                disabled={loading}
                className="px-6 py-3 rounded-xl bg-gradient-to-r from-primary-500 to-secondary-500 hover:from-primary-600 hover:to-secondary-600 text-white font-bold transition-all duration-300 hover:-translate-y-1 hover:shadow-lg disabled:opacity-60 disabled:cursor-not-allowed disabled:hover:translate-y-0 flex items-center gap-2"
              >
                {loading ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
                    Analyzing Repository...
                  </>
                ) : (
                  <>
                    <Search className="w-4 h-4" />
                    Analyze Repository
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={handleReset}
                className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-600 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition-all duration-200"
              >
                <RotateCcw className="w-4 h-4" />
                Reset Form
              </button>
            </div>
          </form>
        </section>

        {/* Right: Results */}
        <section className="rounded-2xl border border-slate-200 bg-white/80 backdrop-blur-sm px-6 py-6 flex flex-col gap-4 shadow-lg">
          <div>
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 bg-gradient-to-br from-accent-500 to-primary-500 rounded-xl flex items-center justify-center">
                <TrendingUp className="w-5 h-5 text-white" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-slate-800">
                  Analysis Results
                </h2>
                <p className="text-sm text-slate-600">
                  {result ? "Comprehensive repository evaluation" : "Enter a repository URL to begin analysis"}
                </p>
              </div>
            </div>
          </div>

          {result ? (
            <div className="space-y-6 overflow-y-auto max-h-[600px]">
              {/* Repository Info */}
              <div className="bg-gradient-to-r from-primary-50 to-secondary-50 rounded-lg p-4 border border-primary-100">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-secondary-500 rounded-xl flex items-center justify-center">
                    <Github className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-slate-800">{result.repository.name}</h3>
                    <p className="text-sm text-slate-600">{result.repository.fullName}</p>
                  </div>
                </div>
                {result.repository.description && (
                  <p className="text-sm text-slate-600 mb-3">{result.repository.description}</p>
                )}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                  <div className="text-center p-2 bg-white rounded-lg border border-slate-200">
                    <div className="flex items-center justify-center gap-1 mb-1">
                      <Star className="w-4 h-4 text-yellow-500" />
                      <span className="font-bold text-slate-800">{result.repository.stars}</span>
                    </div>
                    <div className="text-slate-500 text-xs">Stars</div>
                  </div>
                  <div className="text-center p-2 bg-white rounded-lg border border-slate-200">
                    <div className="flex items-center justify-center gap-1 mb-1">
                      <GitFork className="w-4 h-4 text-slate-600" />
                      <span className="font-bold text-slate-800">{result.repository.forks}</span>
                    </div>
                    <div className="text-slate-500 text-xs">Forks</div>
                  </div>
                  <div className="text-center p-2 bg-white rounded-lg border border-slate-200">
                    <div className="flex items-center justify-center gap-1 mb-1">
                      <AlertTriangle className="w-4 h-4 text-red-500" />
                      <span className="font-bold text-slate-800">{result.repository.issues}</span>
                    </div>
                    <div className="text-slate-500 text-xs">Issues</div>
                  </div>
                  <div className="text-center p-2 bg-white rounded-lg border border-slate-200">
                    <div className="flex items-center justify-center gap-1 mb-1">
                      <Code className="w-4 h-4 text-primary-500" />
                      <span className="font-bold text-slate-800">{result.repository.language || 'N/A'}</span>
                    </div>
                    <div className="text-slate-500 text-xs">Primary</div>
                  </div>
                </div>
                <div className="mt-3 pt-3 border-t border-slate-200">
                  <a
                    href={result.repository.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1 text-primary-600 hover:text-primary-700 transition-colors text-sm font-medium"
                  >
                    <Eye className="w-3 h-3" />
                    View on GitHub
                  </a>
                </div>
              </div>

              {/* Overall Score */}
              <div className="text-center">
                <div className={`inline-flex items-center justify-center w-24 h-24 rounded-full ${getScoreBg(result.aiInsights.overallScore)} border-4 border-white shadow-lg`}>
                  <div className="text-center">
                    <div className={`text-2xl font-bold ${getScoreColor(result.aiInsights.overallScore)}`}>
                      {result.aiInsights.overallScore}
                    </div>
                    <div className="text-xs text-slate-500">Overall</div>
                  </div>
                </div>
                <h3 className="text-lg font-bold text-slate-800 mt-3">Repository Score</h3>
              </div>

              {/* Detailed Scores */}
              <div>
                <h3 className="text-lg font-semibold text-slate-800 mb-3 flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-primary-500" />
                  Detailed Scores
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {Object.entries(result.aiInsights.scores).map(([category, score]) => (
                    <div key={category} className="bg-slate-50 rounded-lg p-4 border border-slate-200">
                      <div className="flex justify-between items-center mb-2">
                        <h4 className="font-medium text-slate-800 capitalize">
                          {category.replace(/([A-Z])/g, ' $1').trim()}
                        </h4>
                        <span className={`font-bold ${getScoreColor(score)}`}>{score}/100</span>
                      </div>
                      <div className="w-full bg-slate-200 rounded-full h-2">
                        <div
                          className={`h-2 rounded-full transition-all duration-500 ${
                            score >= 80 ? 'bg-emerald-500' : score >= 60 ? 'bg-yellow-500' : 'bg-red-500'
                          }`}
                          style={{ width: `${score}%` }}
                        ></div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* AI Insights */}
              <div>
                <h3 className="text-lg font-semibold text-slate-800 mb-3 flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-secondary-500" />
                  AI Insights
                </h3>
                <div className="space-y-3">
                  {result.aiInsights.insights?.map((insight, index) => (
                    <div key={index} className="bg-slate-50 rounded-lg p-4 border border-slate-200">
                      <p className="text-sm text-slate-600">{insight}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Strengths */}
              <div>
                <h3 className="text-lg font-semibold text-slate-800 mb-3 flex items-center gap-2">
                  <CheckCircle className="w-5 h-5 text-emerald-500" />
                  Strengths
                </h3>
                <div className="space-y-2">
                  {result.aiInsights.strengths?.map((strength, index) => (
                    <div key={index} className="flex items-start gap-3 bg-emerald-50 rounded-lg p-4 border border-emerald-200">
                      <CheckCircle className="w-5 h-5 text-emerald-500 flex-shrink-0 mt-0.5" />
                      <p className="text-sm text-slate-700">{strength}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Improvements */}
              <div>
                <h3 className="text-lg font-semibold text-slate-800 mb-3 flex items-center gap-2">
                  <AlertTriangle className="w-5 h-5 text-yellow-500" />
                  Areas for Improvement
                </h3>
                <div className="space-y-2">
                  {result.aiInsights.improvements?.map((improvement, index) => (
                    <div key={index} className="flex items-start gap-3 bg-yellow-50 rounded-lg p-4 border border-yellow-200">
                      <AlertTriangle className="w-5 h-5 text-yellow-500 flex-shrink-0 mt-0.5" />
                      <p className="text-sm text-slate-700">{improvement}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Recommendations */}
              <div>
                <h3 className="text-lg font-semibold text-slate-800 mb-3 flex items-center gap-2">
                  <Target className="w-5 h-5 text-primary-500" />
                  Recommendations
                </h3>
                <div className="space-y-2">
                  {result.aiInsights.recommendations?.map((rec, index) => (
                    <div key={index} className="flex items-start gap-3 bg-slate-50 rounded-lg p-4 border border-slate-200">
                      <Target className="w-5 h-5 text-primary-500 flex-shrink-0 mt-0.5" />
                      <p className="text-sm text-slate-700">{rec}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Technologies & Complexity */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-slate-50 rounded-lg p-4 border border-slate-200">
                  <h3 className="font-semibold text-slate-800 mb-3 flex items-center gap-2">
                    <Code className="w-4 h-4 text-secondary-500" />
                    Technologies
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {result.aiInsights.technologies?.map((tech, index) => (
                      <span key={index} className="bg-primary-100 text-primary-700 px-3 py-1 rounded-full text-xs font-medium">
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="bg-slate-50 rounded-lg p-4 border border-slate-200">
                  <h3 className="font-semibold text-slate-800 mb-3 flex items-center gap-2">
                    <TrendingUp className="w-4 h-4 text-accent-500" />
                    Complexity Level
                  </h3>
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-lg">
                      {result.aiInsights.complexity === 'beginner' ? '🟢' :
                       result.aiInsights.complexity === 'intermediate' ? '🟡' : '🔴'}
                    </span>
                    <span className="text-sm text-slate-700 capitalize font-medium">
                      {result.aiInsights.complexity}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500">
                    {result.aiInsights.estimatedExperience}
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex-1 flex items-center justify-center">
              <div className="text-center space-y-4">
                <div className="w-16 h-16 bg-gradient-to-br from-primary-500 to-secondary-500 rounded-full flex items-center justify-center mx-auto">
                  <Search className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-lg font-semibold text-slate-800">Repository Analysis Awaits</h3>
                <p className="text-slate-600">Enter a GitHub repository URL above to unlock detailed insights</p>
              </div>
            </div>
          )}
        </section>
      </main>
    </div>
  );
};

export default GitHubAnalyzer;