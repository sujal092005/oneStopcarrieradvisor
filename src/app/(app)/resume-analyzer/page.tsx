"use client";

import * as React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Upload, FileText, Download, CheckCircle, XCircle, AlertCircle, TrendingUp, Target, BookOpen, Award, Briefcase } from "lucide-react";
import atsKeywords from "@/data/ats-keywords.json";
import { GlassCard } from "@/components/ui/GlassCard";
import { PageHeader } from "@/components/ui/PageHeader";
import { Button } from "@/components/ui/Button";
import { ProgressBar } from "@/components/ui/ProgressBar";

interface ResumeAnalysis {
  score: number;
  keywordScore: number;
  sectionScore: number;
  structureScore: number;
  foundKeywords: string[];
  missingKeywords: string[];
  foundSections: string[];
  missingSections: string[];
  suggestions: string[];
  improvements: string[];
}

interface AnalysisHistory {
  date: string;
  score: number;
  improvements: number;
}

export default function ResumeAnalyzerPage() {
  const [file, setFile] = React.useState<File | null>(null);
  const [isAnalyzing, setIsAnalyzing] = React.useState(false);
  const [analysis, setAnalysis] = React.useState<ResumeAnalysis | null>(null);
  const [resumeText, setResumeText] = React.useState<string>("");
  const [history, setHistory] = React.useState<AnalysisHistory[]>([]);
  const [selectedJob, setSelectedJob] = React.useState<string>("");
  const [jobDescription, setJobDescription] = React.useState<string>("");
  const [jobMatch, setJobMatch] = React.useState<number | null>(null);

  // Mock job options for comparison
  const jobOptions = [
    "Software Engineer",
    "Frontend Developer", 
    "Data Scientist",
    "Product Manager",
    "DevOps Engineer"
  ];

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const uploadedFile = event.target.files?.[0];
    if (uploadedFile) {
      setFile(uploadedFile);
      
      // Real file reading for actual documents
      if (uploadedFile.type === "application/pdf" || uploadedFile.type === "application/msword" || uploadedFile.type === "application/vnd.openxmlformats-officedocument.wordprocessingml.document") {
        const reader = new FileReader();
        reader.onload = (e) => {
          const text = e.target?.result as string;
          if (text) {
            setResumeText(text);
          }
        };
        
        if (uploadedFile.type === "application/pdf") {
          reader.readAsText(uploadedFile);
        } else {
          reader.readAsText(uploadedFile);
        }
      } else {
        alert("Please upload a PDF or DOC file");
      }
    }
  };

  const simulateTextExtraction = (uploadedFile: File) => {
    // Simulate text extraction with mock content
    const mockResumeText = `
      John Doe
      Software Engineer
      Email: john.doe@email.com | Phone: +1234567890 | LinkedIn: linkedin.com/in/johndoe
      
      SUMMARY
      Experienced software engineer with 3 years of expertise in React, JavaScript, and Node.js. 
      Passionate about building scalable web applications and solving complex problems.
      
      SKILLS
      Technical Skills: React, JavaScript, TypeScript, Node.js, Python, SQL, MongoDB, Git
      Soft Skills: Communication, Teamwork, Leadership, Problem Solving
      
      EXPERIENCE
      Senior Software Engineer | Tech Solutions | 2021-Present
      - Developed and maintained React applications serving 100K+ users
      - Implemented REST APIs using Node.js and Express
      - Led a team of 3 developers for project delivery
      
      Software Engineer | WebCrafters | 2019-2021
      - Built responsive web applications using React and TypeScript
      - Collaborated with designers to implement UI/UX designs
      - Optimized application performance by 40%
      
      PROJECTS
      E-commerce Platform | React, Node.js, MongoDB
      - Developed full-stack e-commerce solution with payment integration
      - Implemented user authentication and authorization
      - Deployed application on AWS with CI/CD pipeline
      
      Task Management App | React, TypeScript
      - Created task management application with drag-and-drop functionality
      - Implemented real-time updates using WebSocket
      - Achieved 95% code coverage with Jest testing
      
      EDUCATION
      Bachelor of Engineering in Computer Science
      University of Technology | 2015-2019
      GPA: 3.8/4.0
      
      CERTIFICATIONS
      - AWS Certified Solutions Architect (2022)
      - Google Cloud Professional Developer (2021)
      
      ACHIEVEMENTS
      - Best Performer Award 2022
      - Successfully delivered 10+ projects on time
      - Mentored 5 junior developers
    `;
    setResumeText(mockResumeText);
  };

  const analyzeResume = async () => {
    if (!resumeText) return;

    setIsAnalyzing(true);
    
    // Simulate analysis delay
    await new Promise(resolve => setTimeout(resolve, 3000));

    const text = resumeText.toLowerCase();
    
    // Get job-specific keywords if job description is provided
    let jobSpecificKeywords: string[] = [];
    const jobSkills: Record<string, string[]> = {
      "Software Engineer": ["React", "JavaScript", "TypeScript", "Node.js", "Python", "AWS", "Docker", "API"],
      "Frontend Developer": ["React", "JavaScript", "TypeScript", "CSS", "HTML", "Vue.js", "Angular"],
      "Data Scientist": ["Python", "Machine Learning", "TensorFlow", "Pandas", "NumPy", "Statistics"],
      "Product Manager": ["Product Management", "Agile", "Analytics", "Strategy", "Communication"],
      "DevOps Engineer": ["Docker", "Kubernetes", "AWS", "CI/CD", "Linux", "Monitoring"]
    };
    
    if (selectedJob && jobDescription) {
      jobSpecificKeywords = jobSkills[selectedJob] || [];
    }

    // Keyword Matching (40 marks)
    const allKeywords = [
      ...atsKeywords.technical_skills.programming_languages,
      ...atsKeywords.technical_skills.web_technologies,
      ...atsKeywords.technical_skills.mobile_development,
      ...atsKeywords.technical_skills.databases,
      ...atsKeywords.technical_skills.cloud_technologies,
      ...atsKeywords.technical_skills.data_science,
      ...atsKeywords.technical_skills.tools_technologies,
      ...atsKeywords.soft_skills,
      ...atsKeywords.action_verbs,
      ...jobSpecificKeywords // Include job-specific keywords
    ];

    const foundKeywords = allKeywords.filter(keyword => 
      text.includes(keyword.toLowerCase())
    ).slice(0, 20);

    const missingKeywords = allKeywords
      .filter(keyword => !text.includes(keyword.toLowerCase()))
      .slice(0, 10);

    // Calculate enhanced keyword score with job matching
    const baseKeywordScore = Math.min(40, Math.round((foundKeywords.length / 20) * 40));
    const jobKeywordBonus = jobSpecificKeywords.filter(keyword => 
      foundKeywords.includes(keyword)
    ).length * 2; // Bonus points for job-specific keywords
    
    const keywordScore = Math.min(40, baseKeywordScore + jobKeywordBonus);

    // Section Detection (30 marks)
    const foundSections = atsKeywords.resume_sections.filter(section =>
      text.includes(section.toLowerCase())
    );

    const missingSections = atsKeywords.resume_sections.filter(section =>
      !text.includes(section.toLowerCase())
    );

    const sectionScore = Math.min(30, Math.round((foundSections.length / atsKeywords.resume_sections.length) * 30));

    // Structure & Length (30 marks)
    const wordCount = text.split(/\s+/).length;
    const hasGoodStructure = foundSections.length >= 5;
    const hasGoodLength = wordCount >= 200 && wordCount <= 800;
    const hasActionVerbs = atsKeywords.action_verbs.some(verb => text.includes(verb.toLowerCase()));

    let structureScore = 10;
    if (hasGoodStructure) structureScore += 10;
    if (hasGoodLength) structureScore += 5;
    if (hasActionVerbs) structureScore += 5;

    const totalScore = keywordScore + sectionScore + structureScore;

    // Generate targeted suggestions based on job description
    const suggestions = [];
    const improvements = [];

    if (foundKeywords.length < 15) {
      suggestions.push("Add more relevant technical skills and keywords");
      improvements.push("Include skills like Java, Python, AWS, Docker");
    }

    if (missingSections.includes("Projects")) {
      suggestions.push("Add a Projects section to showcase your work");
      improvements.push("Include 2-3 significant projects with details");
    }

    if (missingSections.includes("Certifications")) {
      suggestions.push("Add Certifications section for professional credibility");
      improvements.push("List relevant certifications and achievements");
    }

    if (wordCount < 200) {
      suggestions.push("Expand your resume with more details");
      improvements.push("Add more descriptions of your experience and achievements");
    }

    if (!hasActionVerbs) {
      suggestions.push("Use more action verbs to describe your experience");
      improvements.push("Start bullet points with verbs like 'Developed', 'Implemented', 'Led'");
    }

    // Job-specific suggestions
    if (selectedJob && jobDescription) {
      const jobKeywords = jobSkills[selectedJob] || [];
      const missingJobKeywords = jobKeywords.filter(keyword => !foundKeywords.includes(keyword));
      
      if (missingJobKeywords.length > 0) {
        suggestions.push(`Add these key skills for ${selectedJob}: ${missingJobKeywords.join(', ')}`);
        improvements.push(`Include keywords: ${missingJobKeywords.join(', ')} to match job requirements`);
      }

      const jobDescriptionWords = jobDescription.toLowerCase().split(/\s+/);
      const resumeWords = text.toLowerCase().split(/\s+/);
      const commonWords = jobDescriptionWords.filter(word => resumeWords.includes(word));
      
      if (commonWords.length < 5) {
        suggestions.push(`Use more keywords from the ${selectedJob} job description`);
        improvements.push(`Include terms like: ${jobDescriptionWords.slice(0, 5).join(', ')}`);
      }
    }

    if (missingSections.includes("Skills")) {
      suggestions.push("Create a dedicated Skills section");
      improvements.push("List technical and soft skills separately");
    }

    const newAnalysis: ResumeAnalysis = {
      score: totalScore,
      keywordScore,
      sectionScore,
      structureScore,
      foundKeywords,
      missingKeywords,
      foundSections,
      missingSections,
      suggestions,
      improvements
    };

    setAnalysis(newAnalysis);

    // Update history
    const previousScore = history[history.length - 1]?.score || 0;
    setHistory(prev => [...prev, {
      date: new Date().toLocaleDateString(),
      score: totalScore,
      improvements: totalScore - previousScore
    }]);

    setIsAnalyzing(false);
  };

  const calculateJobMatch = () => {
    if (!analysis || !selectedJob) return;

    // Simulate job-specific skill matching
    const jobSkills: Record<string, string[]> = {
      "Software Engineer": ["Java", "Python", "React", "JavaScript", "SQL", "Git", "AWS"],
      "Frontend Developer": ["React", "JavaScript", "TypeScript", "CSS", "HTML", "Vue.js", "Angular"],
      "Data Scientist": ["Python", "Machine Learning", "TensorFlow", "Pandas", "NumPy", "Statistics"],
      "Product Manager": ["Product Management", "Agile", "Analytics", "Strategy", "Communication"],
      "DevOps Engineer": ["Docker", "Kubernetes", "AWS", "CI/CD", "Linux", "Monitoring"]
    };

    const requiredSkills = jobSkills[selectedJob] || [];
    const matchedSkills = requiredSkills.filter(skill => 
      analysis.foundKeywords.includes(skill)
    );

    const matchPercentage = Math.round((matchedSkills.length / requiredSkills.length) * 100);
    setJobMatch(matchPercentage);
  };

  React.useEffect(() => {
    calculateJobMatch();
  }, [selectedJob, analysis]);

  const downloadReport = () => {
    if (!analysis) return;

    const report = `
RESUME ANALYSIS REPORT
======================

Date: ${new Date().toLocaleDateString()}
Overall Score: ${analysis.score}/100

SCORE BREAKDOWN
----------------
Keyword Matching: ${analysis.keywordScore}/40
Section Detection: ${analysis.sectionScore}/30
Structure & Length: ${analysis.structureScore}/30

KEYWORDS ANALYSIS
-----------------
Found Keywords (${analysis.foundKeywords.length}):
${analysis.foundKeywords.join(', ')}

Missing Keywords:
${analysis.missingKeywords.join(', ')}

SECTIONS ANALYSIS
-----------------
Found Sections (${analysis.foundSections.length}):
${analysis.foundSections.join(', ')}

Missing Sections:
${analysis.missingSections.join(', ')}

SUGGESTIONS
-----------
${analysis.suggestions.map((s, i) => `${i + 1}. ${s}`).join('\n')}

IMPROVEMENTS
------------
${analysis.improvements.map((i, idx) => `${idx + 1}. ${i}`).join('\n')}

JOB MATCH
---------
${selectedJob ? `${selectedJob}: ${jobMatch}% match` : 'No job selected'}

HISTORY
-------
${history.map(h => `${h.date}: ${h.score} (${h.improvements > 0 ? '+' : ''}${h.improvements})`).join('\n')}
    `.trim();

    // Create and download file
    const blob = new Blob([report], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `resume-analysis-${Date.now()}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return "text-green-500";
    if (score >= 60) return "text-yellow-500";
    return "text-red-500";
  };

  const getScoreEmoji = (score: number) => {
    if (score >= 80) return "Excellent";
    if (score >= 60) return "Good";
    if (score >= 40) return "Fair";
    return "Poor";
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-blue-50 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900">
      <PageHeader
        title="Resume Analyzer"
        subtitle="ATS Simulation with Professional Feedback"
        right={
          analysis && (
            <Button variant="primary" onClick={downloadReport} className="flex items-center gap-2">
              <Download className="h-4 w-4" />
              Download Report
            </Button>
          )
        }
      />

      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Upload Section */}
          <div className="lg:col-span-1">
            <GlassCard className="p-6">
              <h3 className="text-lg font-semibold text-[color:var(--oscar-fg)] mb-4">Upload Resume</h3>
              
              <div className="border-2 border-dashed border-[color:var(--oscar-border)] rounded-xl p-8 text-center hover:border-blue-500 transition-colors">
                <Upload className="h-12 w-12 text-[color:var(--oscar-muted)] mx-auto mb-4" />
                <p className="text-[color:var(--oscar-fg)] mb-2">Drop your resume here</p>
                <p className="text-sm text-[color:var(--oscar-muted)] mb-4">PDF, DOC, DOCX (Max 5MB)</p>
                <input
                  type="file"
                  accept=".pdf,.doc,.docx"
                  onChange={handleFileUpload}
                  className="hidden"
                  id="resume-upload"
                />
                <label htmlFor="resume-upload">
                  <Button variant="primary" className="cursor-pointer">
                    Choose File
                  </Button>
                </label>
              </div>

              {file && (
                <div className="mt-4 p-3 bg-blue-50 dark:bg-blue-900/30 rounded-lg">
                  <div className="flex items-center gap-2 text-blue-800 dark:text-blue-300">
                    <FileText className="h-4 w-4" />
                    <span className="text-sm font-medium">{file.name}</span>
                  </div>
                </div>
              )}

              <div className="mt-6">
                {/* Job Description Input */}
                <div className="mb-4">
                  <label className="block text-sm font-medium text-[color:var(--oscar-fg)] mb-2">
                    Job Description (Optional)
                  </label>
                  <textarea
                    value={jobDescription}
                    onChange={(e) => setJobDescription(e.target.value)}
                    placeholder="Paste the job description you're applying for to get targeted ATS analysis..."
                    className="w-full h-24 px-4 py-3 border border-[color:var(--oscar-border)] rounded-lg bg-white/50 dark:bg-slate-800/50 text-[color:var(--oscar-fg)] placeholder-[color:var(--oscar-muted)] focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                  />
                </div>

                <Button
                  variant="primary"
                  onClick={analyzeResume}
                  disabled={!resumeText || isAnalyzing}
                  className="w-full"
                >
                  {isAnalyzing ? "Analyzing..." : "Analyze Resume"}
                </Button>
              </div>

              {/* Job Comparison */}
              {analysis && (
                <div className="mt-6">
                  <h4 className="text-md font-semibold text-[color:var(--oscar-fg)] mb-3">Job Match Analysis</h4>
                  <select
                    value={selectedJob}
                    onChange={(e) => setSelectedJob(e.target.value)}
                    className="w-full px-4 py-2 border border-[color:var(--oscar-border)] rounded-lg bg-white/50 dark:bg-slate-800/50 text-[color:var(--oscar-fg)] focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="">Select a job to compare</option>
                    {jobOptions.map(job => (
                      <option key={job} value={job}>{job}</option>
                    ))}
                  </select>
                  
                  {selectedJob && jobMatch !== null && (
                    <div className="mt-4 p-4 bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/30 dark:to-purple-900/30 rounded-lg">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-medium text-[color:var(--oscar-fg)]">Match Score</span>
                        <span className={`text-lg font-bold ${getScoreColor(jobMatch)}`}>
                          {jobMatch}%
                        </span>
                      </div>
                      <ProgressBar value={jobMatch / 100} />
                      <p className="text-xs text-[color:var(--oscar-muted)] mt-2">
                        Your resume matches {jobMatch}% of the required skills for {selectedJob}
                      </p>
                    </div>
                  )}
                </div>
              )}
            </GlassCard>

            {/* History */}
            {history.length > 0 && (
              <GlassCard className="p-6 mt-6">
                <h4 className="text-md font-semibold text-[color:var(--oscar-fg)] mb-4">Improvement History</h4>
                <div className="space-y-2">
                  {history.map((item, index) => (
                    <div key={index} className="flex items-center justify-between text-sm">
                      <span className="text-[color:var(--oscar-muted)]">{item.date}</span>
                      <div className="flex items-center gap-2">
                        <span className={`font-semibold ${getScoreColor(item.score)}`}>
                          {item.score}
                        </span>
                        {item.improvements > 0 && (
                          <span className="text-green-500 text-xs">
                            +{item.improvements}
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </GlassCard>
            )}
          </div>

          {/* Analysis Results */}
          <div className="lg:col-span-2">
            {isAnalyzing ? (
              <GlassCard className="p-12 text-center">
                <div className="animate-pulse">
                  <div className="w-16 h-16 bg-blue-500/20 rounded-full mx-auto mb-4 flex items-center justify-center">
                    <FileText className="h-8 w-8 text-blue-500 animate-spin" />
                  </div>
                  <p className="text-lg font-semibold text-[color:var(--oscar-fg)] mb-2">Analyzing Resume...</p>
                  <p className="text-[color:var(--oscar-muted)]">Checking keywords, sections, and structure</p>
                </div>
              </GlassCard>
            ) : analysis ? (
              <div className="space-y-6">
                {/* Overall Score */}
                <GlassCard className="p-6">
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="text-xl font-semibold text-[color:var(--oscar-fg)]">ATS Score</h3>
                    <div className="text-right">
                      <div className={`text-3xl font-bold ${getScoreColor(analysis.score)}`}>
                        {analysis.score}/100
                      </div>
                      <div className={`text-sm ${getScoreColor(analysis.score)}`}>
                        {getScoreEmoji(analysis.score)}
                      </div>
                    </div>
                  </div>
                  <ProgressBar value={analysis.score / 100} />
                </GlassCard>

                {/* Score Breakdown */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <GlassCard className="p-4">
                    <div className="flex items-center gap-3 mb-2">
                      <Target className="h-5 w-5 text-blue-500" />
                      <h4 className="font-semibold text-[color:var(--oscar-fg)]">Keywords</h4>
                    </div>
                    <div className={`text-2xl font-bold ${getScoreColor(analysis.keywordScore)}`}>
                      {analysis.keywordScore}/40
                    </div>
                    <p className="text-sm text-[color:var(--oscar-muted)]">
                      {analysis.foundKeywords.length} keywords found
                    </p>
                  </GlassCard>

                  <GlassCard className="p-4">
                    <div className="flex items-center gap-3 mb-2">
                      <BookOpen className="h-5 w-5 text-green-500" />
                      <h4 className="font-semibold text-[color:var(--oscar-fg)]">Sections</h4>
                    </div>
                    <div className={`text-2xl font-bold ${getScoreColor(analysis.sectionScore)}`}>
                      {analysis.sectionScore}/30
                    </div>
                    <p className="text-sm text-[color:var(--oscar-muted)]">
                      {analysis.foundSections.length} sections detected
                    </p>
                  </GlassCard>

                  <GlassCard className="p-4">
                    <div className="flex items-center gap-3 mb-2">
                      <Award className="h-5 w-5 text-purple-500" />
                      <h4 className="font-semibold text-[color:var(--oscar-fg)]">Structure</h4>
                    </div>
                    <div className={`text-2xl font-bold ${getScoreColor(analysis.structureScore)}`}>
                      {analysis.structureScore}/30
                    </div>
                    <p className="text-sm text-[color:var(--oscar-muted)]">
                      Resume structure quality
                    </p>
                  </GlassCard>
                </div>

                {/* Keywords Analysis */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <GlassCard className="p-6">
                    <h4 className="text-lg font-semibold text-[color:var(--oscar-fg)] mb-4 flex items-center gap-2">
                      <CheckCircle className="h-5 w-5 text-green-500" />
                      Found Keywords
                    </h4>
                    <div className="flex flex-wrap gap-2">
                      {analysis.foundKeywords.map(keyword => (
                        <span
                          key={keyword}
                          className="px-3 py-1 text-sm rounded-full bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300"
                        >
                          {keyword}
                        </span>
                      ))}
                    </div>
                  </GlassCard>

                  <GlassCard className="p-6">
                    <h4 className="text-lg font-semibold text-[color:var(--oscar-fg)] mb-4 flex items-center gap-2">
                      <XCircle className="h-5 w-5 text-red-500" />
                      Missing Keywords
                    </h4>
                    <div className="flex flex-wrap gap-2">
                      {analysis.missingKeywords.map(keyword => (
                        <span
                          key={keyword}
                          className="px-3 py-1 text-sm rounded-full bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300"
                        >
                          {keyword}
                        </span>
                      ))}
                    </div>
                  </GlassCard>
                </div>

                {/* Sections Analysis */}
                <GlassCard className="p-6">
                  <h4 className="text-lg font-semibold text-[color:var(--oscar-fg)] mb-4">Resume Sections</h4>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                    <div>
                      <h5 className="text-sm font-medium text-green-600 dark:text-green-400 mb-2">
                        Found ({analysis.foundSections.length})
                      </h5>
                      <div className="space-y-1">
                        {analysis.foundSections.map(section => (
                          <div key={section} className="flex items-center gap-2 text-sm text-[color:var(--oscar-fg)]">
                            <CheckCircle className="h-3 w-3 text-green-500" />
                            {section}
                          </div>
                        ))}
                      </div>
                    </div>
                    <div>
                      <h5 className="text-sm font-medium text-red-600 dark:text-red-400 mb-2">
                        Missing ({analysis.missingSections.length})
                      </h5>
                      <div className="space-y-1">
                        {analysis.missingSections.slice(0, 5).map(section => (
                          <div key={section} className="flex items-center gap-2 text-sm text-[color:var(--oscar-fg)]">
                            <XCircle className="h-3 w-3 text-red-500" />
                            {section}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </GlassCard>

                {/* Suggestions */}
                <GlassCard className="p-6">
                  <h4 className="text-lg font-semibold text-[color:var(--oscar-fg)] mb-4 flex items-center gap-2">
                    <AlertCircle className="h-5 w-5 text-yellow-500" />
                    Suggestions for Improvement
                  </h4>
                  <div className="space-y-3">
                    {analysis.suggestions.map((suggestion, index) => (
                      <div key={index} className="flex items-start gap-3">
                        <div className="w-6 h-6 rounded-full bg-yellow-100 dark:bg-yellow-900/30 flex items-center justify-center flex-shrink-0 mt-0.5">
                          <span className="text-xs font-bold text-yellow-600 dark:text-yellow-400">
                            {index + 1}
                          </span>
                        </div>
                        <p className="text-[color:var(--oscar-fg)]">{suggestion}</p>
                      </div>
                    ))}
                  </div>
                </GlassCard>

                {/* Quick Tips */}
                <GlassCard className="p-6 bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/30 dark:to-purple-900/30">
                  <h4 className="text-lg font-semibold text-[color:var(--oscar-fg)] mb-4 flex items-center gap-2">
                    <TrendingUp className="h-5 w-5 text-blue-500" />
                    Quick Resume Tips
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="flex items-start gap-3">
                      <Briefcase className="h-5 w-5 text-blue-500 mt-0.5" />
                      <div>
                        <h5 className="font-medium text-[color:var(--oscar-fg)]">Use Action Verbs</h5>
                        <p className="text-sm text-[color:var(--oscar-muted)]">
                          Start bullet points with strong verbs like "Developed", "Led", "Implemented"
                        </p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <Target className="h-5 w-5 text-green-500 mt-0.5" />
                      <div>
                        <h5 className="font-medium text-[color:var(--oscar-fg)]">Quantify Achievements</h5>
                        <p className="text-sm text-[color:var(--oscar-muted)]">
                          Include numbers, percentages, and metrics to show impact
                        </p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <BookOpen className="h-5 w-5 text-purple-500 mt-0.5" />
                      <div>
                        <h5 className="font-medium text-[color:var(--oscar-fg)]">Tailor for Each Job</h5>
                        <p className="text-sm text-[color:var(--oscar-muted)]">
                          Customize your resume for each position you apply to
                        </p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <Award className="h-5 w-5 text-yellow-500 mt-0.5" />
                      <div>
                        <h5 className="font-medium text-[color:var(--oscar-fg)]">Keep it Concise</h5>
                        <p className="text-sm text-[color:var(--oscar-muted)]">
                          Aim for 1-2 pages maximum, focusing on relevant experience
                        </p>
                      </div>
                    </div>
                  </div>
                </GlassCard>
              </div>
            ) : (
              <GlassCard className="p-12 text-center">
                <FileText className="h-16 w-16 text-[color:var(--oscar-muted)] mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-[color:var(--oscar-fg)] mb-2">No Analysis Yet</h3>
                <p className="text-[color:var(--oscar-muted)] mb-6">
                  Upload your resume to get started with ATS analysis
                </p>
              </GlassCard>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
