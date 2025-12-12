// Simple client that proxies through the backend to avoid CORS issues.
// The backend handles the Hugging Face API call.

import * as pdfjsLib from "pdfjs-dist";

const API_URL = "/api/portfolio/"; // Add trailing slash to match backend

// Initialize PDF.js worker
const initPdfWorker = () => {
  try {
    console.log("[PDF] Initializing PDF.js worker...");
    
    // Try local worker first (from public directory), fallback to CDN
    const localWorkerURL = "/pdf.worker.min.mjs";
    const pdfjsVersion = pdfjsLib.version;
    const cdnWorkerURL = `https://unpkg.com/pdfjs-dist@${pdfjsVersion}/build/pdf.worker.min.mjs`;
    
    // Use local worker if in development, CDN for production
    const workerURL = import.meta.env.DEV ? localWorkerURL : cdnWorkerURL;
    
    console.log("[PDF] Worker URL:", workerURL);
    console.log("[PDF] PDF.js version:", pdfjsVersion);
    console.log("[PDF] Environment:", import.meta.env.MODE);
    
    pdfjsLib.GlobalWorkerOptions.workerSrc = workerURL;
    
    console.log("[PDF] Worker initialized successfully");
  } catch (err) {
    console.error("[PDF] Error initializing worker:", err);
    throw err;
  }
};

export async function extractTextFromPdf(file) {
  try {
    console.log("[PDF] Starting PDF extraction for file:", file.name);
    initPdfWorker();
    
    const fileReader = new FileReader();
    
    return new Promise((resolve, reject) => {
      fileReader.onload = async (e) => {
        try {
          console.log("[PDF] File loaded, parsing PDF...");
          const pdf = await pdfjsLib.getDocument(new Uint8Array(e.target.result)).promise;
          console.log("[PDF] PDF loaded, total pages:", pdf.numPages);
          
          let fullText = "";
          
          for (let i = 0; i < pdf.numPages; i++) {
            console.log("[PDF] Extracting text from page:", i + 1);
            const page = await pdf.getPage(i + 1);
            const textContent = await page.getTextContent();
            const pageText = textContent.items.map(item => item.str).join(" ");
            fullText += pageText + "\n";
          }
          
          console.log("[PDF] Text extraction complete, extracted text length:", fullText.length);
          resolve(fullText);
        } catch (err) {
          console.error("[PDF] Error extracting text:", err);
          reject(err);
        }
      };
      
      fileReader.onerror = () => {
        console.error("[PDF] FileReader error");
        reject(new Error("Failed to read file"));
      };
      
      console.log("[PDF] Starting to read file...");
      fileReader.readAsArrayBuffer(file);
    });
  } catch (err) {
    console.error("[PDF] Error in extractTextFromPdf:", err);
    throw new Error("Failed to parse PDF: " + err.message);
  }
}

export async function generatePortfolioCode(intent) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 120000); // 120 second timeout for generation

  try {
    console.log("[Portfolio] Sending data to backend:", intent);
    
    const response = await fetch(API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(intent),
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      const text = await response.text();
      console.error("[Portfolio] API error response:", text);
      throw new Error(`API error: ${response.status} ${text}`);
    }

    const data = await response.json();
    console.log("[Portfolio] Received response from backend");
  console.log("[Portfolio] Full response data:", data);
  console.log("[Portfolio] Response keys:", Object.keys(data));

    // Backend returns { html: "..." }
    const html = data.html || "";
    
    if (!html) {
      console.error("[Portfolio] No HTML in response! Received:", data);
      throw new Error("Backend did not return HTML. Check if portfolio endpoint is working.");
    }

    return {
      html: html,
    };
  } catch (err) {
    clearTimeout(timeoutId);

    if (err.name === "AbortError") {
      throw new Error("Request timed out after 60 seconds");
    }

    throw err;
  }
}

export async function generateLearningFlow(topic, experienceLevel, weeklyHours) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 60000); // 60 second timeout

  try {
    const response = await fetch("/api/learnflow/", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        topic,
        experienceLevel,
        weeklyHours,
      }),
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      const text = await response.text();
      throw new Error(`API error: ${response.status} ${text}`);
    }

    const data = await response.json();
    return data;
  } catch (err) {
    clearTimeout(timeoutId);

    if (err.name === "AbortError") {
      throw new Error("Request timed out after 60 seconds");
    }

    throw err;
  }
}

export async function analyzeGitHubRepo(repoUrl) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 60000); // 60 second timeout

  try {
    const response = await fetch("/api/analyze-github", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        repoUrl,
      }),
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      const text = await response.text();
      throw new Error(`API error: ${response.status} ${text}`);
    }

    const data = await response.json();
    
    // Transform backend response to frontend expected format
    const overallScore = data.metrics && data.metrics.length > 0
      ? Math.round(data.metrics.reduce((sum, m) => sum + m.score, 0) / data.metrics.length)
      : 50;

    // Create scores object from metrics
    const scores = {};
    if (data.metrics && Array.isArray(data.metrics)) {
      data.metrics.forEach(metric => {
        scores[metric.name.toLowerCase().replace(/\s+/g, '')] = metric.score;
      });
    }

    // Derive complexity level from Complexity metric score
    let complexityLevel = 'intermediate';
    let estimatedExperience = 'Intermediate developers can navigate the codebase.';
    const complexityScore = scores.complexity ?? null;
    if (complexityScore !== null && complexityScore !== undefined) {
      if (complexityScore < 40) {
        complexityLevel = 'beginner';
        estimatedExperience = 'Suitable for beginners; low complexity codebase.';
      } else if (complexityScore < 70) {
        complexityLevel = 'intermediate';
        estimatedExperience = 'Intermediate developers can navigate comfortably.';
      } else {
        complexityLevel = 'advanced';
        estimatedExperience = 'Advanced experience recommended; complex codebase.';
      }
    }

    // Basic repo name/fullName parsing for display
    const urlParts = repoUrl.replace(/\.git$/, '').split('/').filter(Boolean);
    const repoName = urlParts[urlParts.length - 1] || repoUrl;
    const repoFullName = urlParts.slice(-2).join('/') || repoUrl;

    return {
      repository: {
        name: repoName,
        fullName: repoFullName,
        url: repoUrl,
        language: data.tech_stack && data.tech_stack.length > 0 ? data.tech_stack[0] : 'Unknown',
        stars: 0,
        forks: 0,
        issues: 0,
        watchers: 0,
        description: data.repo_summary || 'No description'
      },
      aiInsights: {
        overallScore: overallScore,
        summary: data.repo_summary || 'Repository analysis complete',
        scores: scores,
        insights: data.repo_summary ? [data.repo_summary] : [],
        strengths: data.strengths || [],
        improvements: data.weaknesses || [],
        recommendations: data.suggestions || [],
        technologies: data.tech_stack || [],
        complexity: complexityLevel,
        estimatedExperience: estimatedExperience
      },
      metrics: data.metrics || [],
      tech_stack: data.tech_stack || [],
      strengths: data.strengths || [],
      weaknesses: data.weaknesses || [],
      suggestions: data.suggestions || [],
      evidence_ids: data.evidence_ids || [],
      evidence_snippets: data.evidence_snippets || []
    };
  } catch (err) {
    clearTimeout(timeoutId);

    if (err.name === "AbortError") {
      throw new Error("Request timed out after 60 seconds");
    }

    throw err;
  }
}

export async function auditSecurity({ code, repoUrl, inputType }) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 60000); // 60 second timeout

  try {
    const response = await fetch("/api/audit-security", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        code,
        repoUrl,
        inputType,
      }),
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      const text = await response.text();
      throw new Error(`API error: ${response.status} ${text}`);
    }

    const data = await response.json();
    return data;
  } catch (err) {
    clearTimeout(timeoutId);

    if (err.name === "AbortError") {
      throw new Error("Request timed out after 60 seconds");
    }

    throw err;
  }
}

export async function analyzeSkillGap({ resume, jobDescription, jobDescriptionUrl, inputType }) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 60000); // 60 second timeout

  try {
    const response = await fetch("/api/analyze-skill-gap/", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        resume,
        jobDescription,
        jobDescriptionUrl,
        inputType,
      }),
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      const text = await response.text();
      throw new Error(`API error: ${response.status} ${text}`);
    }

    const data = await response.json();
    return data;
  } catch (err) {
    clearTimeout(timeoutId);

    if (err.name === "AbortError") {
      throw new Error("Request timed out after 60 seconds");
    }

    throw err;
  }
}

export async function generateCodeDiagrams({ code, repoUrl, inputType }) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 60000); // 60 second timeout

  try {
    const response = await fetch("/api/generate-code-diagrams", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        code,
        repoUrl,
        inputType,
      }),
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      const text = await response.text();
      throw new Error(`API error: ${response.status} ${text}`);
    }

    const data = await response.json();

    // Transform backend response into frontend shape
    const diagramType = data.uml_type || 'class';
    const diagramTitle = diagramType === 'erd' ? 'ER Diagram'
                        : diagramType === 'sequence' ? 'Sequence Diagram'
                        : diagramType === 'flowchart' ? 'Flow Diagram'
                        : 'Class Diagram';

    return {
      diagrams: [
        {
          type: diagramType,
          title: diagramTitle,
          plantuml: data.mermaid_diagram || '',
          description: data.explanation || ''
        }
      ],
      apiRoutes: [],
      folderStructure: null,
      summary: {
        classesCount: 0,
        endpointsCount: 0,
        dependenciesCount: 0,
        architectureType: diagramTitle,
        complexity: 'Unknown',
        languages: ['Unknown']
      }
    };
  } catch (err) {
    clearTimeout(timeoutId);

    if (err.name === "AbortError") {
      throw new Error("Request timed out after 60 seconds");
    }

    throw err;
  }
}
