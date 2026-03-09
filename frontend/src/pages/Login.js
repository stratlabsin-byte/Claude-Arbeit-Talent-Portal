import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import axios from 'axios';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '../components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '../components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { toast } from 'sonner';
import { Lock, AlertTriangle, Mail, User, Building, Phone, ArrowLeft, CheckCircle, Loader2 } from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

export const Login = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { login, changePassword } = useAuth();
  
  // Tab state
  const [activeTab, setActiveTab] = useState('signin');
  
  // Sign In state
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  
  // Sign Up state
  const [signupData, setSignupData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    company_name: '',
    phone: '',
    account_type: 'recruiter'
  });
  const [signingUp, setSigningUp] = useState(false);
  const [signupSuccess, setSignupSuccess] = useState(false);
  
  // Forgot Password state
  const [forgotEmail, setForgotEmail] = useState('');
  const [sendingReset, setSendingReset] = useState(false);
  const [resetSent, setResetSent] = useState(false);
  
  // Reset Password state (from URL token)
  const [resetToken, setResetToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [resettingPassword, setResettingPassword] = useState(false);
  const [tokenValid, setTokenValid] = useState(null);
  const [tokenEmail, setTokenEmail] = useState('');
  
  // Password change dialog state (for first login)
  const [showPasswordChange, setShowPasswordChange] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [changeNewPassword, setChangeNewPassword] = useState('');
  const [changeConfirmPassword, setChangeConfirmPassword] = useState('');
  const [changingPassword, setChangingPassword] = useState(false);

  // Check for reset token in URL
  useEffect(() => {
    const token = searchParams.get('token');
    if (token) {
      setResetToken(token);
      setActiveTab('reset');
      verifyToken(token);
    }
  }, [searchParams]);

  const verifyToken = async (token) => {
    try {
      const response = await axios.get(`${API}/auth/verify-reset-token/${token}`);
      setTokenValid(response.data.valid);
      if (response.data.valid) {
        setTokenEmail(response.data.email);
      }
    } catch (error) {
      setTokenValid(false);
    }
  };

  const handleSignIn = async (e) => {
    e.preventDefault();
    setLoading(true);

    const result = await login(email, password);

    if (result.success) {
      if (result.mustChangePassword) {
        setCurrentPassword(password);
        setShowPasswordChange(true);
        toast.info('Please change your password before continuing');
      } else {
        toast.success('Login successful');
        navigate('/dashboard');
      }
    } else {
      toast.error(result.error || 'Login failed');
    }

    setLoading(false);
  };

  const handleSignUp = async (e) => {
    e.preventDefault();
    
    // Validation
    if (signupData.password !== signupData.confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }
    if (signupData.password.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }
    
    setSigningUp(true);
    
    try {
      await axios.post(`${API}/auth/signup`, {
        email: signupData.email,
        password: signupData.password,
        name: signupData.name,
        company_name: signupData.company_name,
        phone: signupData.phone,
        account_type: signupData.account_type
      });
      
      setSignupSuccess(true);
      toast.success('Signup request submitted!');
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Signup failed');
    } finally {
      setSigningUp(false);
    }
  };

  const handleForgotPassword = async (e) => {
    e.preventDefault();
    setSendingReset(true);
    
    try {
      await axios.post(`${API}/auth/forgot-password`, { email: forgotEmail });
      setResetSent(true);
      toast.success('Password reset email sent!');
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to send reset email');
    } finally {
      setSendingReset(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    
    if (newPassword !== confirmNewPassword) {
      toast.error('Passwords do not match');
      return;
    }
    if (newPassword.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }
    
    setResettingPassword(true);
    
    try {
      await axios.post(`${API}/auth/reset-password`, {
        token: resetToken,
        new_password: newPassword
      });
      
      toast.success('Password reset successfully!');
      setActiveTab('signin');
      setResetToken('');
      navigate('/login', { replace: true });
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to reset password');
    } finally {
      setResettingPassword(false);
    }
  };

  const handlePasswordChange = async () => {
    if (changeNewPassword !== changeConfirmPassword) {
      toast.error('New passwords do not match');
      return;
    }
    
    if (changeNewPassword.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }
    
    if (changeNewPassword === currentPassword) {
      toast.error('New password must be different from current password');
      return;
    }
    
    setChangingPassword(true);
    
    const result = await changePassword(currentPassword, changeNewPassword);
    
    if (result.success) {
      toast.success('Password changed successfully');
      setShowPasswordChange(false);
      navigate('/dashboard');
    } else {
      toast.error(result.error || 'Failed to change password');
    }
    
    setChangingPassword(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-teal-50 p-4">
      <Card className="w-full max-w-md shadow-xl" data-testid="login-card">
        <CardHeader className="space-y-1 text-center pb-4">
          <CardTitle className="text-2xl sm:text-3xl font-bold text-blue-900" data-testid="login-title">
            Arbeit Talent Portal
          </CardTitle>
          <CardDescription className="text-sm sm:text-base">
            Recruitment made smarter
          </CardDescription>
        </CardHeader>
        
        <CardContent className="px-4 sm:px-6">
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="grid w-full grid-cols-3 mb-6">
              <TabsTrigger value="signin" data-testid="signin-tab">Sign In</TabsTrigger>
              <TabsTrigger value="signup" data-testid="signup-tab">Sign Up</TabsTrigger>
              <TabsTrigger value="forgot" data-testid="forgot-tab">Forgot</TabsTrigger>
            </TabsList>
            
            {/* Sign In Tab */}
            <TabsContent value="signin">
              <form onSubmit={handleSignIn} className="space-y-4" data-testid="signin-form">
                <div className="space-y-2">
                  <Label htmlFor="signin-email">Email</Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <Input
                      id="signin-email"
                      type="email"
                      placeholder="you@company.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                      data-testid="email-input"
                      className="pl-10 h-11"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="signin-password">Password</Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <Input
                      id="signin-password"
                      type="password"
                      placeholder="••••••••"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                      data-testid="password-input"
                      className="pl-10 h-11"
                    />
                  </div>
                </div>
                <Button
                  type="submit"
                  className="w-full h-11 bg-blue-900 hover:bg-blue-800 text-white font-medium"
                  disabled={loading}
                  data-testid="login-button"
                >
                  {loading ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Signing in...
                    </>
                  ) : 'Sign In'}
                </Button>
              </form>
              
              <div className="mt-4 text-center">
                <button
                  type="button"
                  onClick={() => setActiveTab('forgot')}
                  className="text-sm text-blue-600 hover:text-blue-800 hover:underline"
                >
                  Forgot your password?
                </button>
              </div>
            </TabsContent>
            
            {/* Sign Up Tab */}
            <TabsContent value="signup">
              {signupSuccess ? (
                <div className="text-center py-8 space-y-4">
                  <div className="w-16 h-16 mx-auto bg-green-100 rounded-full flex items-center justify-center">
                    <CheckCircle className="h-8 w-8 text-green-600" />
                  </div>
                  <h3 className="text-xl font-semibold text-gray-800">Request Submitted!</h3>
                  <p className="text-gray-600">
                    Your signup request has been submitted. You'll receive an email once your account is approved.
                  </p>
                  <Button
                    onClick={() => {
                      setSignupSuccess(false);
                      setActiveTab('signin');
                    }}
                    variant="outline"
                  >
                    Back to Sign In
                  </Button>
                </div>
              ) : (
                <form onSubmit={handleSignUp} className="space-y-4" data-testid="signup-form">
                  <div className="space-y-2">
                    <Label htmlFor="signup-name">Full Name *</Label>
                    <div className="relative">
                      <User className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                      <Input
                        id="signup-name"
                        type="text"
                        placeholder="John Doe"
                        value={signupData.name}
                        onChange={(e) => setSignupData(prev => ({ ...prev, name: e.target.value }))}
                        required
                        data-testid="signup-name"
                        className="pl-10"
                      />
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="signup-email">Email *</Label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                      <Input
                        id="signup-email"
                        type="email"
                        placeholder="you@company.com"
                        value={signupData.email}
                        onChange={(e) => setSignupData(prev => ({ ...prev, email: e.target.value }))}
                        required
                        data-testid="signup-email"
                        className="pl-10"
                      />
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-2">
                      <Label htmlFor="signup-password">Password *</Label>
                      <Input
                        id="signup-password"
                        type="password"
                        placeholder="••••••••"
                        value={signupData.password}
                        onChange={(e) => setSignupData(prev => ({ ...prev, password: e.target.value }))}
                        required
                        data-testid="signup-password"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="signup-confirm">Confirm *</Label>
                      <Input
                        id="signup-confirm"
                        type="password"
                        placeholder="••••••••"
                        value={signupData.confirmPassword}
                        onChange={(e) => setSignupData(prev => ({ ...prev, confirmPassword: e.target.value }))}
                        required
                        data-testid="signup-confirm"
                      />
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="signup-company">Company Name</Label>
                    <div className="relative">
                      <Building className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                      <Input
                        id="signup-company"
                        type="text"
                        placeholder="Acme Corporation"
                        value={signupData.company_name}
                        onChange={(e) => setSignupData(prev => ({ ...prev, company_name: e.target.value }))}
                        data-testid="signup-company"
                        className="pl-10"
                      />
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-2">
                      <Label htmlFor="signup-phone">Phone</Label>
                      <Input
                        id="signup-phone"
                        type="tel"
                        placeholder="+91 98765 43210"
                        value={signupData.phone}
                        onChange={(e) => setSignupData(prev => ({ ...prev, phone: e.target.value }))}
                        data-testid="signup-phone"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Account Type</Label>
                      <Select
                        value={signupData.account_type}
                        onValueChange={(value) => setSignupData(prev => ({ ...prev, account_type: value }))}
                      >
                        <SelectTrigger data-testid="signup-type">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="recruiter">Recruiter</SelectItem>
                          <SelectItem value="employer">Employer</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  
                  <Button
                    type="submit"
                    className="w-full h-11 bg-teal-600 hover:bg-teal-700 text-white font-medium"
                    disabled={signingUp}
                    data-testid="signup-button"
                  >
                    {signingUp ? (
                      <>
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        Creating Account...
                      </>
                    ) : 'Create Account'}
                  </Button>
                  
                  <p className="text-xs text-gray-500 text-center">
                    By signing up, you agree to our Terms of Service and Privacy Policy
                  </p>
                </form>
              )}
            </TabsContent>
            
            {/* Forgot Password Tab */}
            <TabsContent value="forgot">
              {resetSent ? (
                <div className="text-center py-8 space-y-4">
                  <div className="w-16 h-16 mx-auto bg-blue-100 rounded-full flex items-center justify-center">
                    <Mail className="h-8 w-8 text-blue-600" />
                  </div>
                  <h3 className="text-xl font-semibold text-gray-800">Check Your Email</h3>
                  <p className="text-gray-600">
                    We've sent a password reset link to <strong>{forgotEmail}</strong>
                  </p>
                  <Button
                    onClick={() => {
                      setResetSent(false);
                      setActiveTab('signin');
                    }}
                    variant="outline"
                  >
                    Back to Sign In
                  </Button>
                </div>
              ) : (
                <form onSubmit={handleForgotPassword} className="space-y-4" data-testid="forgot-form">
                  <div className="text-center mb-4">
                    <Lock className="h-12 w-12 mx-auto text-gray-400 mb-2" />
                    <p className="text-gray-600 text-sm">
                      Enter your email address and we'll send you a link to reset your password.
                    </p>
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="forgot-email">Email</Label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                      <Input
                        id="forgot-email"
                        type="email"
                        placeholder="you@company.com"
                        value={forgotEmail}
                        onChange={(e) => setForgotEmail(e.target.value)}
                        required
                        data-testid="forgot-email"
                        className="pl-10 h-11"
                      />
                    </div>
                  </div>
                  
                  <Button
                    type="submit"
                    className="w-full h-11 bg-blue-900 hover:bg-blue-800 text-white font-medium"
                    disabled={sendingReset}
                    data-testid="forgot-button"
                  >
                    {sendingReset ? (
                      <>
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        Sending...
                      </>
                    ) : 'Send Reset Link'}
                  </Button>
                  
                  <button
                    type="button"
                    onClick={() => setActiveTab('signin')}
                    className="w-full text-sm text-gray-600 hover:text-gray-800 flex items-center justify-center gap-1"
                  >
                    <ArrowLeft className="h-4 w-4" />
                    Back to Sign In
                  </button>
                </form>
              )}
            </TabsContent>
            
            {/* Reset Password Tab (shown when token is in URL) */}
            <TabsContent value="reset">
              {tokenValid === false ? (
                <div className="text-center py-8 space-y-4">
                  <div className="w-16 h-16 mx-auto bg-red-100 rounded-full flex items-center justify-center">
                    <AlertTriangle className="h-8 w-8 text-red-600" />
                  </div>
                  <h3 className="text-xl font-semibold text-gray-800">Invalid or Expired Link</h3>
                  <p className="text-gray-600">
                    This password reset link is invalid or has expired.
                  </p>
                  <Button
                    onClick={() => setActiveTab('forgot')}
                    variant="outline"
                  >
                    Request New Link
                  </Button>
                </div>
              ) : tokenValid === true ? (
                <form onSubmit={handleResetPassword} className="space-y-4" data-testid="reset-form">
                  <div className="text-center mb-4">
                    <Lock className="h-12 w-12 mx-auto text-teal-600 mb-2" />
                    <p className="text-gray-600 text-sm">
                      Create a new password for <strong>{tokenEmail}</strong>
                    </p>
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="new-password">New Password</Label>
                    <Input
                      id="new-password"
                      type="password"
                      placeholder="••••••••"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      required
                      data-testid="new-password"
                      className="h-11"
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="confirm-new-password">Confirm New Password</Label>
                    <Input
                      id="confirm-new-password"
                      type="password"
                      placeholder="••••••••"
                      value={confirmNewPassword}
                      onChange={(e) => setConfirmNewPassword(e.target.value)}
                      required
                      data-testid="confirm-new-password"
                      className="h-11"
                    />
                  </div>
                  
                  <Button
                    type="submit"
                    className="w-full h-11 bg-teal-600 hover:bg-teal-700 text-white font-medium"
                    disabled={resettingPassword}
                    data-testid="reset-button"
                  >
                    {resettingPassword ? (
                      <>
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        Resetting...
                      </>
                    ) : 'Reset Password'}
                  </Button>
                </form>
              ) : (
                <div className="text-center py-8">
                  <Loader2 className="h-8 w-8 mx-auto animate-spin text-gray-400" />
                  <p className="mt-2 text-gray-600">Verifying reset link...</p>
                </div>
              )}
            </TabsContent>
          </Tabs>
        </CardContent>
        
        <CardFooter className="justify-center pb-6">
          <p className="text-xs text-gray-500">
            © 2026 Arbeit Talent Portal. All rights reserved.
          </p>
        </CardFooter>
      </Card>

      {/* Password Change Dialog (for first login) */}
      <Dialog open={showPasswordChange} onOpenChange={() => {}}>
        <DialogContent className="sm:max-w-md" hideCloseButton>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Lock className="h-5 w-5 text-amber-600" />
              Password Change Required
            </DialogTitle>
            <DialogDescription>
              For security reasons, you must change your password before continuing.
            </DialogDescription>
          </DialogHeader>
          
          <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 flex items-start gap-2">
            <AlertTriangle className="h-5 w-5 text-amber-600 flex-shrink-0 mt-0.5" />
            <p className="text-sm text-amber-800">
              This is required for all new accounts and after password resets.
            </p>
          </div>
          
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>New Password</Label>
              <Input
                type="password"
                value={changeNewPassword}
                onChange={(e) => setChangeNewPassword(e.target.value)}
                placeholder="Enter new password"
                data-testid="change-new-password"
              />
            </div>
            <div className="space-y-2">
              <Label>Confirm New Password</Label>
              <Input
                type="password"
                value={changeConfirmPassword}
                onChange={(e) => setChangeConfirmPassword(e.target.value)}
                placeholder="Confirm new password"
                data-testid="change-confirm-password"
              />
            </div>
          </div>
          
          <DialogFooter>
            <Button
              onClick={handlePasswordChange}
              disabled={changingPassword || !changeNewPassword || !changeConfirmPassword}
              className="w-full bg-blue-600 hover:bg-blue-700"
              data-testid="change-password-button"
            >
              {changingPassword ? 'Changing Password...' : 'Change Password & Continue'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Login;
