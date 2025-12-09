import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import axios from 'axios';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Textarea } from '../components/ui/textarea';
import { toast } from 'sonner';
import { ArrowLeft, Save } from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

export const JobForm = () => {
  const navigate = useNavigate();
  const { jobId } = useParams();
  const { token, logout, user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [clients, setClients] = useState([]);
  const [formData, setFormData] = useState({
    title: '',
    location: '',
    employment_type: 'Full-time',
    experience_range: { min_years: 0, max_years: 0 },
    salary_range: { min_amount: '', max_amount: '', currency: 'USD' },
    work_model: 'Onsite',
    required_skills: '',
    description: '',
    status: 'Active',
    client_id: ''
  });

  const isEditMode = Boolean(jobId);
  const isAdminOrRecruiter = ['admin', 'recruiter'].includes(user?.role);

  useEffect(() => {
    if (isAdminOrRecruiter) {
      fetchClients();
    }
    if (isEditMode) {
      fetchJobDetails();
    }
  }, [jobId]);

  const fetchClients = async () => {
    try {
      const response = await axios.get(`${API}/clients`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setClients(response.data);
    } catch (error) {
      console.error('Failed to fetch clients:', error);
    }
  };

  const fetchJobDetails = async () => {
    try {
      const response = await axios.get(`${API}/jobs/${jobId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const job = response.data;
      setFormData({
        title: job.title,
        location: job.location,
        employment_type: job.employment_type,
        experience_range: job.experience_range,
        salary_range: job.salary_range || { min_amount: '', max_amount: '', currency: 'USD' },
        work_model: job.work_model,
        required_skills: job.required_skills.join(', '),
        description: job.description,
        status: job.status,
        client_id: job.client_id
      });
    } catch (error) {
      console.error('Failed to fetch job:', error);
      toast.error('Failed to load job details');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const payload = {
        ...formData,
        required_skills: formData.required_skills.split(',').map(s => s.trim()).filter(s => s),
        salary_range: formData.salary_range.min_amount || formData.salary_range.max_amount 
          ? {
              min_amount: formData.salary_range.min_amount ? parseInt(formData.salary_range.min_amount) : null,
              max_amount: formData.salary_range.max_amount ? parseInt(formData.salary_range.max_amount) : null,
              currency: formData.salary_range.currency
            }
          : null
      };

      if (isEditMode) {
        await axios.put(`${API}/jobs/${jobId}`, payload, {
          headers: { Authorization: `Bearer ${token}` }
        });
        toast.success('Job updated successfully');
        navigate(`/jobs/${jobId}`);
      } else {
        const response = await axios.post(`${API}/jobs`, payload, {
          headers: { Authorization: `Bearer ${token}` }
        });
        toast.success('Job created successfully');
        navigate(`/jobs/${response.data.job_id}`);
      }
    } catch (error) {
      toast.error(error.response?.data?.detail || `Failed to ${isEditMode ? 'update' : 'create'} job`);
    } finally {
      setLoading(false);
    }
  };

  const updateField = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const updateNestedField = (parent, field, value) => {
    setFormData(prev => ({
      ...prev,
      [parent]: { ...prev[parent], [field]: value }
    }));
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-teal-50">
      <nav className="bg-blue-900 text-white p-4 shadow-lg">
        <div className="container mx-auto flex justify-between items-center">
          <Button
            onClick={() => navigate(isEditMode ? `/jobs/${jobId}` : '/jobs')}
            variant="ghost"
            className="text-white hover:bg-blue-800"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back
          </Button>
        </div>
      </nav>

      <div className="container mx-auto p-8 max-w-4xl">
        <Card className="shadow-xl">
          <CardHeader className="bg-gradient-to-r from-blue-900 to-blue-800 text-white">
            <CardTitle className="text-3xl">
              {isEditMode ? 'Edit Job Requirement' : 'Create Job Requirement'}
            </CardTitle>
          </CardHeader>
          
          <CardContent className="p-6">
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Client Selection (Admin/Recruiter only) */}
              {isAdminOrRecruiter && !isEditMode && (
                <div>
                  <Label>Client Company *</Label>
                  <select
                    value={formData.client_id}
                    onChange={(e) => updateField('client_id', e.target.value)}
                    className="w-full p-2 border rounded"
                    required
                  >
                    <option value="">Select a client</option>
                    {clients.map(client => (
                      <option key={client.client_id} value={client.client_id}>
                        {client.company_name}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {/* Basic Info */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label>Job Title *</Label>
                  <Input
                    value={formData.title}
                    onChange={(e) => updateField('title', e.target.value)}
                    placeholder="e.g., Senior Software Engineer"
                    required
                  />
                </div>
                
                <div>
                  <Label>Location *</Label>
                  <Input
                    value={formData.location}
                    onChange={(e) => updateField('location', e.target.value)}
                    placeholder="e.g., San Francisco, CA"
                    required
                  />
                </div>
              </div>

              {/* Employment Details */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <Label>Employment Type *</Label>
                  <select
                    value={formData.employment_type}
                    onChange={(e) => updateField('employment_type', e.target.value)}
                    className="w-full p-2 border rounded"
                    required
                  >
                    <option value="Full-time">Full-time</option>
                    <option value="Part-time">Part-time</option>
                    <option value="Contract">Contract</option>
                  </select>
                </div>
                
                <div>
                  <Label>Work Model *</Label>
                  <select
                    value={formData.work_model}
                    onChange={(e) => updateField('work_model', e.target.value)}
                    className="w-full p-2 border rounded"
                    required
                  >
                    <option value="Onsite">Onsite</option>
                    <option value="Hybrid">Hybrid</option>
                    <option value="Remote">Remote</option>
                  </select>
                </div>
                
                <div>
                  <Label>Status *</Label>
                  <select
                    value={formData.status}
                    onChange={(e) => updateField('status', e.target.value)}
                    className="w-full p-2 border rounded"
                    required
                  >
                    <option value="Draft">Draft</option>
                    <option value="Active">Active</option>
                    <option value="Closed">Closed</option>
                  </select>
                </div>
              </div>

              {/* Experience Range */}
              <div>
                <Label>Experience Range (years) *</Label>
                <div className="grid grid-cols-2 gap-4">
                  <Input
                    type="number"
                    min="0"
                    value={formData.experience_range.min_years}
                    onChange={(e) => updateNestedField('experience_range', 'min_years', parseInt(e.target.value) || 0)}
                    placeholder="Min years"
                    required
                  />
                  <Input
                    type="number"
                    min="0"
                    value={formData.experience_range.max_years}
                    onChange={(e) => updateNestedField('experience_range', 'max_years', parseInt(e.target.value) || 0)}
                    placeholder="Max years"
                    required
                  />
                </div>
              </div>

              {/* Salary Range */}
              <div>
                <Label>Salary Range (optional)</Label>
                <div className="grid grid-cols-3 gap-4">
                  <Input
                    type="number"
                    min="0"
                    value={formData.salary_range.min_amount}
                    onChange={(e) => updateNestedField('salary_range', 'min_amount', e.target.value)}
                    placeholder="Min amount"
                  />
                  <Input
                    type="number"
                    min="0"
                    value={formData.salary_range.max_amount}
                    onChange={(e) => updateNestedField('salary_range', 'max_amount', e.target.value)}
                    placeholder="Max amount"
                  />
                  <select
                    value={formData.salary_range.currency}
                    onChange={(e) => updateNestedField('salary_range', 'currency', e.target.value)}
                    className="w-full p-2 border rounded"
                  >
                    <option value="USD">USD</option>
                    <option value="EUR">EUR</option>
                    <option value="GBP">GBP</option>
                    <option value="INR">INR</option>
                  </select>
                </div>
              </div>

              {/* Required Skills */}
              <div>
                <Label>Required Skills (comma-separated) *</Label>
                <Input
                  value={formData.required_skills}
                  onChange={(e) => updateField('required_skills', e.target.value)}
                  placeholder="e.g., Python, React, Node.js, AWS"
                  required
                />
                <p className="text-xs text-gray-500 mt-1">Separate skills with commas</p>
              </div>

              {/* Description */}
              <div>
                <Label>Job Description *</Label>
                <Textarea
                  value={formData.description}
                  onChange={(e) => updateField('description', e.target.value)}
                  placeholder="Provide a detailed job description..."
                  rows={8}
                  required
                />
              </div>

              {/* Actions */}
              <div className="flex gap-2">
                <Button
                  type="submit"
                  className="bg-blue-900 hover:bg-blue-800"
                  disabled={loading}
                >
                  <Save className="h-4 w-4 mr-2" />
                  {loading ? 'Saving...' : (isEditMode ? 'Update Job' : 'Create Job')}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => navigate(isEditMode ? `/jobs/${jobId}` : '/jobs')}
                >
                  Cancel
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
