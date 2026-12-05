import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import ResultsLogin from '../pages/public/results/components/ResultsLogin';

describe('ResultsLogin (Student Public Results)', () => {
  it('renders search form and submits enrollment ID and DOB', () => {
    const onSearch = vi.fn();
    render(<ResultsLogin onSearch={onSearch} isLoading={false} error="" />);

    expect(screen.getByText('EXAMINATION RESULTS')).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/Student Enrollment ID/i), {
      target: { value: 'SEMI-2025-1001' },
    });
    fireEvent.change(screen.getByLabelText(/Date of Birth/i), {
      target: { value: '1995-04-12' },
    });

    fireEvent.click(screen.getByRole('button', { name: /Get Examination Result/i }));
    expect(onSearch).toHaveBeenCalledWith('SEMI-2025-1001', '1995-04-12');
  });

  it('shows error banner when verification fails', () => {
    render(<ResultsLogin onSearch={vi.fn()} isLoading={false} error="Student not found" />);
    expect(screen.getByText('Student not found')).toBeInTheDocument();
  });
});
