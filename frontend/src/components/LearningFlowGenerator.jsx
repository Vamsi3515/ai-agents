import React, { useState, useEffect } from "react";
import { generateLearningFlow } from "../utils/aiClient";
import mermaid from "mermaid";
import {
  Sparkles,
  ArrowLeft,
  BookOpen,
  Target,
  Clock,
  Play,
  RotateCcw,
  Zap,
  CheckCircle,
  ExternalLink,
  ChevronRight
} from "lucide-react";

const LearningFlowGenerator = () => {
  const [topic, setTopic] = useState("");
  const [experienceLevel, setExperienceLevel] = useState("beginner");
  const [weeklyHours, setWeeklyHours] = useState("5-10");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);

  // Initialize Mermaid
  useEffect(() => {
    mermaid.initialize({
      startOnLoad: false,
      theme: 'default',
      securityLevel: 'loose',
      fontFamily: 'arial',
      fontSize: 14,
    });
  }, []);

  const handleGenerate = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const data = await generateLearningFlow(topic, experienceLevel, weeklyHours);
      setResult(data);
    } catch (err) {
      console.error(err);
      setError(err.message || "Failed to generate learning flow.");
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setTopic("");
    setExperienceLevel("beginner");
    setWeeklyHours("5-10");
    setResult(null);
    setError("");
  };

  /* ------------------ Learning Flow Diagram ------------------ */
  const LearningFlowDiagram = ({ mermaidCode }) => {
    const [svgContent, setSvgContent] = useState('');
    const [loading, setLoading] = useState(true);
    const [renderError, setRenderError] = useState('');

    useEffect(() => {
      const renderDiagram = async () => {
        try {
          setLoading(true);
          setRenderError('');

          const diagramId = `flow-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
          const { svg } = await mermaid.render(diagramId, mermaidCode);
          setSvgContent(svg);
        } catch (err) {
          console.error('Mermaid rendering error:', err);
          setRenderError('Failed to render diagram: ' + err.message);
        } finally {
          setLoading(false);
        }
      };

      if (mermaidCode) {
        renderDiagram();
      }
    }, [mermaidCode]);

    return (
      <div className="bg-white border border-slate-200 rounded-lg p-4 mb-4 flex justify-center min-h-[200px]">
        {loading ? (
          <div className="flex items-center justify-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-2 border-primary-500 border-t-transparent"></div>
            <span className="ml-2 text-slate-600">Rendering diagram...</span>
          </div>
        ) : renderError ? (
          <div className="text-center text-red-600 py-8">
            <p>{renderError}</p>
            <p className="text-sm mt-2 text-slate-500">
              Check the Mermaid code below for syntax issues
            </p>
          </div>
        ) : (
          <div className="max-w-full overflow-auto" dangerouslySetInnerHTML={{ __html: svgContent }} />
        )}
      </div>
    );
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
          <span className="text-sm text-slate-600 font-medium">Learning Flow Generator</span>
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
              <div className="w-10 h-10 bg-gradient-to-br from-accent-500 to-primary-500 rounded-xl flex items-center justify-center">
                <BookOpen className="w-5 h-5 text-white" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-slate-800">
                  Design Your Learning Journey
                </h2>
                <p className="text-sm text-slate-600">
                  Tell us what you want to learn, and we'll create a personalized roadmap with visual diagrams and curated resources.
                </p>
              </div>
            </div>
          </div>

          <form onSubmit={handleGenerate} className="flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              <label className="text-sm font-semibold text-slate-700 flex items-center gap-2">
                <Target className="w-4 h-4" />
                What do you want to learn?
              </label>
              <input
                required
                className="px-4 py-3 rounded-xl border border-slate-200 bg-white text-sm outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="e.g. React.js, Python, Machine Learning, Web Development..."
              />
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-sm font-semibold text-slate-700 flex items-center gap-2">
                <Zap className="w-4 h-4" />
                Experience Level
              </label>
              <select
                className="px-4 py-3 rounded-xl border border-slate-200 bg-white text-sm outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all"
                value={experienceLevel}
                onChange={(e) => setExperienceLevel(e.target.value)}
              >
                <option value="beginner">Beginner - New to programming</option>
                <option value="intermediate">Intermediate - Some experience</option>
                <option value="advanced">Advanced - Looking to specialize</option>
              </select>
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-sm font-semibold text-slate-700 flex items-center gap-2">
                <Clock className="w-4 h-4" />
                Weekly Study Hours
              </label>
              <select
                className="px-4 py-3 rounded-xl border border-slate-200 bg-white text-sm outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all"
                value={weeklyHours}
                onChange={(e) => setWeeklyHours(e.target.value)}
              >
                <option value="1-5">1-5 hours (Casual learning)</option>
                <option value="5-10">5-10 hours (Regular practice)</option>
                <option value="10-20">10-20 hours (Intensive study)</option>
                <option value="20+">20+ hours (Full-time learning)</option>
              </select>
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
                    Crafting Your Path...
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4" />
                    Generate Learning Flow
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
              <div className="w-10 h-10 bg-gradient-to-br from-secondary-500 to-accent-500 rounded-xl flex items-center justify-center">
                <Target className="w-5 h-5 text-white" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-slate-800">
                  Your Learning Roadmap
                </h2>
                <p className="text-sm text-slate-600">
                  {result ? "Here's your personalized learning journey" : "Fill out the form to generate your learning flow"}
                </p>
              </div>
            </div>
          </div>

          {result ? (
            <div className="space-y-6 overflow-y-auto max-h-[600px]">
              {/* Learning Phases */}
              <div>
                <h3 className="text-lg font-semibold text-slate-800 mb-3 flex items-center gap-2">
                  <BookOpen className="w-5 h-5 text-primary-500" />
                  Learning Phases
                </h3>
                <div className="space-y-3">
                  {result.phases?.map((phase, index) => (
                    <div key={index} className="bg-slate-50 rounded-lg p-4 border border-slate-200">
                      <div className="flex justify-between items-start mb-2">
                        <h4 className="font-semibold text-slate-800">{phase.name}</h4>
                        <span className="text-xs bg-primary-100 text-primary-700 px-2 py-1 rounded-full font-medium">
                          {phase.duration}
                        </span>
                      </div>
                      <p className="text-sm text-slate-600 mb-2">{phase.description}</p>
                      {phase.keyTopics && (
                        <div className="flex flex-wrap gap-1">
                          {phase.keyTopics.map((topic, idx) => (
                            <span key={idx} className="text-xs bg-accent-100 text-accent-700 px-2 py-1 rounded-full">
                              {topic}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Visual Roadmap */}
              {result.mermaidDiagram && (
                <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
                  <h3 className="text-xl font-bold text-slate-800 mb-4 flex items-center gap-2">
                    <Target className="w-5 h-5 text-secondary-500" />
                    Learning Flow Roadmap
                  </h3>
                  <LearningFlowDiagram mermaidCode={result.mermaidDiagram} />
                </div>
              )}

              {/* YouTube Channels */}
              <div>
                <h3 className="text-lg font-semibold text-slate-800 mb-3 flex items-center gap-2">
                  <Play className="w-5 h-5 text-red-500" />
                  Recommended Channels
                </h3>
                <div className="space-y-2">
                  {result.youtubeChannels?.map((channel, index) => (
                    <div key={index} className="bg-slate-50 rounded-lg p-4 border border-slate-200">
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <h4 className="font-medium text-slate-800">{channel.name}</h4>
                          <p className="text-sm text-slate-600">{channel.focus}</p>
                          {channel.recommendedPlaylists && (
                            <div className="mt-2">
                              <p className="text-xs text-slate-500 font-medium">Playlists:</p>
                              <ul className="text-xs text-slate-600 ml-4 space-y-1">
                                {channel.recommendedPlaylists.map((playlist, idx) => (
                                  <li key={idx} className="flex items-center gap-1">
                                    <ChevronRight className="w-3 h-3" />
                                    {playlist}
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )}
                        </div>
                        <a
                          href={channel.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-1 text-primary-600 hover:text-primary-700 transition-colors ml-2 text-sm font-medium"
                        >
                          Watch
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Projects */}
              {result.projects && result.projects.length > 0 && (
                <div>
                  <h3 className="text-lg font-semibold text-slate-800 mb-3 flex items-center gap-2">
                    <Zap className="w-5 h-5 text-accent-500" />
                    Recommended Projects
                  </h3>
                  <div className="space-y-2">
                    {result.projects.map((project, index) => (
                      <div key={index} className="bg-slate-50 rounded-lg p-4 border border-slate-200">
                        <div className="flex justify-between items-start mb-2">
                          <h4 className="font-medium text-slate-800">{project.name}</h4>
                          <div className="flex gap-2">
                            <span className={`text-xs px-2 py-1 rounded-full font-medium ${
                              project.difficulty === 'beginner' ? 'bg-emerald-100 text-emerald-700' :
                              project.difficulty === 'intermediate' ? 'bg-yellow-100 text-yellow-700' :
                              'bg-red-100 text-red-700'
                            }`}>
                              {project.difficulty}
                            </span>
                            <span className="text-xs bg-primary-100 text-primary-700 px-2 py-1 rounded-full font-medium">
                              {project.estimatedHours}h
                            </span>
                          </div>
                        </div>
                        <p className="text-sm text-slate-600">{project.description}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Timeline and Prerequisites */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-gradient-to-r from-primary-50 to-secondary-50 rounded-lg p-4 border border-primary-100">
                  <h3 className="text-lg font-semibold text-slate-800 mb-2 flex items-center gap-2">
                    <Clock className="w-5 h-5 text-primary-500" />
                    Timeline
                  </h3>
                  <p className="text-slate-600">{result.timeline}</p>
                </div>

                {result.prerequisites && result.prerequisites.length > 0 && (
                  <div className="bg-slate-50 rounded-lg p-4 border border-slate-200">
                    <h3 className="text-sm font-semibold text-slate-800 mb-2 flex items-center gap-2">
                      <CheckCircle className="w-4 h-4 text-accent-500" />
                      Prerequisites
                    </h3>
                    <ul className="text-sm text-slate-600 space-y-1">
                      {result.prerequisites.map((prereq, index) => (
                        <li key={index} className="flex items-center gap-2">
                          <CheckCircle className="w-3 h-3 text-accent-500 flex-shrink-0" />
                          {prereq}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              {/* Additional Resources */}
              {result.resources && (
                <div>
                  <h3 className="text-lg font-semibold text-slate-800 mb-3 flex items-center gap-2">
                    <BookOpen className="w-5 h-5 text-secondary-500" />
                    Additional Resources
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {result.resources.books && result.resources.books.length > 0 && (
                      <div className="bg-slate-50 rounded-lg p-4 border border-slate-200">
                        <h4 className="font-medium text-slate-800 mb-2 flex items-center gap-2">
                          <BookOpen className="w-4 h-4 text-primary-500" />
                          Books
                        </h4>
                        <ul className="text-sm text-slate-600 space-y-1">
                          {result.resources.books.map((book, idx) => (
                            <li key={idx} className="flex items-center gap-1">
                              <ChevronRight className="w-3 h-3 text-primary-500" />
                              {book}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {result.resources.websites && result.resources.websites.length > 0 && (
                      <div className="bg-slate-50 rounded-lg p-4 border border-slate-200">
                        <h4 className="font-medium text-slate-800 mb-2 flex items-center gap-2">
                          <ExternalLink className="w-4 h-4 text-secondary-500" />
                          Websites
                        </h4>
                        <ul className="text-sm text-slate-600 space-y-1">
                          {result.resources.websites.map((site, idx) => (
                            <li key={idx} className="flex items-center gap-1">
                              <ChevronRight className="w-3 h-3 text-secondary-500" />
                              {site}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {result.resources.communities && result.resources.communities.length > 0 && (
                      <div className="bg-slate-50 rounded-lg p-4 border border-slate-200">
                        <h4 className="font-medium text-slate-800 mb-2 flex items-center gap-2">
                          <Target className="w-4 h-4 text-accent-500" />
                          Communities
                        </h4>
                        <ul className="text-sm text-slate-600 space-y-1">
                          {result.resources.communities.map((community, idx) => (
                            <li key={idx} className="flex items-center gap-1">
                              <ChevronRight className="w-3 h-3 text-accent-500" />
                              {community}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="flex-1 flex items-center justify-center">
              <div className="text-center space-y-4">
                <div className="w-16 h-16 bg-gradient-to-br from-primary-500 to-secondary-500 rounded-full flex items-center justify-center mx-auto">
                  <BookOpen className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-lg font-semibold text-slate-800">Your Learning Journey Awaits</h3>
                <p className="text-slate-600">Enter your topic above to generate a personalized roadmap</p>
              </div>
            </div>
          )}
        </section>
      </main>
    </div>
  );
};

export default LearningFlowGenerator;