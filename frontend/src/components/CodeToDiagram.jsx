import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { generateCodeDiagrams } from "../utils/aiClient";
import mermaid from "mermaid";
import {
  Sparkles,
  ArrowLeft,
  Code,
  Github,
  FileText,
  RotateCcw,
  Download,
  ZoomIn,
  ZoomOut,
  RotateCcw as ResetIcon,
  ExternalLink
} from "lucide-react";

/* ---------------------------------------------------------
   MERMAID DIAGRAM RENDERING - Client-side with mermaid package
--------------------------------------------------------- */

const CodeToDiagram = () => {
  const navigate = useNavigate();
  const [code, setCode] = useState("");
  const [repoUrl, setRepoUrl] = useState("");
  const [inputType, setInputType] = useState("code");
  const [isLoading, setIsLoading] = useState(false);
  const [results, setResults] = useState(null);
  const [error, setError] = useState("");
  const [selectedDiagram, setSelectedDiagram] = useState("class");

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

  const handleGenerate = async () => {
    if (!code.trim() && !repoUrl.trim()) {
      setError("Please provide either code or repository URL");
      return;
    }

    if (inputType === "repo" && !repoUrl.trim()) {
      setError("Please provide a repository URL");
      return;
    }

    setIsLoading(true);
    setError("");
    setResults(null);

    try {
      const diagramResults = await generateCodeDiagrams({
        code: inputType === "code" ? code : "",
        repoUrl: inputType === "repo" ? repoUrl : "",
        inputType,
      });
      setResults(diagramResults);
    } catch (err) {
      setError(err.message || "Failed to generate diagrams. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  /* ------------------ Diagram Viewer ------------------ */
  const DiagramViewer = ({ title, plantuml: mermaidCode, description }) => {
    const [svgContent, setSvgContent] = useState('');
    const [loading, setLoading] = useState(true);
    const [renderError, setRenderError] = useState('');
    const [zoom, setZoom] = useState(1);

    useEffect(() => {
      const renderDiagram = async () => {
        try {
          setLoading(true);
          setRenderError('');

          // Generate unique ID for this diagram
          const diagramId = `diagram-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

          // Render with Mermaid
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

    const handleZoomIn = () => setZoom(prev => Math.min(prev + 0.25, 3));
    const handleZoomOut = () => setZoom(prev => Math.max(prev - 0.25, 0.25));
    const handleZoomReset = () => setZoom(1);

    return (
      <div className="bg-white/80 backdrop-blur-sm rounded-2xl border border-slate-200 shadow-lg p-8 mb-8">
        <h4 className="text-xl font-bold text-slate-800 mb-4 flex items-center gap-2">
          <FileText className="w-5 h-5 text-primary-600" />
          {title}
        </h4>

        {description && (
          <p className="text-slate-600 mb-6 leading-relaxed">{description}</p>
        )}

        <div className="bg-gradient-to-br from-slate-50 to-white border-2 border-slate-200 rounded-xl p-6 mb-6 flex justify-center min-h-[400px] relative">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <RotateCcw className="w-8 h-8 text-primary-500 animate-spin mr-3" />
              <span className="text-slate-600 font-medium">Rendering diagram...</span>
            </div>
          ) : renderError ? (
            <div className="text-center text-red-600 py-12">
              <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <RotateCcw className="w-8 h-8 text-red-600" />
              </div>
              <p className="font-medium mb-2">Failed to render diagram</p>
              <p className="text-sm text-slate-600 mb-4">
                Check the Mermaid code below for syntax issues
              </p>
            </div>
          ) : (
            <div className="relative w-full max-w-full overflow-auto">
              {/* Zoom Controls */}
              <div className="absolute top-4 right-4 flex gap-2 bg-white/90 backdrop-blur-sm rounded-xl p-2 shadow-lg border border-slate-200 z-10">
                <button
                  onClick={handleZoomOut}
                  className="w-10 h-10 flex items-center justify-center text-slate-600 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition-colors"
                  title="Zoom Out"
                >
                  <ZoomOut className="w-5 h-5" />
                </button>
                <button
                  onClick={handleZoomReset}
                  className="px-3 py-2 text-sm font-medium text-slate-600 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition-colors"
                  title="Reset Zoom"
                >
                  {Math.round(zoom * 100)}%
                </button>
                <button
                  onClick={handleZoomIn}
                  className="w-10 h-10 flex items-center justify-center text-slate-600 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition-colors"
                  title="Zoom In"
                >
                  <ZoomIn className="w-5 h-5" />
                </button>
              </div>

              {/* Diagram Container */}
              <div
                className="flex justify-center items-start min-h-[300px] py-8"
                style={{
                  transform: `scale(${zoom})`,
                  transformOrigin: 'center top',
                  transition: 'transform 0.2s ease-in-out'
                }}
                dangerouslySetInnerHTML={{ __html: svgContent }}
              />
            </div>
          )}
        </div>

        <details className="mb-6">
          <summary className="cursor-pointer text-sm font-medium text-slate-600 hover:text-primary-600 transition-colors flex items-center gap-2">
            <Code className="w-4 h-4" />
            View Mermaid Code
          </summary>
          <div className="mt-4 bg-slate-50 border-2 border-slate-200 rounded-xl p-4">
            <pre className="text-sm font-mono text-slate-800 whitespace-pre-wrap overflow-x-auto max-h-64 overflow-y-auto">
              {mermaidCode}
            </pre>
          </div>
        </details>

        <div className="flex gap-3 justify-center">
          <button
            onClick={() => {
              const blob = new Blob([svgContent], { type: 'image/svg+xml' });
              const url = URL.createObjectURL(blob);
              const a = document.createElement('a');
              a.href = url;
              a.download = `${title.toLowerCase().replace(/\s+/g, '-')}.svg`;
              document.body.appendChild(a);
              a.click();
              document.body.removeChild(a);
              URL.revokeObjectURL(url);
            }}
            className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-primary-500 to-secondary-500 text-white font-medium rounded-xl hover:shadow-lg transition-all duration-200"
          >
            <Download className="w-4 h-4" />
            Download SVG
          </button>
          <a
            href="https://mermaid.live"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-6 py-3 bg-slate-100 text-slate-700 font-medium rounded-xl hover:bg-slate-200 transition-all duration-200 border border-slate-200"
          >
            <ExternalLink className="w-4 h-4" />
            Edit in Mermaid Live
          </a>
        </div>
      </div>
    );
  };

  /* ------------------ Route Map Viewer ------------------ */
  const RouteMapViewer = ({ routes }) => (
    <div className="bg-white/80 backdrop-blur-sm rounded-2xl border border-slate-200 shadow-lg p-8 mb-8">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 bg-gradient-to-br from-emerald-500 to-teal-500 rounded-xl flex items-center justify-center">
          <ExternalLink className="w-6 h-6 text-white" />
        </div>
        <h4 className="text-xl font-bold text-slate-800">API Route Map</h4>
      </div>
      <div className="space-y-4">
        {routes.map((route, index) => (
          <div
            key={index}
            className="flex items-center gap-4 p-4 bg-gradient-to-r from-slate-50 to-white rounded-xl border border-slate-200"
          >
            <span
              className={`px-3 py-1.5 rounded-lg text-sm font-semibold ${
                route.method === "GET"
                  ? "bg-emerald-100 text-emerald-800 border border-emerald-200"
                  : route.method === "POST"
                  ? "bg-blue-100 text-blue-800 border border-blue-200"
                  : route.method === "PUT"
                  ? "bg-amber-100 text-amber-800 border border-amber-200"
                  : route.method === "DELETE"
                  ? "bg-red-100 text-red-800 border border-red-200"
                  : "bg-slate-100 text-slate-800 border border-slate-200"
              }`}
            >
              {route.method}
            </span>
            <span className="font-mono text-sm flex-1 text-slate-700">{route.path}</span>
            <span className="text-sm text-slate-600">
              {route.description}
            </span>
          </div>
        ))}
      </div>
    </div>
  );

  /* ---------------- Folder Structure Viewer ---------------- */
  const FolderStructureViewer = ({ structure }) => (
    <div className="bg-white/80 backdrop-blur-sm rounded-2xl border border-slate-200 shadow-lg p-8 mb-8">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 bg-gradient-to-br from-amber-500 to-orange-500 rounded-xl flex items-center justify-center">
          <FileText className="w-6 h-6 text-white" />
        </div>
        <h4 className="text-xl font-bold text-slate-800">
          Folder Structure
        </h4>
      </div>
      <div className="bg-gradient-to-br from-slate-50 to-white border-2 border-slate-200 rounded-xl p-6">
        <pre className="text-sm font-mono text-slate-800 whitespace-pre-wrap overflow-x-auto">
          {structure}
        </pre>
      </div>
    </div>
  );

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
        <div className="flex items-center gap-4">
          <span className="text-sm text-slate-600 font-medium">Code to Diagram</span>
          <button
            onClick={() => navigate("/")}
            className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-primary-600 hover:text-primary-700 hover:bg-primary-50 rounded-lg transition-all duration-200"
          >
            <ArrowLeft className="w-4 h-4" />
            Back
          </button>
        </div>
      </header>

      <main className="flex-1 flex flex-col gap-8 fade-in-up">
        <div className="text-center space-y-4">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-primary-100 text-primary-700 rounded-full text-sm font-medium mb-4">
            <Code className="w-4 h-4" />
            Architecture Diagrams
          </div>
          <h2 className="text-4xl sm:text-5xl font-bold bg-gradient-to-r from-slate-800 via-primary-600 to-secondary-600 bg-clip-text text-transparent">
            Code-to-Diagram Engine
          </h2>
          <p className="text-lg text-slate-600 max-w-2xl mx-auto leading-relaxed">
            Transform your code into comprehensive architecture diagrams.
            Generate PlantUML class diagrams, API route maps, folder structures,
            and dependency graphs automatically.
          </p>
        </div>

        <div className="max-w-6xl mx-auto w-full">
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl border border-slate-200 shadow-lg p-8 mb-8">
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-3">
                  Input Method
                </label>
                <div className="flex gap-4">
                  <label className="flex items-center cursor-pointer">
                    <input
                      type="radio"
                      value="code"
                      checked={inputType === "code"}
                      onChange={(e) => setInputType(e.target.value)}
                      className="w-4 h-4 text-primary-600 border-slate-300 focus:ring-primary-500"
                    />
                    <span className="ml-2 text-sm text-slate-700">Direct Code Input</span>
                  </label>
                  <label className="flex items-center cursor-pointer">
                    <input
                      type="radio"
                      value="repo"
                      checked={inputType === "repo"}
                      onChange={(e) => setInputType(e.target.value)}
                      className="w-4 h-4 text-primary-600 border-slate-300 focus:ring-primary-500"
                    />
                    <span className="ml-2 text-sm text-slate-700">Repository URL</span>
                  </label>
                </div>
              </div>

              {inputType === "code" ? (
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Code to Analyze
                  </label>
                  <textarea
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    placeholder="Paste your code here (classes, functions, APIs, etc.)..."
                    className="w-full h-64 p-4 border-2 border-slate-200 rounded-xl resize-none focus:border-primary-500 focus:ring-2 focus:ring-primary-100 transition-all duration-200 font-mono"
                  />
                </div>
              ) : (
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Repository URL
                  </label>
                  <input
                    type="url"
                    value={repoUrl}
                    onChange={(e) => setRepoUrl(e.target.value)}
                    placeholder="https://github.com/username/repository"
                    className="w-full p-4 border-2 border-slate-200 rounded-xl focus:border-primary-500 focus:ring-2 focus:ring-primary-100 transition-all duration-200"
                  />
                </div>
              )}

              {error && (
                <div className="p-4 bg-red-50 border border-red-200 rounded-xl text-red-800 flex items-center gap-2">
                  <RotateCcw className="w-5 h-5 flex-shrink-0" />
                  {error}
                </div>
              )}

              <button
                onClick={handleGenerate}
                disabled={isLoading}
                className="w-full bg-gradient-to-r from-primary-500 to-secondary-500 text-white font-semibold py-4 px-6 rounded-xl hover:shadow-lg transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {isLoading ? (
                  <>
                    <RotateCcw className="w-5 h-5 animate-spin" />
                    Generating Diagrams...
                  </>
                ) : (
                  <>
                    <Code className="w-5 h-5" />
                    Generate Architecture Diagrams
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Results */}
          {results && (
            <div className="space-y-8">
              {/* Diagram Type Selector */}
              <div className="bg-white/80 backdrop-blur-sm rounded-2xl border border-slate-200 shadow-lg p-8">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-secondary-500 rounded-xl flex items-center justify-center">
                    <FileText className="w-6 h-6 text-white" />
                  </div>
                  <h3 className="text-2xl font-bold text-slate-800">
                    Generated Diagrams
                  </h3>
                </div>

                <div className="flex flex-wrap gap-3 mb-6">
                  {results.diagrams &&
                    results.diagrams.map((diagram, index) => (
                      <button
                        key={index}
                        onClick={() => setSelectedDiagram(diagram.type)}
                        className={`px-4 py-2.5 rounded-xl font-medium transition-all duration-200 ${
                          selectedDiagram === diagram.type
                            ? "bg-gradient-to-r from-primary-500 to-secondary-500 text-white shadow-lg"
                            : "bg-slate-100 text-slate-700 hover:bg-slate-200 border border-slate-200"
                        }`}
                      >
                        {diagram.title}
                      </button>
                    ))}
                </div>

                {/* Selected Diagram */}
                {results.diagrams &&
                  results.diagrams
                    .filter((diagram) => diagram.type === selectedDiagram)
                    .map((diagram, index) => (
                      <DiagramViewer
                        key={index}
                        title={diagram.title}
                        plantuml={diagram.plantuml}
                        description={diagram.description}
                      />
                    ))}
              </div>

              {/* API Routes */}
              {results.apiRoutes && results.apiRoutes.length > 0 && (
                <RouteMapViewer routes={results.apiRoutes} />
              )}

              {/* Folder Structure */}
              {results.folderStructure && (
                <FolderStructureViewer structure={results.folderStructure} />
              )}

              {/* Summary */}
              {results.summary && (
                <div className="bg-white/80 backdrop-blur-sm rounded-2xl border border-slate-200 shadow-lg p-8">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-purple-500 rounded-xl flex items-center justify-center">
                      <Code className="w-6 h-6 text-white" />
                    </div>
                    <h4 className="text-xl font-bold text-slate-800">
                      Architecture Summary
                    </h4>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    {/* Column 1 */}
                    <div className="space-y-4">
                      <div className="flex justify-between items-center p-3 bg-gradient-to-r from-slate-50 to-white rounded-lg border border-slate-200">
                        <span className="font-medium text-slate-700">Classes Identified:</span>
                        <span className="font-bold text-primary-600 text-lg">
                          {results.summary.classesCount}
                        </span>
                      </div>

                      <div className="flex justify-between items-center p-3 bg-gradient-to-r from-slate-50 to-white rounded-lg border border-slate-200">
                        <span className="font-medium text-slate-700">API Endpoints:</span>
                        <span className="font-bold text-primary-600 text-lg">
                          {results.summary.endpointsCount}
                        </span>
                      </div>

                      <div className="flex justify-between items-center p-3 bg-gradient-to-r from-slate-50 to-white rounded-lg border border-slate-200">
                        <span className="font-medium text-slate-700">Dependencies:</span>
                        <span className="font-bold text-primary-600 text-lg">
                          {results.summary.dependenciesCount}
                        </span>
                      </div>
                    </div>

                    {/* Column 2 */}
                    <div className="space-y-4">
                      <div className="flex justify-between items-center p-3 bg-gradient-to-r from-slate-50 to-white rounded-lg border border-slate-200">
                        <span className="font-medium text-slate-700">Architecture Type:</span>
                        <span className="font-bold text-emerald-600 text-lg">
                          {results.summary.architectureType}
                        </span>
                      </div>

                      <div className="flex justify-between items-center p-3 bg-gradient-to-r from-slate-50 to-white rounded-lg border border-slate-200">
                        <span className="font-medium text-slate-700">Complexity:</span>
                        <span className="font-bold text-blue-600 text-lg">
                          {results.summary.complexity}
                        </span>
                      </div>

                      <div className="flex justify-between items-center p-3 bg-gradient-to-r from-slate-50 to-white rounded-lg border border-slate-200">
                        <span className="font-medium text-slate-700">Languages:</span>
                        <span className="font-bold text-secondary-600 text-lg">
                          {results.summary.languages.join(", ")}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default CodeToDiagram;
