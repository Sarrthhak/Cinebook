import React, { useState, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAppDispatch } from '../store/hooks';
import { setCredentials, setLoading } from '../store/authSlice';
import { useMutation } from '@tanstack/react-query';
import { userService } from '../api/userService';
import { Clapperboard, LogIn, Mail, Lock } from 'lucide-react';

// PrimeReact Components
import { InputText } from 'primereact/inputtext';
import { Password } from 'primereact/password';
import { Button } from 'primereact/button';
import { Toast } from 'primereact/toast';


export const LoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [emailError, setEmailError] = useState('');
  const [passwordError, setPasswordError] = useState('');

  const toast = useRef<Toast>(null);
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  // Validate form
  const validateForm = () => {
    let isValid = true;
    
    if (!email) {
      setEmailError('Email is required');
      isValid = false;
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      setEmailError('Please enter a valid email address');
      isValid = false;
    } else {
      setEmailError('');
    }

    if (!password) {
      setPasswordError('Password is required');
      isValid = false;
    } else if (password.length < 6) {
      setPasswordError('Password must be at least 6 characters');
      isValid = false;
    } else {
      setPasswordError('');
    }

    return isValid;
  };

  // Login Mutation
  const loginMutation = useMutation({
    mutationFn: async () => {
      dispatch(setLoading(true));
      const response = await userService.login({
        email,
        password,
      });
      return response.data;
    },
    onSuccess: (data) => {
      dispatch(setCredentials({ user: data.user, token: data.token }));
      dispatch(setLoading(false));
      toast.current?.show({
        severity: 'success',
        summary: 'Login Successful',
        detail: data.message || `Welcome back, ${data.user.firstName}!`,
        life: 3000,
      });
      setTimeout(() => {
        navigate('/');
      }, 1000);
    },
    onError: (error: any) => {
      dispatch(setLoading(false));
      const errMsg = error.response?.data?.message || 'Invalid email or password';
      toast.current?.show({
        severity: 'error',
        summary: 'Authentication Failed',
        detail: errMsg,
        life: 4000,
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validateForm()) {
      loginMutation.mutate();
    }
  };

  return (
    <div style={{ width: '100%', maxWidth: '420px' }}>
      <Toast ref={toast} />

      <div className="glass-panel" style={{ padding: '2.5rem', width: '100%' }}>
        {/* Branding header */}
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <div 
            style={{ 
              display: 'inline-flex', 
              alignItems: 'center', 
              justifyContent: 'center',
              width: '60px', 
              height: '60px', 
              borderRadius: '16px',
              backgroundColor: 'rgba(229, 9, 20, 0.1)',
              marginBottom: '1rem' 
            }}
          >
            <Clapperboard size={36} color="#e50914" />
          </div>
          <h2 style={{ margin: '0 0 0.5rem', color: '#f5f5f7', fontWeight: 700, fontSize: '1.85rem' }}>
            Sign In
          </h2>
          <p style={{ color: '#8b949e', fontSize: '0.9rem' }}>
            Unlock tickets, showtimes, and booking rewards.
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {/* Email input field */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            <label htmlFor="email" style={{ fontSize: '0.85rem', fontWeight: 600, color: '#f5f5f7' }}>
              Email Address
            </label>
            <div className="p-inputgroup" style={{ display: 'flex', width: '100%' }}>
              <span className="p-inputgroup-addon" style={{ background: 'rgba(15,23,42,0.8)', border: '1px solid rgba(255,255,255,0.15)', borderRight: 'none', display: 'flex', alignItems: 'center', padding: '0 0.75rem', borderRadius: '8px 0 0 8px' }}>
                <Mail size={16} color="#8b949e" />
              </span>
              <InputText
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                style={{ flex: 1, borderRadius: '0 8px 8px 0' }}
                className={emailError ? 'p-invalid' : ''}
              />
            </div>
            {emailError && (
              <span style={{ fontSize: '0.75rem', color: '#e50914', marginTop: '0.2rem' }}>
                {emailError}
              </span>
            )}
          </div>

          {/* Password input field */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <label htmlFor="password" style={{ fontSize: '0.85rem', fontWeight: 600, color: '#f5f5f7' }}>
                Password
              </label>
            </div>
            <div className="p-inputgroup" style={{ display: 'flex', width: '100%' }}>
              <span className="p-inputgroup-addon" style={{ background: 'rgba(15,23,42,0.8)', border: '1px solid rgba(255,255,255,0.15)', borderRight: 'none', display: 'flex', alignItems: 'center', padding: '0 0.75rem', borderRadius: '8px 0 0 8px' }}>
                <Lock size={16} color="#8b949e" />
              </span>
              <Password
                id="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                toggleMask
                feedback={false}
                placeholder="Enter password"
                style={{ flex: 1 }}
                inputStyle={{ width: '100%', borderRadius: '0 8px 8px 0' }}
                className={passwordError ? 'p-invalid' : ''}
              />
            </div>
            {passwordError && (
              <span style={{ fontSize: '0.75rem', color: '#e50914', marginTop: '0.2rem' }}>
                {passwordError}
              </span>
            )}
          </div>

          {/* Submit button */}
          <Button
            type="submit"
            label={loginMutation.isPending ? 'Signing in...' : 'Sign In'}
            icon={!loginMutation.isPending && <LogIn size={16} />}
            disabled={loginMutation.isPending}
            className="p-button-primary"
            style={{ width: '100%', marginTop: '0.5rem', padding: '0.75rem' }}
          />
        </form>

        {/* Footer */}
        <div style={{ textAlign: 'center', marginTop: '2rem', fontSize: '0.9rem', color: '#8b949e' }}>
          Don't have an account?{' '}
          <Link to="/register" style={{ color: '#c5a059', textDecoration: 'none', fontWeight: 600 }}>
            Create Account
          </Link>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
