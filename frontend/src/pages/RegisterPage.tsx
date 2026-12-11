import React, { useState, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAppDispatch } from '../store/hooks';
import { setLoading } from '../store/authSlice';
import { useMutation } from '@tanstack/react-query';
import { userService } from '../api/userService';
import { Clapperboard, UserPlus } from 'lucide-react';

// PrimeReact Components
import { InputText } from 'primereact/inputtext';
import { Password } from 'primereact/password';
import { Dropdown } from 'primereact/dropdown';
import { Button } from 'primereact/button';
import { Toast } from 'primereact/toast';

export const RegisterPage = () => {
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    role: 'USER',
    phoneNumber: '',
    gender: 'MALE',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const toast = useRef<Toast>(null);
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  const roleOptions = [
    { label: 'Customer (User)', value: 'USER' },
    { label: 'Theater Admin', value: 'ADMIN' },
  ];

  const genderOptions = [
    { label: 'Male', value: 'MALE' },
    { label: 'Female', value: 'FEMALE' },
    { label: 'Other', value: 'OTHER' },
  ];

  const handleInputChange = (field: string, value: any) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.firstName.trim()) newErrors.firstName = 'First name is required';
    if (!formData.lastName.trim()) newErrors.lastName = 'Last name is required';
    
    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Email must be valid';
    }

    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const registerMutation = useMutation({
    mutationFn: async () => {
      dispatch(setLoading(true));
      const response = await userService.register(formData);
      return response.data;
    },
    onSuccess: (data) => {
      dispatch(setLoading(false));
      toast.current?.show({
        severity: 'success',
        summary: 'Registration Successful',
        detail: data.message || 'Account created successfully! Please sign in.',
        life: 3000,
      });
      // Redirect to login page after short delay since backend registration doesn't auto-authenticate (returns null token)
      setTimeout(() => {
        navigate('/login');
      }, 2000);
    },
    onError: (error: any) => {
      dispatch(setLoading(false));
      const errMsg = error.response?.data?.message || 'Failed to register account. Check if email is already in use.';
      toast.current?.show({
        severity: 'error',
        summary: 'Registration Failed',
        detail: errMsg,
        life: 4000,
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validateForm()) {
      registerMutation.mutate();
    }
  };

  return (
    <div style={{ width: '100%', maxWidth: '480px', margin: '2rem 0' }}>
      <Toast ref={toast} />

      <div className="glass-panel" style={{ padding: '2.5rem' }}>
        {/* Header */}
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
            Create Account
          </h2>
          <p style={{ color: '#8b949e', fontSize: '0.9rem' }}>
            Join CineBook to book movies, track reservations, and earn perks.
          </p>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          {/* First Name */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
            <label style={{ fontSize: '0.85rem', fontWeight: 600 }}>First Name *</label>
            <InputText
              value={formData.firstName}
              onChange={(e) => handleInputChange('firstName', e.target.value)}
              placeholder="John"
              className={errors.firstName ? 'p-invalid' : ''}
            />
            {errors.firstName && <span style={{ color: '#e50914', fontSize: '0.75rem' }}>{errors.firstName}</span>}
          </div>

          {/* Last Name */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
            <label style={{ fontSize: '0.85rem', fontWeight: 600 }}>Last Name *</label>
            <InputText
              value={formData.lastName}
              onChange={(e) => handleInputChange('lastName', e.target.value)}
              placeholder="Doe"
              className={errors.lastName ? 'p-invalid' : ''}
            />
            {errors.lastName && <span style={{ color: '#e50914', fontSize: '0.75rem' }}>{errors.lastName}</span>}
          </div>

          {/* Email */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
            <label style={{ fontSize: '0.85rem', fontWeight: 600 }}>Email Address *</label>
            <InputText
              value={formData.email}
              onChange={(e) => handleInputChange('email', e.target.value)}
              placeholder="john.doe@example.com"
              className={errors.email ? 'p-invalid' : ''}
            />
            {errors.email && <span style={{ color: '#e50914', fontSize: '0.75rem' }}>{errors.email}</span>}
          </div>

          {/* Password */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
            <label style={{ fontSize: '0.85rem', fontWeight: 600 }}>Password *</label>
            <Password
              value={formData.password}
              onChange={(e) => handleInputChange('password', e.target.value)}
              toggleMask
              feedback={true}
              placeholder="At least 6 characters"
              inputStyle={{ width: '100%' }}
              className={errors.password ? 'p-invalid' : ''}
            />
            {errors.password && <span style={{ color: '#e50914', fontSize: '0.75rem' }}>{errors.password}</span>}
          </div>

          {/* Mobile Number */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
            <label style={{ fontSize: '0.85rem', fontWeight: 600 }}>Mobile Number</label>
            <InputText
              value={formData.phoneNumber}
              onChange={(e) => handleInputChange('phoneNumber', e.target.value)}
              placeholder="+1 (555) 000-0000"
            />
          </div>

          {/* Gender selection */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
            <label style={{ fontSize: '0.85rem', fontWeight: 600 }}>Gender</label>
            <Dropdown
              value={formData.gender}
              options={genderOptions}
              onChange={(e) => handleInputChange('gender', e.value)}
              placeholder="Select gender"
            />
          </div>

          {/* Role selection */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
            <label style={{ fontSize: '0.85rem', fontWeight: 600 }}>Role</label>
            <Dropdown
              value={formData.role}
              options={roleOptions}
              onChange={(e) => handleInputChange('role', e.value)}
              placeholder="Select role"
            />
          </div>

          {/* Button */}
          <Button
            type="submit"
            label={registerMutation.isPending ? 'Registering...' : 'Register'}
            icon={!registerMutation.isPending && <UserPlus size={16} />}
            disabled={registerMutation.isPending}
            className="p-button-primary"
            style={{ width: '100%', marginTop: '0.5rem', padding: '0.75rem' }}
          />
        </form>

        <div style={{ textAlign: 'center', marginTop: '1.5rem', fontSize: '0.9rem', color: '#8b949e' }}>
          Already have an account?{' '}
          <Link to="/login" style={{ color: '#c5a059', textDecoration: 'none', fontWeight: 600 }}>
            Sign In
          </Link>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;
