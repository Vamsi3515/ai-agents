import React, { useState, useMemo, useRef } from "react";
import Editor from "@monaco-editor/react";
import JSZip from "jszip";
import { saveAs } from "file-saver";
import { generatePortfolioCode, extractTextFromPdf } from "../utils/aiClient";
import {
  Sparkles,
  ArrowLeft,
  Code,
  Eye,
  Download,
  RotateCcw,
  User,
  Briefcase,
  GraduationCap,
  Mail,
  FileText,
  Zap,
  Upload,
  AlertCircle
} from "lucide-react";

const defaultIntent = {
  name: "",
  title: "",
  summary: "",
  skills: "",
  projects: "",
  experience: "",
  education: "",
  contactEmail: "",
};

const PortfolioGenerator = () => {
  const [intent, setIntent] = useState(defaultIntent);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [pdfLoading, setPdfLoading] = useState(false);
  const [useManualEntry, setUseManualEntry] = useState(true);
  const fileInputRef = useRef(null);
  const [code, setCode] = useState({
    html: "<!-- Generated HTML will appear here -->",
    css: "/* Generated CSS will appear here */",
    js: "// Generated JS will appear here",
  });
  const [activeTab, setActiveTab] = useState("html");
  const [showCode, setShowCode] = useState(false);

  const handleChange = (field, value) => {
    setIntent((prev) => ({ ...prev, [field]: value }));
  };

  const parseResumeData = (text) => {
    // Simple resume parsing logic - extracts common resume sections
    const result = { ...defaultIntent };
    
    // Extract email
    const emailMatch = text.match(/[\w\.-]+@[\w\.-]+\.\w+/);
    if (emailMatch) result.contactEmail = emailMatch[0];
    
    // Extract name (usually first few words)
    const lines = text.split('\n');
    if (lines.length > 0) {
      const firstLine = lines[0].trim();
      if (firstLine.length < 50) {
        result.name = firstLine;
      }
    }
    
    // Extract skills section
    const skillsMatch = text.match(/(?:skills?|technical\s+skills?)[:\s]+([\s\S]*?)(?=experience|projects|education|$)/i);
    if (skillsMatch) {
      result.skills = skillsMatch[1]
        .split(/[,\n]/)
        .map(s => s.trim())
        .filter(s => s.length > 0)
        .join(", ")
        .substring(0, 200);
    }
    
    // Extract experience section
    const experienceMatch = text.match(/(?:professional\s+)?experience[:\s]+([\s\S]*?)(?=projects|skills|education|$)/i);
    if (experienceMatch) {
      result.experience = experienceMatch[1]
        .substring(0, 500)
        .trim();
    }
    
    // Extract projects section
    const projectsMatch = text.match(/projects?[:\s]+([\s\S]*?)(?=experience|skills|education|$)/i);
    if (projectsMatch) {
      result.projects = projectsMatch[1]
        .substring(0, 500)
        .trim();
    }
    
    // Extract education section
    const educationMatch = text.match(/(?:education|academic)[:\s]+([\s\S]*?)(?=experience|projects|skills|$)/i);
    if (educationMatch) {
      result.education = educationMatch[1]
        .substring(0, 300)
        .trim();
    }
    
    return result;
  };

  const handlePdfUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) {
      console.log("[Resume] No file selected");
      return;
    }
    
    console.log("[Resume] File selected:", file.name, "Type:", file.type, "Size:", file.size);
    
    if (!file.type.includes("pdf")) {
      console.error("[Resume] Invalid file type:", file.type);
      setError("Please upload a valid PDF file");
      return;
    }
    
    try {
      console.log("[Resume] Starting PDF upload process...");
      setPdfLoading(true);
      const extractedText = await extractTextFromPdf(file);
      console.log("[Resume] PDF extraction successful, text length:", extractedText.length);
      const parsedData = parseResumeData(extractedText);
      console.log("[Resume] Resume data parsed:", parsedData);
      setIntent(parsedData);
      setUseManualEntry(false);
      setError("");
      console.log("[Resume] Upload process completed successfully");
    } catch (err) {
      console.error("[Resume] Error during upload:", err);
      setError(err.message || "Failed to parse PDF");
    } finally {
      setPdfLoading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const handleGenerate = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      console.log("[Portfolio] Generating portfolio with data:", intent);
      const result = await generatePortfolioCode(intent);
      console.log("[Portfolio] Generation successful");
      setCode({
        html: result.html || "",
        css: "",
        js: "",
      });
    } catch (err) {
      console.error("[Portfolio] Generation error:", err);
      setError(err.message || "Failed to generate code.");
    } finally {
      setLoading(false);
    }
  };

  const previewSrcDoc = useMemo(() => {
    // If we have a complete HTML document, use it directly
    if (code.html && code.html.trim().toLowerCase().startsWith('<!doctype')) {
      return code.html;
    }
    
    // Otherwise, wrap fragments
    return `
<!doctype html>
<html>
  <head>
    <meta charset="UTF-8" />
    <title>Preview</title>
    <style>
${code.css || ""}
    </style>
  </head>
  <body>
${code.html || ""}
    <script>
${code.js || ""}
    </script>
  </body>
</html>`;
  }, [code]);

  const handleDownloadZip = async () => {
    if (!code.html) {
      alert("No portfolio generated yet!");
      return;
    }
    
    // If it's a complete HTML document, download as single file
    if (code.html.trim().toLowerCase().startsWith('<!doctype')) {
      const blob = new Blob([code.html], { type: 'text/html' });
      saveAs(blob, "portfolio.html");
    } else {
      // Otherwise, create zip with separate files
      const zip = new JSZip();
      zip.file("index.html", code.html || "");
      if (code.css) zip.file("styles.css", code.css);
      if (code.js) zip.file("main.js", code.js);
      const content = await zip.generateAsync({ type: "blob" });
      saveAs(content, "portfolio-project.zip");
    }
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
          <span className="text-sm text-slate-600 font-medium">Portfolio Generator</span>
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
        {/* Left: form */}
        <section className="rounded-2xl border border-slate-200 bg-white/80 backdrop-blur-sm px-6 py-6 flex flex-col gap-6 shadow-lg">
          <div>
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-secondary-500 rounded-xl flex items-center justify-center">
                <FileText className="w-5 h-5 text-white" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-slate-800">
                  Describe Your Vision
                </h2>
                <p className="text-sm text-slate-600">
                  Share your professional story and let AI craft a stunning portfolio that showcases your unique journey.
                </p>
              </div>
            </div>
          </div>

          {/* Upload vs Manual Entry Toggle */}
          <div className="flex gap-3 mb-2">
            <button
              type="button"
              onClick={() => setUseManualEntry(true)}
              className={`flex-1 px-4 py-2 rounded-lg font-medium transition-all duration-300 ${
                useManualEntry
                  ? "bg-primary-500 text-white shadow-md"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              Manual Entry
            </button>
            <button
              type="button"
              onClick={() => {
                setUseManualEntry(false);
                fileInputRef.current?.click();
              }}
              className={`flex-1 px-4 py-2 rounded-lg font-medium transition-all duration-300 flex items-center justify-center gap-2 ${
                !useManualEntry
                  ? "bg-primary-500 text-white shadow-md"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              <Upload className="w-4 h-4" />
              Upload PDF
            </button>
          </div>

          {/* Hidden file input */}
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf"
            onChange={handlePdfUpload}
            className="hidden"
          />

          <form onSubmit={handleGenerate} className="flex flex-col gap-4">
            {useManualEntry && (
              <>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex flex-col gap-2">
                <label className="text-sm font-semibold text-slate-700 flex items-center gap-2">
                  <User className="w-4 h-4" />
                  Name
                </label>
                <input
                  required
                  className="px-4 py-3 rounded-xl border border-slate-200 bg-white text-sm outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all"
                  value={intent.name}
                  onChange={(e) => handleChange("name", e.target.value)}
                  placeholder="e.g. John Smith"
                />
              </div>
              <div className="flex flex-col gap-2">
                <label className="text-sm font-semibold text-slate-700 flex items-center gap-2">
                  <Briefcase className="w-4 h-4" />
                  Headline
                </label>
                <input
                  required
                  className="px-4 py-3 rounded-xl border border-slate-200 bg-white text-sm outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all"
                  value={intent.title}
                  onChange={(e) => handleChange("title", e.target.value)}
                  placeholder="e.g. Full-stack Developer"
                />
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-sm font-semibold text-slate-700">Personal Summary</label>
              <textarea
                required
                rows={4}
                className="px-4 py-3 rounded-xl border border-slate-200 bg-white text-sm outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 resize-none transition-all"
                value={intent.summary}
                onChange={(e) => handleChange("summary", e.target.value)}
                placeholder="Share 1-3 sentences about your experience, passions, and aspirations..."
              />
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-sm font-semibold text-slate-700">
                Skills (comma separated)
              </label>
              <input
                required
                className="px-4 py-3 rounded-xl border border-slate-200 bg-white text-sm outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all"
                value={intent.skills}
                onChange={(e) => handleChange("skills", e.target.value)}
                placeholder="React, Node.js, TailwindCSS, PostgreSQL, ..."
              />
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-sm font-semibold text-slate-700">
                Projects (bullet-style descriptions)
              </label>
              <textarea
                rows={4}
                className="px-4 py-3 rounded-xl border border-slate-200 bg-white text-sm outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 resize-none transition-all"
                value={intent.projects}
                onChange={(e) => handleChange("projects", e.target.value)}
                placeholder="- Project A: Innovative e-commerce platform built with React and Node.js, serving 10k+ users
- Project B: AI-powered analytics dashboard using Python and TensorFlow, reducing processing time by 40%"
              />
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-sm font-semibold text-slate-700">
                Experience (optional)
              </label>
              <textarea
                rows={4}
                className="px-4 py-3 rounded-xl border border-slate-200 bg-white text-sm outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 resize-none transition-all"
                value={intent.experience}
                onChange={(e) => handleChange("experience", e.target.value)}
                placeholder="- Senior Developer at TechCorp (2022-Present): Led team of 5, architected microservices
- Full-stack Developer at StartupXYZ (2020-2022): Built MVP from scratch, raised $2M funding"
              />
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-sm font-semibold text-slate-700 flex items-center gap-2">
                <GraduationCap className="w-4 h-4" />
                Education (optional)
              </label>
              <textarea
                rows={3}
                className="px-4 py-3 rounded-xl border border-slate-200 bg-white text-sm outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 resize-none transition-all"
                value={intent.education}
                onChange={(e) => handleChange("education", e.target.value)}
                placeholder="B.Tech Computer Science, IIT Delhi, 2020
M.Tech Software Engineering, IISc Bangalore, 2022"
              />
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-sm font-semibold text-slate-700 flex items-center gap-2">
                <Mail className="w-4 h-4" />
                Contact Email
              </label>
              <input
                type="email"
                className="px-4 py-3 rounded-xl border border-slate-200 bg-white text-sm outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all"
                value={intent.contactEmail}
                onChange={(e) => handleChange("contactEmail", e.target.value)}
                placeholder="your.email@example.com"
              />
            </div>
              </>
            )}

            {!useManualEntry && (
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 flex gap-3">
                <AlertCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                <div>
                  <h3 className="font-semibold text-blue-900 text-sm mb-1">Resume Extracted Successfully</h3>
                  <p className="text-blue-800 text-sm">Your resume data has been extracted. You can edit the fields below or upload a different PDF.</p>
                  <button
                    type="button"
                    onClick={() => {
                      setUseManualEntry(true);
                      setIntent(defaultIntent);
                    }}
                    className="text-blue-700 hover:text-blue-900 font-medium text-sm mt-2 underline"
                  >
                    Start over with manual entry
                  </button>
                </div>
              </div>
            )}

            {error && (
              <div className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg p-3">
                {error}
              </div>
            )}

            {pdfLoading && (
              <div className="text-sm text-blue-600 bg-blue-50 border border-blue-200 rounded-lg p-3 flex items-center gap-2">
                <div className="animate-spin rounded-full h-4 w-4 border-2 border-blue-600 border-t-transparent"></div>
                Parsing PDF...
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
                    Generating...
                  </>
                ) : (
                  <>
                    <Zap className="w-4 h-4" />
                    Generate Portfolio
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => {
                  setIntent(defaultIntent);
                  setCode({
                    html: "<!-- Generated HTML will appear here -->",
                    css: "/* Generated CSS will appear here */",
                    js: "// Generated JS will appear here",
                  });
                  setError("");
                }}
                className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-600 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition-all duration-200"
              >
                <RotateCcw className="w-4 h-4" />
                Reset Form
              </button>
            </div>
          </form>
        </section>

        {/* Right: preview + code toggle */}
        <section className="rounded-2xl border border-slate-200 bg-white/80 backdrop-blur-sm px-6 py-6 flex flex-col gap-4 shadow-lg">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <div className="w-10 h-10 bg-gradient-to-br from-accent-500 to-primary-500 rounded-xl flex items-center justify-center">
                  <Eye className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-slate-800">
                    Live Preview
                  </h2>
                  <p className="text-sm text-slate-600">
                    See your portfolio come to life in real-time.
                  </p>
                </div>
              </div>
            </div>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setShowCode(!showCode)}
                className="flex items-center gap-2 px-4 py-2 rounded-xl border border-primary-500 text-primary-600 hover:bg-primary-500 hover:text-white font-medium transition-all duration-300 hover:-translate-y-1"
              >
                <Code className="w-4 h-4" />
                {showCode ? "Hide Code" : "Show Code"}
              </button>
              <button
                type="button"
                onClick={handleDownloadZip}
                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-primary-500 to-secondary-500 hover:from-primary-600 hover:to-secondary-600 text-white font-medium transition-all duration-300 hover:-translate-y-1 hover:shadow-lg"
              >
                <Download className="w-4 h-4" />
                Download
              </button>
            </div>
          </div>

          {/* Preview iframe */}
          <div className="border border-slate-200 rounded-xl overflow-hidden min-h-[500px] shadow-inner">
            <iframe
              srcDoc={previewSrcDoc}
              className="w-full h-[500px] border-0"
              title="Portfolio Preview"
            />
          </div>

          {/* Code editor - conditionally shown */}
          {showCode && (
            <div className="mt-4 space-y-3">
              {/* Only show tabs if we have separate CSS/JS files */}
              {!code.html.trim().toLowerCase().startsWith('<!doctype') && (
                <div className="inline-flex rounded-xl bg-slate-100 p-1 w-fit shadow-inner">
                  {["html", "css", "js"].map((tab) => (
                    <button
                      key={tab}
                      type="button"
                      onClick={() => setActiveTab(tab)}
                      className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-300 ${
                        activeTab === tab
                          ? "bg-primary-500 text-white shadow-md"
                          : "text-slate-600 hover:text-primary-600 hover:-translate-y-0.5"
                      }`}
                    >
                      {tab.toUpperCase()}
                    </button>
                  ))}
                </div>
              )}

              <div className="border border-slate-200 rounded-xl overflow-hidden min-h-[320px] shadow-inner">
                <Editor
                  key={activeTab}
                  height="360px"
                  theme="light"
                  language={
                    code.html.trim().toLowerCase().startsWith('<!doctype') 
                      ? "html"
                      : activeTab === "html"
                      ? "html"
                      : activeTab === "css"
                      ? "css"
                      : "javascript"
                  }
                  value={
                    code.html.trim().toLowerCase().startsWith('<!doctype')
                      ? code.html
                      : code[activeTab]
                  }
                  onChange={(value) => {
                    if (code.html.trim().toLowerCase().startsWith('<!doctype')) {
                      setCode({ html: value || "", css: "", js: "" });
                    } else {
                      setCode((prev) => ({ ...prev, [activeTab]: value || "" }));
                    }
                  }}
                  options={{
                    minimap: { enabled: false },
                    fontSize: 14,
                    scrollBeyondLastLine: false,
                    smoothScrolling: true,
                    automaticLayout: true,
                    semanticHighlighting: { enabled: false },
                    wordWrap: 'on',
                    lineNumbers: 'on',
                    roundedSelection: false,
                    theme: 'vs-light',
                  }}
                />
              </div>
            </div>
          )}

          <div className="mt-3 text-xs text-slate-600 bg-slate-50 rounded-lg p-3 border border-slate-200">
            <strong className="text-slate-800">Pro Tip:</strong> Deploy your portfolio to GitHub Pages, Netlify, or Vercel for instant global reach. Your digital presence awaits!
          </div>
        </section>
      </main>
    </div>
  );
};

export default PortfolioGenerator;
