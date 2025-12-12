import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { analyzeSkillGap } from "../utils/aiClient";
import {
  Sparkles,
  ArrowLeft,
  Target,
  FileText,
  Upload,
  Briefcase,
  CheckCircle,
  XCircle,
  AlertTriangle,
  RotateCcw,
  TrendingUp,
  Users,
  Award,
  Loader2,
  BookOpen,
  Clock,
  User,
  Minus,
  ChevronRight,
  Link,
  BarChart3,
  Building,
  Compass,
  Lightbulb
} from "lucide-react";
import { AlertCircle } from "lucide-react";

const SkillGapMatcher = () => {
  const navigate = useNavigate();
  const [resume, setResume] = useState("");
  const [jobDescription, setJobDescription] = useState("");
  const [jobDescriptionUrl, setJobDescriptionUrl] = useState("");
  const [inputType, setInputType] = useState("text");
  const [resumeFile, setResumeFile] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [results, setResults] = useState(null);
  const [error, setError] = useState("");

  const handleFileUpload = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    // Validate file type
    const allowedTypes = [
      'application/pdf',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'text/plain'
    ];
    const allowedExtensions = ['.pdf', '.docx', '.txt'];

    const fileExtension = file.name.toLowerCase().substring(file.name.lastIndexOf('.'));
    const isValidType = allowedTypes.includes(file.type) || allowedExtensions.includes(fileExtension);

    if (!isValidType) {
      setError("Please upload a PDF, DOCX, or TXT file");
      return;
    }

    setResumeFile(file);
    setIsUploading(true);
    setError("");

    try {
      const formData = new FormData();
      formData.append('file', file);

      const response = await fetch('/api/extract-resume-text', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        throw new Error(`Upload failed: ${response.status}`);
      }

      const data = await response.json();
      setResume(data.text);
    } catch (err) {
      setError(err.message || "Failed to extract text from file");
    } finally {
      setIsUploading(false);
    }
  };

  const handleAnalyze = async () => {
    if (!resume.trim()) {
      setError("Please provide your resume");
      return;
    }

    if (inputType === "text" && !jobDescription.trim()) {
      setError("Please provide the job description");
      return;
    }

    if (inputType === "url" && !jobDescriptionUrl.trim()) {
      setError("Please provide the job description URL");
      return;
    }

    setIsLoading(true);
    setError("");
    setResults(null);

    try {
      const analysisResults = await analyzeSkillGap({
        resume,
        jobDescription: inputType === "text" ? jobDescription : "",
        jobDescriptionUrl: inputType === "url" ? jobDescriptionUrl : "",
        inputType,
      });
      setResults(analysisResults);
    } catch (err) {
      setError(err.message || "Failed to analyze skill gap. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const getGapColor = (percentage) => {
    if (percentage <= 20) return "text-green-600 bg-green-100";
    if (percentage <= 40) return "text-yellow-600 bg-yellow-100";
    if (percentage <= 60) return "text-orange-600 bg-orange-100";
    return "text-red-600 bg-red-100";
  };

  const SkillCard = ({ title, skills, type }) => {
    const bgColor = type === "matching" ? "bg-gradient-to-br from-emerald-50 to-emerald-100 border-emerald-200" :
                   type === "missing" ? "bg-gradient-to-br from-red-50 to-red-100 border-red-200" :
                   "bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200";

    const icon = type === "matching" ? <CheckCircle className="w-5 h-5 text-emerald-600" /> :
              type === "missing" ? <XCircle className="w-5 h-5 text-red-600" /> :
              <Info className="w-5 h-5 text-blue-600" />;

    return (
      <div className={`border-2 rounded-xl p-6 ${bgColor}`}>
        <div className="flex items-center gap-2 mb-4">
          {icon}
          <h4 className="font-semibold text-lg text-slate-800">{title}</h4>
        </div>
        {skills && skills.length > 0 ? (
          <div className="flex flex-wrap gap-2">
            {skills.map((skill, index) => (
              <span
                key={index}
                className="px-3 py-1.5 bg-white rounded-full text-sm border border-slate-200 font-medium text-slate-700 shadow-sm"
              >
                {skill}
              </span>
            ))}
          </div>
        ) : (
          <p className="text-slate-500 italic flex items-center gap-2">
            <Minus className="w-4 h-4" />
            None identified
          </p>
        )}
      </div>
    );
  };

  const StudyPathCard = ({ phase, duration, topics, resources }) => (
    <div className="border border-slate-200 rounded-xl p-6 bg-gradient-to-br from-slate-50 to-white shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <h4 className="font-semibold text-xl text-slate-800 flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-primary-600" />
          {phase}
        </h4>
        <span className="px-3 py-1.5 bg-primary-100 text-primary-700 rounded-full text-sm font-medium flex items-center gap-1">
          <Clock className="w-4 h-4" />
          {duration}
        </span>
      </div>

      <div className="mb-4">
        <h5 className="font-medium text-slate-700 mb-2 flex items-center gap-2">
          <Target className="w-4 h-4" />
          Key Topics
        </h5>
        <div className="flex flex-wrap gap-2">
          {topics.map((topic, index) => (
            <span
              key={index}
              className="px-3 py-1 bg-secondary-100 text-secondary-700 rounded-full text-sm border border-secondary-200"
            >
              {topic}
            </span>
          ))}
        </div>
      </div>

      {resources && resources.length > 0 && (
        <div>
          <h5 className="font-medium text-slate-700 mb-2 flex items-center gap-2">
            <Link className="w-4 h-4" />
            Recommended Resources
          </h5>
          <ul className="space-y-1">
            {resources.map((resource, index) => (
              <li key={index} className="text-slate-600 text-sm flex items-start gap-2">
                <ChevronRight className="w-4 h-4 mt-0.5 flex-shrink-0 text-primary-500" />
                {resource}
              </li>
            ))}
          </ul>
        </div>
      )}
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
          <span className="text-sm text-slate-600 font-medium">Skill Gap Matcher</span>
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
            <Target className="w-4 h-4" />
            Skill Gap Analysis
          </div>
          <h2 className="text-4xl sm:text-5xl font-bold bg-gradient-to-r from-slate-800 via-primary-600 to-secondary-600 bg-clip-text text-transparent">
            Bridge Your Skill Gaps
          </h2>
          <p className="text-lg text-slate-600 max-w-2xl mx-auto leading-relaxed">
            Analyze your resume against job descriptions to identify skill gaps and create personalized learning paths.
          </p>
        </div>

        <div className="max-w-6xl mx-auto w-full">
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl border border-slate-200 shadow-lg p-8 mb-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
              <div className="space-y-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-8 h-8 bg-primary-100 rounded-lg flex items-center justify-center">
                    <FileText className="w-5 h-5 text-primary-600" />
                  </div>
                  <h3 className="text-xl font-semibold text-slate-800">Resume Upload</h3>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">
                      Upload Resume File
                    </label>
                    <div className="relative">
                      <input
                        type="file"
                        accept=".pdf,.docx,.txt"
                        onChange={handleFileUpload}
                        disabled={isUploading}
                        className="w-full p-4 border-2 border-slate-200 rounded-xl focus:border-primary-500 focus:ring-2 focus:ring-primary-100 transition-all duration-200 file:mr-4 file:py-3 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-primary-500 file:text-white hover:file:bg-primary-600 disabled:opacity-50"
                      />
                      {isUploading && (
                        <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                          <Loader2 className="w-5 h-5 text-primary-500 animate-spin" />
                        </div>
                      )}
                    </div>
                    {resumeFile && !isUploading && (
                      <div className="flex items-center gap-2 mt-2 text-sm text-emerald-600">
                        <CheckCircle className="w-4 h-4" />
                        File uploaded: {resumeFile.name}
                      </div>
                    )}
                  </div>

                  <div className="relative">
                    <label className="block text-sm font-medium text-slate-700 mb-2">
                      Or Paste Resume Text
                    </label>
                    <textarea
                      value={resume}
                      onChange={(e) => setResume(e.target.value)}
                      placeholder="Paste your resume content here..."
                      className="w-full h-40 p-4 border-2 border-slate-200 rounded-xl resize-none focus:border-primary-500 focus:ring-2 focus:ring-primary-100 transition-all duration-200"
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-8 h-8 bg-secondary-100 rounded-lg flex items-center justify-center">
                    <Briefcase className="w-5 h-5 text-secondary-600" />
                  </div>
                  <h3 className="text-xl font-semibold text-slate-800">Job Description</h3>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-3">
                      Input Method
                    </label>
                    <div className="flex gap-4">
                      <label className="flex items-center cursor-pointer">
                        <input
                          type="radio"
                          value="text"
                          checked={inputType === "text"}
                          onChange={(e) => setInputType(e.target.value)}
                          className="w-4 h-4 text-primary-600 border-slate-300 focus:ring-primary-500"
                        />
                        <span className="ml-2 text-sm text-slate-700">Paste Text</span>
                      </label>
                      <label className="flex items-center cursor-pointer">
                        <input
                          type="radio"
                          value="url"
                          checked={inputType === "url"}
                          onChange={(e) => setInputType(e.target.value)}
                          className="w-4 h-4 text-primary-600 border-slate-300 focus:ring-primary-500"
                        />
                        <span className="ml-2 text-sm text-slate-700">Job URL</span>
                      </label>
                    </div>
                  </div>

                  {inputType === "text" ? (
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">
                        Job Description Text
                      </label>
                      <textarea
                        value={jobDescription}
                        onChange={(e) => setJobDescription(e.target.value)}
                        placeholder="Paste the job description here..."
                        className="w-full h-40 p-4 border-2 border-slate-200 rounded-xl resize-none focus:border-primary-500 focus:ring-2 focus:ring-primary-100 transition-all duration-200"
                      />
                    </div>
                  ) : (
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">
                        Job Description URL
                      </label>
                      <input
                        type="url"
                        value={jobDescriptionUrl}
                        onChange={(e) => setJobDescriptionUrl(e.target.value)}
                        placeholder="https://example.com/job-description"
                        className="w-full p-4 border-2 border-slate-200 rounded-xl focus:border-primary-500 focus:ring-2 focus:ring-primary-100 transition-all duration-200"
                      />
                    </div>
                  )}
                </div>
              </div>
            </div>

            {error && (
              <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl text-red-800 flex items-center gap-2">
                <AlertCircle className="w-5 h-5 flex-shrink-0" />
                {error}
              </div>
            )}

            <button
              onClick={handleAnalyze}
              disabled={isLoading}
              className="w-full bg-gradient-to-r from-primary-500 to-secondary-500 text-white font-semibold py-4 px-6 rounded-xl hover:shadow-lg transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Analyzing Skill Gap...
                </>
              ) : (
                <>
                  <Target className="w-5 h-5" />
                  Analyze Skill Gap
                </>
              )}
            </button>
          </div>

          {results && (
            <div className="space-y-8">
              {/* Overall Gap Summary */}
              <div className="bg-white/80 backdrop-blur-sm rounded-2xl border border-slate-200 shadow-lg p-8">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-secondary-500 rounded-xl flex items-center justify-center">
                    <BarChart3 className="w-6 h-6 text-white" />
                  </div>
                  <h3 className="text-2xl font-bold text-slate-800">
                    Skill Gap Analysis Results
                  </h3>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="text-center p-6 bg-gradient-to-br from-red-50 to-red-100 rounded-xl border border-red-200">
                    <div className={`text-4xl font-bold mb-2 ${getGapColor(results.overallGap)}`}>
                      {results.overallGap}%
                    </div>
                    <div className="text-lg text-slate-600 font-medium">Overall Gap</div>
                  </div>
                  <div className="text-center p-6 bg-gradient-to-br from-emerald-50 to-emerald-100 rounded-xl border border-emerald-200">
                    <div className="text-4xl font-bold text-emerald-600 mb-2">
                      {results.skillMatch}%
                    </div>
                    <div className="text-lg text-slate-600 font-medium">Skill Match</div>
                  </div>
                  <div className="text-center p-6 bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl border border-blue-200">
                    <div className="text-4xl font-bold text-blue-600 mb-2">
                      {results.experienceMatch}%
                    </div>
                    <div className="text-lg text-slate-600 font-medium">Experience Match</div>
                  </div>
                </div>
              </div>

              {/* Skills Analysis */}
              <div className="bg-white/80 backdrop-blur-sm rounded-2xl border border-slate-200 shadow-lg p-8">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-10 h-10 bg-gradient-to-br from-emerald-500 to-teal-500 rounded-xl flex items-center justify-center">
                    <CheckCircle className="w-6 h-6 text-white" />
                  </div>
                  <h4 className="text-xl font-bold text-slate-800">
                    Skills Analysis
                  </h4>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <SkillCard
                    title="Matching Skills"
                    skills={results.matchingSkills}
                    type="matching"
                  />
                  <SkillCard
                    title="Missing Hard Skills"
                    skills={results.missingHardSkills}
                    type="missing"
                  />
                  <SkillCard
                    title="Missing Soft Skills"
                    skills={results.missingSoftSkills}
                    type="missing"
                  />
                </div>
              </div>

              {/* Experience Analysis */}
              <div className="bg-white/80 backdrop-blur-sm rounded-2xl border border-slate-200 shadow-lg p-8">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-500 rounded-xl flex items-center justify-center">
                    <Briefcase className="w-6 h-6 text-white" />
                  </div>
                  <h4 className="text-xl font-bold text-slate-800">
                    Experience Analysis
                  </h4>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                  <div className="p-6 bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl border border-blue-200">
                    <h5 className="font-semibold text-blue-800 mb-2 flex items-center gap-2">
                      <Clock className="w-4 h-4" />
                      Required Experience
                    </h5>
                    <p className="text-blue-700">{results.requiredExperience}</p>
                  </div>
                  <div className="p-6 bg-gradient-to-br from-emerald-50 to-emerald-100 rounded-xl border border-emerald-200">
                    <h5 className="font-semibold text-emerald-800 mb-2 flex items-center gap-2">
                      <User className="w-4 h-4" />
                      Your Experience Level
                    </h5>
                    <p className="text-emerald-700">{results.candidateExperience}</p>
                  </div>
                </div>
                <div className="p-6 bg-gradient-to-br from-amber-50 to-amber-100 rounded-xl border border-amber-200">
                  <h5 className="font-semibold text-amber-800 mb-2 flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4" />
                    Experience Gap Assessment
                  </h5>
                  <p className="text-amber-700">{results.experienceGap}</p>
                </div>
              </div>

              {/* Industry & Domain Analysis */}
              <div className="bg-white/80 backdrop-blur-sm rounded-2xl border border-slate-200 shadow-lg p-8">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-pink-500 rounded-xl flex items-center justify-center">
                    <Building className="w-6 h-6 text-white" />
                  </div>
                  <h4 className="text-xl font-bold text-slate-800">
                    Industry & Domain Analysis
                  </h4>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="p-6 bg-gradient-to-br from-purple-50 to-purple-100 rounded-xl border border-purple-200">
                    <h5 className="font-semibold text-purple-800 mb-2 flex items-center gap-2">
                      <Target className="w-4 h-4" />
                      Industry Match
                    </h5>
                    <p className="text-purple-700">{results.industryMatch}</p>
                  </div>
                  <div className="p-6 bg-gradient-to-br from-indigo-50 to-indigo-100 rounded-xl border border-indigo-200">
                    <h5 className="font-semibold text-indigo-800 mb-2 flex items-center gap-2">
                      <Compass className="w-4 h-4" />
                      Domain Alignment
                    </h5>
                    <p className="text-indigo-700">{results.domainAlignment}</p>
                  </div>
                </div>
              </div>

              {/* Personalized Study Path */}
              <div className="bg-white/80 backdrop-blur-sm rounded-2xl border border-slate-200 shadow-lg p-8">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-10 h-10 bg-gradient-to-br from-emerald-500 to-green-500 rounded-xl flex items-center justify-center">
                    <BookOpen className="w-6 h-6 text-white" />
                  </div>
                  <h4 className="text-xl font-bold text-slate-800">
                    Personalized Study Path
                  </h4>
                </div>
                <div className="space-y-4">
                  {results.studyPath && results.studyPath.map((phase, index) => (
                    <StudyPathCard
                      key={index}
                      phase={phase.phase}
                      duration={phase.duration}
                      topics={phase.topics}
                      resources={phase.resources}
                    />
                  ))}
                </div>
              </div>

              {/* Recommendations */}
              {results.recommendations && results.recommendations.length > 0 && (
                <div className="bg-white/80 backdrop-blur-sm rounded-2xl border border-slate-200 shadow-lg p-8">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="w-10 h-10 bg-gradient-to-br from-amber-500 to-orange-500 rounded-xl flex items-center justify-center">
                      <Lightbulb className="w-6 h-6 text-white" />
                    </div>
                    <h4 className="text-xl font-bold text-slate-800">
                      Actionable Recommendations
                    </h4>
                  </div>
                  <div className="bg-gradient-to-br from-amber-50 to-amber-100 border border-amber-200 rounded-xl p-6">
                    <ul className="space-y-3">
                      {results.recommendations.map((rec, index) => (
                        <li key={index} className="text-amber-800 flex items-start gap-2">
                          <CheckCircle className="w-5 h-5 mt-0.5 flex-shrink-0" />
                          {rec}
                        </li>
                      ))}
                    </ul>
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

export default SkillGapMatcher;