import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import axios from 'axios';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../components/ui/dialog';
import { toast } from 'sonner';
import { ArrowLeft, Sparkles, ChevronDown, ChevronUp, FileText, RefreshCw, Eye, EyeOff, MessageCircle, Calendar, Plus } from 'lucide-react';
import { CandidateStorySection } from '../components/candidates/CandidateStorySection';
import { CandidateResumeSection } from '../components/candidates/CandidateResumeSection';
import { CandidateCVViewer } from '../components/candidates/CandidateCVViewer';
import { ReviewPanel } from '../components/candidates/ReviewPanel';
import { ResumeVersionManagement } from '../components/candidates/ResumeVersionManagement';
import { InterviewScheduler, InterviewsList } from '../components/interviews';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

export const CandidateDetail = () => {
  const navigate = useNavigate();
  const { candidateId } = useParams();
  const { token, logout, user } = useAuth();
  const [candidate, setCandidate] = useState(null);
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [regeneratingStory, setRegeneratingStory] = useState(false);
  const [showScheduler, setShowScheduler] = useState(false);
  const [interviewsKey, setInterviewsKey] = useState(0);
  const [expandedSections, setExpandedSections] = useState({
    story: true,
    resume: true,
    cv: false,
    versions: false,
    interviews: true,
    reviews: true
  });

  useEffect(() => {
    fetchCandidateDetails();
  }, [candidateId]);

  const fetchCandidateDetails = async () => {
    try {
      const response = await axios.get(`${API}/candidates/${candidateId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setCandidate(response.data);
      
      // Also fetch job details
      if (response.data.job_id) {
        const jobResponse = await axios.get(`${API}/jobs/${response.data.job_id}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setJob(jobResponse.data);
      }
    } catch (error) {
      console.error('Failed to fetch candidate:', error);
      if (error.response?.status === 401) {
        logout();
        navigate('/login');
      } else if (error.response?.status === 403) {
        toast.error('Access denied');
        navigate('/jobs');
      } else {
        toast.error('Failed to load candidate details');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleInterviewScheduled = (interview) => {
    setShowScheduler(false);
    setInterviewsKey(prev => prev + 1); // Refresh interviews list
    toast.success('Interview scheduled successfully!');
  };

  const handleStatusChange = async (newStatus) => {
    setUpdatingStatus(true);
    try {
      await axios.put(
        `${API}/candidates/${candidateId}`,
        { status: newStatus },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      setCandidate(prev => ({ ...prev, status: newStatus }));
      toast.success('Status updated successfully', {
        description: `Candidate marked as ${newStatus}`,
        duration: 2000
      });
    } catch (error) {
      console.error('Failed to update status:', error);
      toast.error('Failed to update status');
    } finally {
      setUpdatingStatus(false);
    }
  };

  const handleRegenerateStory = async () => {
    setRegeneratingStory(true);
    try {
      const response = await axios.post(
        `${API}/candidates/${candidateId}/regenerate-story`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      setCandidate(response.data);
      toast.success('AI Story regenerated successfully');
    } catch (error) {
      console.error('Failed to regenerate story:', error);
      toast.error('Failed to regenerate story');
    } finally {
      setRegeneratingStory(false);
    }
  };

  const toggleSection = (section) => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }));
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'NEW': return 'bg-blue-500';
      case 'PIPELINE': return 'bg-yellow-500';
      case 'APPROVED': return 'bg-teal-500';
      case 'REJECTED': return 'bg-red-500';
      default: return 'bg-gray-500';
    }
  };

  const canEdit = user?.role === 'admin' || user?.role === 'recruiter';

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-teal-50">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-gray-600">Loading candidate details...</p>
        </div>
      </div>
    );
  }

  if (!candidate) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Candidate not found</h2>
          <Button onClick={() => navigate(-1)}>Go Back</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-teal-50">
      {/* Navigation */}
      <nav className="bg-gradient-to-r from-blue-900 via-blue-800 to-teal-800 text-white p-4 shadow-2xl backdrop-blur-sm">
        <div className="container mx-auto flex justify-between items-center">
          <Button
            onClick={() => navigate(`/jobs/${candidate.job_id}/candidates`)}
            variant="ghost"
            className="text-white hover:bg-white/10 transition-all"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Candidates
          </Button>
          <div className="flex items-center gap-3">
            <Button
              onClick={() => navigate(`/candidates/${candidateId}/story`)}
              className="bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-700 hover:to-amber-800 text-white shadow-md"
              style={{ fontFamily: 'Georgia, serif' }}
            >
              <FileText className="h-4 w-4 mr-2" />
              View Story
            </Button>
            <span className="text-sm text-blue-100">{user?.name}</span>
          </div>
        </div>
      </nav>

      <div className="container mx-auto p-6 max-w-6xl">
        {/* Candidate Header */}
        <Card className="mb-6 shadow-2xl border-0 overflow-hidden">
          <div className="h-2 bg-gradient-to-r from-blue-600 to-teal-600"></div>
          <CardHeader className="bg-gradient-to-br from-blue-50 to-teal-50 pb-6">
            <div className="flex justify-between items-start">
              <div className="flex-1">
                <div className="flex items-center gap-4 mb-2">
                  <CardTitle className="text-4xl font-bold text-gray-900">
                    {candidate.name}
                  </CardTitle>
                  <Badge className={`${getStatusColor(candidate.status)} text-white px-4 py-1 text-sm`}>
                    {candidate.status}
                  </Badge>
                </div>
                {candidate.current_role && (
                  <p className="text-xl text-gray-700 mb-4">{candidate.current_role}</p>
                )}
                {candidate.summary && (
                  <p className="text-gray-600 max-w-3xl">{candidate.summary}</p>
                )}
              </div>
              <div className="flex flex-col items-center">
                <div className="relative w-24 h-24 mb-2">
                  <svg className="transform -rotate-90 w-24 h-24">
                    <circle
                      cx="48"
                      cy="48"
                      r="40"
                      stroke="#e5e7eb"
                      strokeWidth="8"
                      fill="none"
                    />
                    <circle
                      cx="48"
                      cy="48"
                      r="40"
                      stroke="url(#gradient)"
                      strokeWidth="8"
                      fill="none"
                      strokeDasharray={`${(candidate.ai_story?.fit_score || 50) * 2.512} 251.2`}
                      className="transition-all duration-500"
                    />
                    <defs>
                      <linearGradient id="gradient" x1="0%" y1="0%" x2="100%\" y2="0%">
                        <stop offset="0%" style={{ stopColor: '#3b82f6' }} />
                        <stop offset="100%" style={{ stopColor: '#14b8a6' }} />
                      </linearGradient>
                    </defs>
                  </svg>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="text-2xl font-bold text-gray-700">
                      {candidate.ai_story?.fit_score || 50}%
                    </span>
                  </div>
                </div>
                <div className="text-sm text-gray-600 flex items-center gap-1">
                  <Sparkles className="h-4 w-4 text-teal-500" />
                  AI Match Score
                </div>
              </div>
            </div>

            {/* Status Selector */}
            <div className="mt-6 flex items-center gap-4">
              <label className="text-sm font-semibold text-gray-700">Update Status:</label>
              <Select
                value={candidate.status}
                onValueChange={handleStatusChange}
                disabled={updatingStatus}
              >
                <SelectTrigger className="w-[200px] bg-white border-gray-300">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="NEW">NEW</SelectItem>
                  <SelectItem value="PIPELINE">PIPELINE</SelectItem>
                  <SelectItem value="APPROVED">APPROVED</SelectItem>
                  <SelectItem value="REJECTED">REJECTED</SelectItem>
                </SelectContent>
              </Select>
              {updatingStatus && (
                <span className="text-sm text-gray-500">Updating...</span>
              )}
            </div>
          </CardHeader>
        </Card>

        {/* AI Story Section */}
        <Card className="mb-6 shadow-xl border-0 overflow-hidden transition-all hover:shadow-2xl">
          <CardHeader
            className="bg-gradient-to-r from-blue-600 to-teal-600 text-white cursor-pointer"
            onClick={() => toggleSection('story')}
          >
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-3">
                <Sparkles className="h-6 w-6" />
                <CardTitle className="text-xl">AI Candidate Story</CardTitle>
              </div>
              <div className="flex items-center gap-2">
                {canEdit && (
                  <Button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleRegenerateStory();
                    }}
                    disabled={regeneratingStory}
                    variant="ghost"
                    size="sm"
                    className="text-white hover:bg-white/20"
                  >
                    <RefreshCw className={`h-4 w-4 mr-2 ${regeneratingStory ? 'animate-spin' : ''}`} />
                    Regenerate
                  </Button>
                )}
                {expandedSections.story ? <ChevronUp /> : <ChevronDown />}
              </div>
            </div>
          </CardHeader>
          {expandedSections.story && (
            <CardContent className="p-6">
              {candidate.ai_story ? (
                <CandidateStorySection story={candidate.ai_story} />
              ) : (
                <p className="text-gray-500 text-center py-8">No AI story available</p>
              )}
            </CardContent>
          )}
        </Card>

        {/* Parsed Resume Section */}
        <Card className="mb-6 shadow-xl border-0 overflow-hidden transition-all hover:shadow-2xl">
          <CardHeader
            className="bg-gradient-to-r from-blue-700 to-blue-600 text-white cursor-pointer"
            onClick={() => toggleSection('resume')}
          >
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-3">
                <FileText className="h-6 w-6" />
                <CardTitle className="text-xl">Parsed Resume Data</CardTitle>
              </div>
              {expandedSections.resume ? <ChevronUp /> : <ChevronDown />}
            </div>
          </CardHeader>
          {expandedSections.resume && (
            <CardContent className="p-6">
              <CandidateResumeSection
                candidate={candidate}
                canEdit={canEdit}
                onUpdate={fetchCandidateDetails}
              />
            </CardContent>
          )}
        </Card>

        {/* CV Viewer Section */}
        <Card className="mb-6 shadow-xl border-0 overflow-hidden transition-all hover:shadow-2xl">
          <CardHeader
            className="bg-gradient-to-r from-gray-700 to-gray-600 text-white cursor-pointer"
            onClick={() => toggleSection('cv')}
          >
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-3">
                {canEdit ? <Eye className="h-6 w-6" /> : <EyeOff className="h-6 w-6" />}
                <CardTitle className="text-xl">
                  {canEdit ? 'CV Viewer (Full Access)' : 'CV Viewer (Redacted)'}
                </CardTitle>
              </div>
              {expandedSections.cv ? <ChevronUp /> : <ChevronDown />}
            </div>
          </CardHeader>
          {expandedSections.cv && (
            <CardContent className="p-6">
              <CandidateCVViewer
                candidateId={candidate.candidate_id}
                canViewFull={canEdit}
                cvFileUrl={candidate.cv_file_url}
              />
            </CardContent>
          )}
        </Card>

        {/* Resume Version Management Section */}
        <Card className="mb-6 shadow-xl border-0 overflow-hidden transition-all hover:shadow-2xl" style={{ backgroundColor: '#F7F5F1' }}>
          <CardHeader
            className="bg-gradient-to-r from-amber-600 to-amber-700 text-white cursor-pointer"
            onClick={() => toggleSection('versions')}
          >
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-3">
                <FileText className="h-6 w-6" />
                <CardTitle className="text-xl">Resume Versions & AI Data</CardTitle>
              </div>
              {expandedSections.versions ? <ChevronUp /> : <ChevronDown />}
            </div>
          </CardHeader>
          {expandedSections.versions && (
            <CardContent className="p-6">
              <ResumeVersionManagement
                candidateId={candidate.candidate_id}
                token={token}
                userRole={user?.role}
                onVersionChange={fetchCandidateDetails}
              />
            </CardContent>
          )}
        </Card>

        {/* Interview Scheduling Section */}
        <Card className="mb-6 shadow-xl border-0 overflow-hidden transition-all hover:shadow-2xl">
          <CardHeader
            className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white cursor-pointer"
            onClick={() => toggleSection('interviews')}
          >
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-3">
                <Calendar className="h-6 w-6" />
                <CardTitle className="text-xl">Interviews</CardTitle>
              </div>
              <div className="flex items-center gap-2">
                {canEdit && (
                  <Button
                    onClick={(e) => {
                      e.stopPropagation();
                      setShowScheduler(true);
                    }}
                    variant="ghost"
                    size="sm"
                    className="text-white hover:bg-white/20"
                    data-testid="schedule-interview-btn"
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Schedule Interview
                  </Button>
                )}
                {expandedSections.interviews ? <ChevronUp /> : <ChevronDown />}
              </div>
            </div>
          </CardHeader>
          {expandedSections.interviews && (
            <CardContent className="p-6">
              <InterviewsList
                key={interviewsKey}
                candidateId={candidate.candidate_id}
                token={token}
              />
            </CardContent>
          )}
        </Card>

        {/* Review & Activity Section (Phase 5) */}
        <Card className="mb-6 shadow-xl border-0 overflow-hidden transition-all hover:shadow-2xl">
          <CardHeader
            className="bg-gradient-to-r from-teal-600 to-blue-600 text-white cursor-pointer"
            onClick={() => toggleSection('reviews')}
          >
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-3">
                <MessageCircle className="h-6 w-6" />
                <CardTitle className="text-xl">Review & Activity</CardTitle>
              </div>
              {expandedSections.reviews ? <ChevronUp /> : <ChevronDown />}
            </div>
          </CardHeader>
          {expandedSections.reviews && (
            <CardContent className="p-6">
              <ReviewPanel 
                candidateId={candidate.candidate_id} 
                currentStatus={candidate.status}
              />
            </CardContent>
          )}
        </Card>

        {/* Metadata */}
        <div className="text-sm text-gray-600 bg-white p-4 rounded-lg shadow">
          <p><span className="font-medium">Created:</span> {new Date(candidate.created_at).toLocaleString()}</p>
          <p><span className="font-medium">Created by:</span> {candidate.created_by}</p>
        </div>

        {/* Interview Scheduler Dialog */}
        <Dialog open={showScheduler} onOpenChange={setShowScheduler}>
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Schedule Interview</DialogTitle>
            </DialogHeader>
            <InterviewScheduler
              candidateId={candidate.candidate_id}
              candidateName={candidate.name}
              jobId={candidate.job_id}
              jobTitle={job?.title || 'Position'}
              token={token}
              onScheduled={handleInterviewScheduled}
            />
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
};
