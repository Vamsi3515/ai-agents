import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { auditSecurity } from "../utils/aiClient";
import {
  Sparkles,
  ArrowLeft,
  Shield,
  AlertTriangle,
  CheckCircle,
  Code,
  Github,
  FileText,
  RotateCcw,
  Zap
} from "lucide-react";

const SecurityAuditor = () => {
  const navigate = useNavigate();
  const [code, setCode] = useState("");
  const [repoUrl, setRepoUrl] = useState("");
  const [inputType, setInputType] = useState("code");
  const [isLoading, setIsLoading] = useState(false);
  const [results, setResults] = useState(null);
  const [error, setError] = useState("");

  const handleAudit = async () => {
    if (!code.trim() && !repoUrl.trim()) {
      setError("Please provide either code or repository URL");
      return;
    }

    setIsLoading(true);
    setError("");
    setResults(null);

    try {
      const auditResults = await auditSecurity({
        code: inputType === "code" ? code : "",
        repoUrl: inputType === "repo" ? repoUrl : "",
        inputType,
      });
      setResults(auditResults);
    } catch (err) {
      setError(err.message || "Failed to audit security. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const VulnerabilityCard = ({ title, severity, description, fixes, cwe }) => {
    const severityStyles = {
      critical: {
        bg: "bg-gradient-to-br from-red-50 to-red-100 border-red-200",
        text: "text-red-800",
        icon: <AlertTriangle className="w-5 h-5 text-red-600" />,
        badge: "bg-red-100 text-red-700 border-red-200"
      },
      high: {
        bg: "bg-gradient-to-br from-orange-50 to-orange-100 border-orange-200",
        text: "text-orange-800",
        icon: <AlertTriangle className="w-5 h-5 text-orange-600" />,
        badge: "bg-orange-100 text-orange-700 border-orange-200"
      },
      medium: {
        bg: "bg-gradient-to-br from-amber-50 to-amber-100 border-amber-200",
        text: "text-amber-800",
        icon: <AlertTriangle className="w-5 h-5 text-amber-600" />,
        badge: "bg-amber-100 text-amber-700 border-amber-200"
      },
      low: {
        bg: "bg-gradient-to-br from-emerald-50 to-emerald-100 border-emerald-200",
        text: "text-emerald-800",
        icon: <CheckCircle className="w-5 h-5 text-emerald-600" />,
        badge: "bg-emerald-100 text-emerald-700 border-emerald-200"
      },
    };

    const style = severityStyles[severity] || severityStyles.medium;

    return (
      <div className={`border-2 rounded-xl p-6 ${style.bg}`}>
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-3">
            {style.icon}
            <h4 className="font-semibold text-lg text-slate-800">{title}</h4>
          </div>
          <span className={`px-3 py-1.5 rounded-full text-sm font-medium border ${style.badge} uppercase`}>
            {severity}
          </span>
        </div>

        {cwe && (
          <div className="mb-3 flex items-center gap-2">
            <Code className="w-4 h-4 text-slate-500" />
            <span className="text-sm text-slate-600">
              <strong>CWE:</strong> {cwe}
            </span>
          </div>
        )}

        <p className="mb-4 text-slate-700 leading-relaxed">{description}</p>

        {fixes && fixes.length > 0 && (
          <div>
            <h5 className="font-medium text-slate-800 mb-3 flex items-center gap-2">
              <Zap className="w-4 h-4" />
              Recommended Fixes
            </h5>
            <ul className="space-y-2">
              {fixes.map((fix, index) => (
                <li key={index} className="text-slate-700 text-sm flex items-start gap-2">
                  <CheckCircle className="w-4 h-4 mt-0.5 flex-shrink-0 text-emerald-500" />
                  {fix}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    );
  };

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
          <span className="text-sm text-slate-600 font-medium">Security Auditor</span>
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
            <Shield className="w-4 h-4" />
            Security Audit
          </div>
          <h2 className="text-4xl sm:text-5xl font-bold bg-gradient-to-r from-slate-800 via-primary-600 to-secondary-600 bg-clip-text text-transparent">
            Security Auditor
          </h2>
          <p className="text-lg text-slate-600 max-w-2xl mx-auto leading-relaxed">
            Scan your code for OWASP Top 10 and CWE vulnerabilities. Get detailed security analysis and actionable fixes.
          </p>
        </div>

        <div className="max-w-4xl mx-auto w-full">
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
                    Code to Audit
                  </label>
                  <textarea
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    placeholder="Paste your API code or backend code here..."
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
                  <AlertTriangle className="w-5 h-5 flex-shrink-0" />
                  {error}
                </div>
              )}

              <button
                onClick={handleAudit}
                disabled={isLoading}
                className="w-full bg-gradient-to-r from-primary-500 to-secondary-500 text-white font-semibold py-4 px-6 rounded-xl hover:shadow-lg transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {isLoading ? (
                  <>
                    <RotateCcw className="w-5 h-5 animate-spin" />
                    Auditing Security...
                  </>
                ) : (
                  <>
                    <Shield className="w-5 h-5" />
                    Audit Security
                  </>
                )}
              </button>
            </div>
          </div>

          {results && (
            <div className="space-y-8">
              {/* Security Summary */}
              <div className="bg-white/80 backdrop-blur-sm rounded-2xl border border-slate-200 shadow-lg p-8">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-10 h-10 bg-gradient-to-br from-red-500 to-orange-500 rounded-xl flex items-center justify-center">
                    <AlertTriangle className="w-6 h-6 text-white" />
                  </div>
                  <h3 className="text-2xl font-bold text-slate-800">
                    Security Audit Results
                  </h3>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="text-center p-6 bg-gradient-to-br from-red-50 to-red-100 rounded-xl border border-red-200">
                    <div className="text-3xl font-bold text-red-600 mb-2">
                      {results.summary.critical}
                    </div>
                    <div className="text-lg text-slate-600 font-medium">Critical</div>
                  </div>
                  <div className="text-center p-6 bg-gradient-to-br from-orange-50 to-orange-100 rounded-xl border border-orange-200">
                    <div className="text-3xl font-bold text-orange-600 mb-2">
                      {results.summary.high}
                    </div>
                    <div className="text-lg text-slate-600 font-medium">High</div>
                  </div>
                  <div className="text-center p-6 bg-gradient-to-br from-amber-50 to-amber-100 rounded-xl border border-amber-200">
                    <div className="text-3xl font-bold text-amber-600 mb-2">
                      {results.summary.medium + results.summary.low}
                    </div>
                    <div className="text-lg text-slate-600 font-medium">Medium/Low</div>
                  </div>
                </div>
              </div>

              {/* Vulnerabilities */}
              <div className="bg-white/80 backdrop-blur-sm rounded-2xl border border-slate-200 shadow-lg p-8">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-10 h-10 bg-gradient-to-br from-red-500 to-red-600 rounded-xl flex items-center justify-center">
                    <Shield className="w-6 h-6 text-white" />
                  </div>
                  <h4 className="text-xl font-bold text-slate-800">
                    Detected Vulnerabilities
                  </h4>
                </div>

                {results.vulnerabilities.length === 0 ? (
                  <div className="text-center py-12">
                    <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-4">
                      <CheckCircle className="w-8 h-8 text-emerald-600" />
                    </div>
                    <h5 className="text-xl font-semibold text-emerald-800 mb-2">No vulnerabilities detected!</h5>
                    <p className="text-slate-600">Your code appears to be secure.</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {results.vulnerabilities.map((vuln, index) => (
                      <VulnerabilityCard
                        key={index}
                        title={vuln.title}
                        severity={vuln.severity}
                        description={vuln.description}
                        fixes={vuln.fixes}
                        cwe={vuln.cwe}
                      />
                    ))}
                  </div>
                )}
              </div>

              {/* Recommendations */}
              {results.recommendations && results.recommendations.length > 0 && (
                <div className="bg-white/80 backdrop-blur-sm rounded-2xl border border-slate-200 shadow-lg p-8">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-500 rounded-xl flex items-center justify-center">
                      <Zap className="w-6 h-6 text-white" />
                    </div>
                    <h4 className="text-xl font-bold text-slate-800">
                      Security Recommendations
                    </h4>
                  </div>
                  <div className="bg-gradient-to-br from-blue-50 to-blue-100 border border-blue-200 rounded-xl p-6">
                    <ul className="space-y-3">
                      {results.recommendations.map((rec, index) => (
                        <li key={index} className="text-blue-800 flex items-start gap-2">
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

export default SecurityAuditor;