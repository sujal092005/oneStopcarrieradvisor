"use client";

import * as React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, MapPin, Briefcase, Clock, Bookmark, ExternalLink, Filter, X, ChevronDown } from "lucide-react";
import jobsData from "@/data/jobs.json";
import { GlassCard } from "@/components/ui/GlassCard";
import { PageHeader } from "@/components/ui/PageHeader";
import { Button } from "@/components/ui/Button";
import { cn } from "@/utils/cn";

type Job = typeof jobsData[0];
type JobType = "All" | "Internship" | "Full-time";
type SortBy = "Latest" | "Salary" | "Relevance";

interface Filters {
  search: string;
  location: string;
  type: JobType;
  skills: string[];
}

export default function JobsPage() {
  const [jobs, setJobs] = React.useState<Job[]>(jobsData);
  const [filteredJobs, setFilteredJobs] = React.useState<Job[]>(jobsData);
  const [bookmarkedJobs, setBookmarkedJobs] = React.useState<number[]>([]);
  const [appliedJobs, setAppliedJobs] = React.useState<number[]>([]);
  const [selectedJob, setSelectedJob] = React.useState<Job | null>(null);
  const [showFilters, setShowFilters] = React.useState(false);
  const [sortBy, setSortBy] = React.useState<SortBy>("Latest");
  const [userSkills] = React.useState<string[]>(["React", "JavaScript", "TypeScript", "Node.js"]);

  const [filters, setFilters] = React.useState<Filters>({
    search: "",
    location: "",
    type: "All",
    skills: []
  });

  // Get unique locations and skills for filters
  const locations = React.useMemo(() => {
    const locs = new Set(jobs.map(job => job.location));
    return Array.from(locs).sort();
  }, [jobs]);

  const allSkills = React.useMemo(() => {
    const skills = new Set<string>();
    jobs.forEach(job => job.skills.forEach(skill => skills.add(skill)));
    return Array.from(skills).sort();
  }, [jobs]);

  // Filter and sort jobs
  React.useEffect(() => {
    let filtered = jobs.filter(job => {
      // Search filter
      if (filters.search) {
        const searchLower = filters.search.toLowerCase();
        return job.title.toLowerCase().includes(searchLower) ||
               job.company.toLowerCase().includes(searchLower) ||
               job.description.toLowerCase().includes(searchLower);
      }

      // Location filter
      if (filters.location && job.location !== filters.location) {
        return false;
      }

      // Type filter
      if (filters.type !== "All" && job.type !== filters.type) {
        return false;
      }

      // Skills filter
      if (filters.skills.length > 0) {
        const hasSkill = filters.skills.some(skill => job.skills.includes(skill));
        if (!hasSkill) return false;
      }

      return true;
    });

    // Sort jobs
    filtered = [...filtered].sort((a, b) => {
      if (sortBy === "Latest") {
        return new Date(b.posted).getTime() - new Date(a.posted).getTime();
      } else if (sortBy === "Salary") {
        const salaryA = parseInt(a.salary.replace(/[^0-9]/g, ''));
        const salaryB = parseInt(b.salary.replace(/[^0-9]/g, ''));
        return salaryB - salaryA;
      } else {
        // Relevance - prioritize jobs with user skills
        const matchA = a.skills.filter(skill => userSkills.includes(skill)).length;
        const matchB = b.skills.filter(skill => userSkills.includes(skill)).length;
        return matchB - matchA;
      }
    });

    setFilteredJobs(filtered);
  }, [jobs, filters, sortBy, userSkills]);

  const toggleBookmark = (jobId: number) => {
    setBookmarkedJobs(prev => 
      prev.includes(jobId) 
        ? prev.filter(id => id !== jobId)
        : [...prev, jobId]
    );
  };

  const toggleApplied = (jobId: number) => {
    setAppliedJobs(prev => 
      prev.includes(jobId) 
        ? prev.filter(id => id !== jobId)
        : [...prev, jobId]
    );
  };

  const clearFilters = () => {
    setFilters({
      search: "",
      location: "",
      type: "All",
      skills: []
    });
  };

  const getSkillMatchPercentage = (jobSkills: string[]) => {
    const matchCount = jobSkills.filter(skill => userSkills.includes(skill)).length;
    return Math.round((matchCount / Math.max(jobSkills.length, userSkills.length)) * 100);
  };

  const getSkillMatchColor = (percentage: number) => {
    if (percentage >= 70) return "text-green-500";
    if (percentage >= 40) return "text-yellow-500";
    return "text-red-500";
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900">
      <PageHeader
        title="Job Search & Apply"
        subtitle="Find your dream job from our curated listings"
        right={
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              onClick={() => setShowFilters(!showFilters)}
              className="flex items-center gap-2"
            >
              <Filter className="h-4 w-4" />
              Filters
              {Object.values(filters).filter(v => v !== "" && v !== "All" && (!Array.isArray(v) || v.length > 0)).length > 0 && (
                <span className="bg-blue-500 text-white text-xs rounded-full px-2 py-0.5">
                  {Object.values(filters).filter(v => v !== "" && v !== "All" && (!Array.isArray(v) || v.length > 0)).length}
                </span>
              )}
            </Button>
          </div>
        }
      />

      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Filters Sidebar */}
          <AnimatePresence>
            {showFilters && (
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="lg:col-span-1"
              >
                <GlassCard className="p-6">
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="text-lg font-semibold text-[color:var(--oscar-fg)]">Filters</h3>
                    <Button variant="ghost" size="sm" onClick={clearFilters}>
                      Clear
                    </Button>
                  </div>

                  {/* Search */}
                  <div className="mb-6">
                    <label className="block text-sm font-medium text-[color:var(--oscar-fg)] mb-2">
                      Search
                    </label>
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-[color:var(--oscar-muted)]" />
                      <input
                        type="text"
                        placeholder="Search jobs..."
                        value={filters.search}
                        onChange={(e) => setFilters(prev => ({ ...prev, search: e.target.value }))}
                        className="w-full pl-10 pr-4 py-2 border border-[color:var(--oscar-border)] rounded-lg bg-white/50 dark:bg-slate-800/50 text-[color:var(--oscar-fg)] placeholder-[color:var(--oscar-muted)] focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    </div>
                  </div>

                  {/* Location */}
                  <div className="mb-6">
                    <label className="block text-sm font-medium text-[color:var(--oscar-fg)] mb-2">
                      Location
                    </label>
                    <select
                      value={filters.location}
                      onChange={(e) => setFilters(prev => ({ ...prev, location: e.target.value }))}
                      className="w-full px-4 py-2 border border-[color:var(--oscar-border)] rounded-lg bg-white/50 dark:bg-slate-800/50 text-[color:var(--oscar-fg)] focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      <option value="">All Locations</option>
                      {locations.map(location => (
                        <option key={location} value={location}>{location}</option>
                      ))}
                    </select>
                  </div>

                  {/* Job Type */}
                  <div className="mb-6">
                    <label className="block text-sm font-medium text-[color:var(--oscar-fg)] mb-2">
                      Job Type
                    </label>
                    <div className="space-y-2">
                      {(["All", "Internship", "Full-time"] as JobType[]).map(type => (
                        <label key={type} className="flex items-center">
                          <input
                            type="radio"
                            value={type}
                            checked={filters.type === type}
                            onChange={(e) => setFilters(prev => ({ ...prev, type: e.target.value as JobType }))}
                            className="mr-2"
                          />
                          <span className="text-sm text-[color:var(--oscar-fg)]">{type}</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  {/* Skills */}
                  <div className="mb-6">
                    <label className="block text-sm font-medium text-[color:var(--oscar-fg)] mb-2">
                      Skills
                    </label>
                    <div className="max-h-48 overflow-y-auto space-y-2">
                      {allSkills.slice(0, 10).map(skill => (
                        <label key={skill} className="flex items-center">
                          <input
                            type="checkbox"
                            checked={filters.skills.includes(skill)}
                            onChange={(e) => {
                              if (e.target.checked) {
                                setFilters(prev => ({ ...prev, skills: [...prev.skills, skill] }));
                              } else {
                                setFilters(prev => ({ ...prev, skills: prev.skills.filter(s => s !== skill) }));
                              }
                            }}
                            className="mr-2"
                          />
                          <span className="text-sm text-[color:var(--oscar-fg)]">{skill}</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  {/* Sort By */}
                  <div>
                    <label className="block text-sm font-medium text-[color:var(--oscar-fg)] mb-2">
                      Sort By
                    </label>
                    <select
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value as SortBy)}
                      className="w-full px-4 py-2 border border-[color:var(--oscar-border)] rounded-lg bg-white/50 dark:bg-slate-800/50 text-[color:var(--oscar-fg)] focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      <option value="Latest">Latest</option>
                      <option value="Salary">Salary</option>
                      <option value="Relevance">Relevance</option>
                    </select>
                  </div>
                </GlassCard>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Job Listings */}
          <div className={showFilters ? "lg:col-span-3" : "lg:col-span-4"}>
            {/* Stats Bar */}
            <div className="mb-6 flex items-center justify-between">
              <div className="text-[color:var(--oscar-fg)]">
                <span className="font-semibold">{filteredJobs.length}</span> jobs found
                {filters.search && <span className="text-[color:var(--oscar-muted)]"> for "{filters.search}"</span>}
              </div>
              <div className="flex items-center gap-4">
                <div className="text-sm text-[color:var(--oscar-muted)]">
                  <span className="text-green-500">{bookmarkedJobs.length}</span> bookmarked
                </div>
                <div className="text-sm text-[color:var(--oscar-muted)]">
                  <span className="text-blue-500">{appliedJobs.length}</span> applied
                </div>
              </div>
            </div>

            {/* Job Cards */}
            <div className="space-y-4">
              <AnimatePresence>
                {filteredJobs.map((job) => {
                  const isBookmarked = bookmarkedJobs.includes(job.id);
                  const isApplied = appliedJobs.includes(job.id);
                  const skillMatch = getSkillMatchPercentage(job.skills);
                  const skillMatchColor = getSkillMatchColor(skillMatch);

                  return (
                    <motion.div
                      key={job.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -20 }}
                      transition={{ duration: 0.3 }}
                    >
                      <GlassCard className="p-6 hover:shadow-xl transition-all duration-300 group">
                        <div className="flex items-start justify-between mb-4">
                          <div className="flex-1">
                            <div className="flex items-center gap-3 mb-2">
                              <h3 className="text-xl font-semibold text-[color:var(--oscar-fg)] group-hover:text-blue-500 transition-colors">
                                {job.title}
                              </h3>
                              <span className={`px-2 py-1 text-xs rounded-full ${
                                job.type === "Internship" 
                                  ? "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300"
                                  : "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300"
                              }`}>
                                {job.type}
                              </span>
                            </div>
                            
                            <div className="flex items-center gap-4 text-sm text-[color:var(--oscar-muted)] mb-3">
                              <div className="flex items-center gap-1">
                                <Briefcase className="h-4 w-4" />
                                {job.company}
                              </div>
                              <div className="flex items-center gap-1">
                                <MapPin className="h-4 w-4" />
                                {job.location}
                              </div>
                              <div className="flex items-center gap-1">
                                <Clock className="h-4 w-4" />
                                {job.experience}
                              </div>
                            </div>

                            <div className="flex items-center gap-4 mb-3">
                              <span className="text-lg font-semibold text-green-600 dark:text-green-400">
                                {job.salary}
                              </span>
                              <div className="flex items-center gap-2">
                                <span className="text-sm text-[color:var(--oscar-muted)]">Skill Match:</span>
                                <span className={`text-sm font-semibold ${skillMatchColor}`}>
                                  {skillMatch}%
                                </span>
                              </div>
                            </div>

                            <p className="text-[color:var(--oscar-fg)]/80 line-clamp-2 mb-3">
                              {job.description}
                            </p>

                            <div className="flex flex-wrap gap-2">
                              {job.skills.slice(0, 4).map(skill => (
                                <span
                                  key={skill}
                                  className={`px-2 py-1 text-xs rounded-md ${
                                    userSkills.includes(skill)
                                      ? "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300"
                                      : "bg-gray-100 text-gray-600 dark:bg-gray-800/30 dark:text-gray-400"
                                  }`}
                                >
                                  {skill}
                                </span>
                              ))}
                              {job.skills.length > 4 && (
                                <span className="px-2 py-1 text-xs rounded-md bg-gray-100 text-gray-600 dark:bg-gray-800/30 dark:text-gray-400">
                                  +{job.skills.length - 4} more
                                </span>
                              )}
                            </div>
                          </div>

                          <div className="flex flex-col gap-2 ml-4">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => toggleBookmark(job.id)}
                              className={isBookmarked ? "text-yellow-500" : "text-[color:var(--oscar-muted)]"}
                            >
                              <Bookmark className={`h-4 w-4 ${isBookmarked ? "fill-current" : ""}`} />
                            </Button>
                            
                            <Button
                              variant="primary"
                              size="sm"
                              onClick={() => setSelectedJob(job)}
                              className="flex items-center gap-2"
                            >
                              <ExternalLink className="h-4 w-4" />
                              View
                            </Button>
                          </div>
                        </div>

                        {isApplied && (
                          <div className="mt-4 p-3 bg-green-100 dark:bg-green-900/30 rounded-lg">
                            <div className="flex items-center gap-2 text-green-800 dark:text-green-300">
                              <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                              <span className="text-sm font-medium">Applied</span>
                            </div>
                          </div>
                        )}
                      </GlassCard>
                    </motion.div>
                  );
                })}
              </AnimatePresence>

              {filteredJobs.length === 0 && (
                <div className="text-center py-12">
                  <div className="text-[color:var(--oscar-muted)] mb-4">
                    <Search className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p>No jobs found matching your criteria</p>
                    <p className="text-sm">Try adjusting your filters or search terms</p>
                  </div>
                  <Button variant="primary" onClick={clearFilters}>
                    Clear Filters
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Job Details Modal */}
      <AnimatePresence>
        {selectedJob && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => setSelectedJob(null)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white dark:bg-slate-800 rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="p-6">
                <div className="flex items-start justify-between mb-6">
                  <div>
                    <h2 className="text-2xl font-bold text-[color:var(--oscar-fg)] mb-2">
                      {selectedJob.title}
                    </h2>
                    <div className="flex items-center gap-4 text-[color:var(--oscar-muted)]">
                      <span>{selectedJob.company}</span>
                      <span>·</span>
                      <span>{selectedJob.location}</span>
                      <span>·</span>
                      <span className={`px-2 py-1 text-xs rounded-full ${
                        selectedJob.type === "Internship" 
                          ? "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300"
                          : "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300"
                      }`}>
                        {selectedJob.type}
                      </span>
                    </div>
                  </div>
                  <Button variant="ghost" onClick={() => setSelectedJob(null)}>
                    <X className="h-5 w-5" />
                  </Button>
                </div>

                <div className="space-y-6">
                  <div>
                    <h3 className="text-lg font-semibold text-[color:var(--oscar-fg)] mb-2">Job Description</h3>
                    <p className="text-[color:var(--oscar-fg)]/80 leading-relaxed">
                      {selectedJob.description}
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <h3 className="text-lg font-semibold text-[color:var(--oscar-fg)] mb-2">Salary</h3>
                      <p className="text-xl font-semibold text-green-600 dark:text-green-400">
                        {selectedJob.salary}
                      </p>
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-[color:var(--oscar-fg)] mb-2">Experience</h3>
                      <p className="text-[color:var(--oscar-fg)]">{selectedJob.experience}</p>
                    </div>
                  </div>

                  <div>
                    <h3 className="text-lg font-semibold text-[color:var(--oscar-fg)] mb-2">Required Skills</h3>
                    <div className="flex flex-wrap gap-2">
                      {selectedJob.skills.map(skill => (
                        <span
                          key={skill}
                          className={`px-3 py-1 text-sm rounded-md ${
                            userSkills.includes(skill)
                              ? "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300"
                              : "bg-gray-100 text-gray-600 dark:bg-gray-800/30 dark:text-gray-400"
                          }`}
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="border-t border-[color:var(--oscar-border)] pt-6">
                    <div className="flex items-center gap-4">
                      <Button
                        variant="primary"
                        onClick={() => {
                          toggleApplied(selectedJob.id);
                          window.open(selectedJob.link, '_blank');
                        }}
                        disabled={appliedJobs.includes(selectedJob.id)}
                        className="flex items-center gap-2"
                      >
                        <ExternalLink className="h-4 w-4" />
                        {appliedJobs.includes(selectedJob.id) ? "Applied" : "Apply Now"}
                      </Button>
                      
                      <Button
                        variant="ghost"
                        onClick={() => toggleBookmark(selectedJob.id)}
                        className={bookmarkedJobs.includes(selectedJob.id) ? "text-yellow-500" : "text-[color:var(--oscar-muted)]"}
                      >
                        <Bookmark className={`h-4 w-4 ${bookmarkedJobs.includes(selectedJob.id) ? "fill-current" : ""}`} />
                        {bookmarkedJobs.includes(selectedJob.id) ? "Bookmarked" : "Bookmark"}
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
