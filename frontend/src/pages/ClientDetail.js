import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import axios from 'axios';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Badge } from '../components/ui/badge';
import { toast } from 'sonner';
import { ArrowLeft, Plus, Users, Mail, Shield, Building2, Edit } from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

export const ClientDetail = () => {
  const navigate = useNavigate();
  const { clientId } = useParams();
  const { token, logout } = useAuth();
  const [client, setClient] = useState(null);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showUserForm, setShowUserForm] = useState(false);
  const [showEditForm, setShowEditForm] = useState(false);
  const [newUser, setNewUser] = useState({ email: '', name: '', password: '', confirmPassword: '' });
  const [editData, setEditData] = useState({ company_name: '', status: 'active' });

  useEffect(() => {
    fetchClientDetails();
    fetchClientUsers();
  }, [clientId]);

  const fetchClientDetails = async () => {
    try {
      const response = await axios.get(`${API}/clients/${clientId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setClient(response.data);
      setEditData({
        company_name: response.data.company_name,
        status: response.data.status
      });
    } catch (error) {
      console.error('Failed to fetch client:', error);
      if (error.response?.status === 401) {
        logout();
        navigate('/login');
      } else {
        toast.error('Failed to load client details');
      }
    } finally {
      setLoading(false);
    }
  };

  const fetchClientUsers = async () => {
    try {
      const response = await axios.get(`${API}/clients/${clientId}/users`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setUsers(response.data);
    } catch (error) {
      console.error('Failed to fetch users:', error);
    }
  };

  const handleCreateUser = async (e) => {
    e.preventDefault();
    
    if (newUser.password !== newUser.confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }

    try {
      await axios.post(`${API}/clients/${clientId}/users`, {
        email: newUser.email,
        name: newUser.name,
        password: newUser.password
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success('User created successfully');
      setShowUserForm(false);
      setNewUser({ email: '', name: '', password: '', confirmPassword: '' });
      fetchClientUsers();
      fetchClientDetails(); // Refresh user count
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to create user');
    }
  };

  const handleUpdateClient = async (e) => {
    e.preventDefault();
    try {
      await axios.put(`${API}/clients/${clientId}`, editData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success('Client updated successfully');
      setShowEditForm(false);
      fetchClientDetails();
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to update client');
    }
  };

  const handleDisableClient = async () => {
    if (!window.confirm('Are you sure you want to disable this client?')) return;
    
    try {
      await axios.patch(`${API}/clients/${clientId}/disable`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success('Client disabled successfully');
      fetchClientDetails();
    } catch (error) {
      toast.error('Failed to disable client');
    }
  };

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  }

  if (!client) {
    return <div className="min-h-screen flex items-center justify-center">Client not found</div>;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-teal-50">
      <nav className="bg-blue-900 text-white p-4 shadow-lg" data-testid="client-detail-nav">
        <div className="container mx-auto flex justify-between items-center">
          <div className="flex items-center gap-4">
            <Button
              onClick={() => navigate('/clients')}
              variant="ghost"
              className="text-white hover:bg-blue-800"
              data-testid="back-button"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Clients
            </Button>
          </div>
        </div>
      </nav>

      <div className="container mx-auto p-8">
        {/* Client Info Card */}
        <Card className="shadow-xl mb-6">
          <CardHeader className="bg-gradient-to-r from-blue-900 to-blue-800 text-white">
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-3">
                <Building2 className="h-8 w-8" />
                <div>
                  <CardTitle className="text-3xl" data-testid="client-name">{client.company_name}</CardTitle>
                  <p className="text-sm text-blue-100 mt-1">Client ID: {client.client_id}</p>
                </div>
              </div>
              <div className="flex gap-2">
                <Button
                  onClick={() => setShowEditForm(!showEditForm)}
                  variant="outline"
                  className="border-white text-white hover:bg-blue-800"
                  data-testid="edit-client-button"
                >
                  <Edit className="h-4 w-4 mr-2" />
                  Edit
                </Button>
                {client.status === 'active' && (
                  <Button
                    onClick={handleDisableClient}
                    variant="outline"
                    className="border-red-300 text-red-300 hover:bg-red-900"
                    data-testid="disable-client-button"
                  >
                    Disable
                  </Button>
                )}
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-6">
            {showEditForm && (
              <div className="mb-6 p-4 border border-blue-200 rounded-lg bg-blue-50" data-testid="edit-client-form">
                <form onSubmit={handleUpdateClient} className="space-y-4">
                  <div>
                    <Label>Company Name</Label>
                    <Input
                      value={editData.company_name}
                      onChange={(e) => setEditData({ ...editData, company_name: e.target.value })}
                      required
                    />
                  </div>
                  <div>
                    <Label>Status</Label>
                    <select
                      value={editData.status}
                      onChange={(e) => setEditData({ ...editData, status: e.target.value })}
                      className="w-full p-2 border rounded"
                    >
                      <option value="active">Active</option>
                      <option value="inactive">Inactive</option>
                    </select>
                  </div>
                  <div className="flex gap-2">
                    <Button type="submit" className="bg-blue-900 hover:bg-blue-800">Update</Button>
                    <Button type="button" variant="outline" onClick={() => setShowEditForm(false)}>Cancel</Button>
                  </div>
                </form>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-4 bg-blue-50 rounded-lg">
                <p className="text-sm text-gray-600">Status</p>
                <Badge
                  variant={client.status === 'active' ? 'default' : 'secondary'}
                  className={`mt-1 ${client.status === 'active' ? 'bg-teal-500' : 'bg-gray-500'}`}
                  data-testid="client-status"
                >
                  {client.status}
                </Badge>
              </div>
              <div className="p-4 bg-blue-50 rounded-lg">
                <p className="text-sm text-gray-600">Total Users</p>
                <p className="text-2xl font-bold text-blue-900 mt-1" data-testid="user-count">{client.user_count || 0}</p>
              </div>
              <div className="p-4 bg-blue-50 rounded-lg">
                <p className="text-sm text-gray-600">Created</p>
                <p className="text-lg font-medium text-blue-900 mt-1">
                  {new Date(client.created_at).toLocaleDateString()}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Users Section */}
        <Card className="shadow-xl">
          <CardHeader className="bg-gradient-to-r from-blue-900 to-blue-800 text-white">
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-3">
                <Users className="h-6 w-6" />
                <CardTitle className="text-2xl">Client Users</CardTitle>
              </div>
              <Button
                onClick={() => setShowUserForm(!showUserForm)}
                className="bg-teal-500 hover:bg-teal-600 text-white"
                data-testid="add-user-button"
              >
                <Plus className="h-4 w-4 mr-2" />
                Add User
              </Button>
            </div>
          </CardHeader>
          <CardContent className="p-6">
            {showUserForm && (
              <div className="mb-6 p-4 border border-teal-200 rounded-lg bg-teal-50" data-testid="create-user-form">
                <form onSubmit={handleCreateUser} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label>Name</Label>
                      <Input
                        value={newUser.name}
                        onChange={(e) => setNewUser({ ...newUser, name: e.target.value })}
                        placeholder="Full name"
                        required
                        data-testid="user-name-input"
                      />
                    </div>
                    <div>
                      <Label>Email</Label>
                      <Input
                        type="email"
                        value={newUser.email}
                        onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
                        placeholder="user@email.com"
                        required
                        data-testid="user-email-input"
                      />
                    </div>
                    <div>
                      <Label>Password</Label>
                      <Input
                        type="password"
                        value={newUser.password}
                        onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
                        placeholder="••••••••"
                        required
                        data-testid="user-password-input"
                      />
                    </div>
                    <div>
                      <Label>Confirm Password</Label>
                      <Input
                        type="password"
                        value={newUser.confirmPassword}
                        onChange={(e) => setNewUser({ ...newUser, confirmPassword: e.target.value })}
                        placeholder="••••••••"
                        required
                        data-testid="user-confirm-password-input"
                      />
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button type="submit" className="bg-blue-900 hover:bg-blue-800" data-testid="submit-user-button">
                      Create User
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setShowUserForm(false)}
                      data-testid="cancel-user-button"
                    >
                      Cancel
                    </Button>
                  </div>
                </form>
              </div>
            )}

            {users.length === 0 ? (
              <div className="text-center py-12 text-gray-500" data-testid="no-users">
                <Users className="h-16 w-16 mx-auto mb-4 text-gray-300" />
                <p className="text-lg">No users yet</p>
                <p className="text-sm">Add the first user for this client</p>
              </div>
            ) : (
              <div className="space-y-3">
                {users.map((user) => (
                  <div
                    key={user.email}
                    className="flex items-center justify-between p-4 border border-blue-200 rounded-lg hover:bg-blue-50 transition-colors"
                    data-testid={`user-item-${user.email}`}
                  >
                    <div className="flex items-center gap-4">
                      <div className="h-10 w-10 rounded-full bg-blue-200 flex items-center justify-center">
                        <span className="text-blue-900 font-semibold">
                          {user.name.charAt(0).toUpperCase()}
                        </span>
                      </div>
                      <div>
                        <p className="font-medium text-blue-900">{user.name}</p>
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <Mail className="h-3 w-3" />
                          <span>{user.email}</span>
                        </div>
                      </div>
                    </div>
                    <Badge className="bg-blue-100 text-blue-900">
                      <Shield className="h-3 w-3 mr-1" />
                      {user.role}
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};