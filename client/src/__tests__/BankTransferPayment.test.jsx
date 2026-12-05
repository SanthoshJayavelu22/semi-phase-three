import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import BankTransferPayment, { SEMI_BANK_DETAILS } from '../Components/BankTransferPayment';

vi.mock('../api/bankTransfer', () => ({
  default: {
    getMyTransfers: vi.fn().mockResolvedValue({ data: { data: [] } }),
    submit: vi.fn().mockResolvedValue({ data: { data: { _id: '123', status: 'Pending' } } }),
  },
}));

describe('BankTransferPayment', () => {
  it('displays SEMI bank details and hides submit button in embedded mode', () => {
    const onChange = vi.fn();
    render(
      <BankTransferPayment
        paymentType="institute_onboarding"
        defaultAmount={250000}
        embedded={true}
        onChange={onChange}
      />
    );

    expect(screen.getByText(SEMI_BANK_DETAILS.accountName)).toBeInTheDocument();
    expect(screen.getByText(SEMI_BANK_DETAILS.accountNumber)).toBeInTheDocument();
    expect(screen.getByText(SEMI_BANK_DETAILS.ifscCode)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Submit Payment Details/i })).not.toBeInTheDocument();
  });

  it('streams NEFT/IMPS and UTR updates via onChange', () => {
    const onChange = vi.fn();
    render(
      <BankTransferPayment
        paymentType="institute_onboarding"
        defaultAmount={250000}
        embedded={true}
        onChange={onChange}
      />
    );

    const utrInput = screen.getByPlaceholderText(/SBINR1202612030001/i);
    fireEvent.change(utrInput, { target: { value: 'UTR99887766' } });

    expect(onChange).toHaveBeenCalledWith(
      expect.objectContaining({
        paymentMode: 'NEFT',
        utrNumber: 'UTR99887766',
      })
    );
  });
});
