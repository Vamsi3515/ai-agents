import React from "react";
import { Routes, Route } from "react-router-dom";
import Landing from "./components/Landing";
import Home from "./components/Home";
import PortfolioGenerator from "./components/PortfolioGenerator";
import LearningFlowGenerator from "./components/LearningFlowGenerator";
import GitHubAnalyzer from "./components/GitHubAnalyzer";
import SecurityAuditor from "./components/SecurityAuditor";
import SkillGapMatcher from "./components/SkillGapMatcher";
import CodeToDiagram from "./components/CodeToDiagram";

const App = () => {
  return (
    <div className="min-h-screen bg-pageBg text-sm sm:text-base">
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/home" element={<Home />} />
        <Route path="/portfolio-generator" element={<PortfolioGenerator />} />
        <Route path="/learning-flow" element={<LearningFlowGenerator />} />
        <Route path="/github-analyzer" element={<GitHubAnalyzer />} />
        <Route path="/security-auditor" element={<SecurityAuditor />} />
        <Route path="/skill-gap-matcher" element={<SkillGapMatcher />} />
        <Route path="/code-to-diagram" element={<CodeToDiagram />} />
      </Routes>
    </div>
  );
};

export default App;
