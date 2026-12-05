import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import InstituteLogin from '../pages/institute/components/InstituteLogin';
import InstituteSignup from '../pages/institute/components/InstituteSignup';

describe('InstituteLogin', () => {
  it('renders email, password inputs and submits form', () => {
    const setLoginForm = vi.fn();
    const handleLoginSubmit = vi.fn((e) => e.preventDefault());
    const setCurrentStep = vi.fn();

    render(
      <InstituteLogin
        loginForm={{ email: 'test@inst.edu', password: 'Password123!' }}
        setLoginForm={setLoginForm}
        handleLoginSubmit={handleLoginSubmit}
        setCurrentStep={setCurrentStep}
        errorMsg={null}
        isSubmitting={false}
      />
    );

    expect(screen.getByText('Institutional Login Portal')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Authenticate Dashboard/i }));
    expect(handleLoginSubmit).toHaveBeenCalled();

    fireEvent.click(screen.getByRole('button', { name: /Register here/i }));
    expect(setCurrentStep).toHaveBeenCalledWith('register');
  });

  it('displays error message when login fails', () => {
    render(
      <InstituteLogin
        loginForm={{ email: '', password: '' }}
        setLoginForm={vi.fn()}
        handleLoginSubmit={vi.fn()}
        setCurrentStep={vi.fn()}
        errorMsg="Invalid email or password"
        isSubmitting={false}
      />
    );

    expect(screen.getByText('Invalid email or password')).toBeInTheDocument();
  });
});

describe('InstituteSignup', () => {
  it('renders registration fields and navigates to login', () => {
    const setCurrentStep = vi.fn();
    render(
      <InstituteSignup
        regForm={{ instituteName: '', email: '', password: '', confirmPassword: '', terms: false }}
        setRegForm={vi.fn()}
        handleRegisterSubmit={vi.fn()}
        setCurrentStep={setCurrentStep}
      />
    );

    expect(screen.getByText('Create Institutional Account')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Access Login Portal/i }));
    expect(setCurrentStep).toHaveBeenCalledWith('login');
  });
});
