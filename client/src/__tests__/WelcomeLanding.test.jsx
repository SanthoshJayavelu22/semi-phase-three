import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import WelcomeLanding from '../pages/institute/components/WelcomeLanding';

describe('WelcomeLanding', () => {
  it('renders Apply for CCTEM heading and both institution cards', () => {
    const setCurrentStep = vi.fn();
    render(<WelcomeLanding setCurrentStep={setCurrentStep} />);

    expect(screen.getByText('Apply for CCTEM')).toBeInTheDocument();
    expect(screen.getByText('New institution application')).toBeInTheDocument();
    expect(screen.getByText('Existing institution')).toBeInTheDocument();
  });

  it('navigates to register and login when action buttons are clicked', () => {
    const setCurrentStep = vi.fn();
    render(<WelcomeLanding setCurrentStep={setCurrentStep} />);

    fireEvent.click(screen.getByRole('button', { name: /Start New Application/i }));
    expect(setCurrentStep).toHaveBeenCalledWith('register');

    fireEvent.click(screen.getByRole('button', { name: /Login to Portal/i }));
    expect(setCurrentStep).toHaveBeenCalledWith('login');
  });
});
