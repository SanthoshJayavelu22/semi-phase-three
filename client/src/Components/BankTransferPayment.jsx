import { useState, useEffect } from 'react';
import {
  Landmark,
  Copy,
  Check,
  UploadCloud,
  FileCheck,
  Trash2,
  Clock,
  CheckCircle2,
  XCircle,
  Loader2,
} from 'lucide-react';
import bankTransferService from '../api/bankTransfer';

// Dummy SEMI Bank Account Details (update with official details when ready)
export const SEMI_BANK_DETAILS = {
  accountName: 'Society for Emergency Medicine India (SEMI)',
  bankName: 'State Bank of India',
  accountNumber: '123456789012',
  ifscCode: 'SBIN0001234',
  branch: 'Chennai Main Branch',
  accountType: 'Current Account',
};

const BankTransferPayment = ({
  paymentType = 'institute_onboarding',
  referenceId = '',
  defaultAmount = '',
  title = 'Bank Transfer (NEFT / IMPS)',
  subtitle = 'Transfer the fee to the official SEMI bank account below and upload your transaction screenshot & details for admin verification.',
  embedded = false,
  onChange,
  onSuccess,
  onError,
}) => {
  const [copiedField, setCopiedField] = useState(null);
  const [paymentMode, setPaymentMode] = useState('NEFT');
  const [utrNumber, setUtrNumber] = useState('');
  const [paymentDate, setPaymentDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [amount, setAmount] = useState(defaultAmount ? String(defaultAmount) : '');
  const [remarks, setRemarks] = useState('');
  const [screenshot, setScreenshot] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [existingTransfers, setExistingTransfers] = useState([]);
  const [loadingHistory, setLoadingHistory] = useState(true);

  useEffect(() => {
    if (defaultAmount && !amount) {
      setAmount(String(defaultAmount));
    }
  }, [defaultAmount]);

  useEffect(() => {
    if (embedded && onChange) {
      onChange({
        paymentMode,
        utrNumber,
        paymentDate,
        amount,
        remarks,
        screenshot,
      });
    }
  }, [embedded, paymentMode, utrNumber, paymentDate, amount, remarks, screenshot]);

  const fetchMyTransfers = async () => {
    try {
      setLoadingHistory(true);
      const res = await bankTransferService.getMyTransfers(paymentType);
      const list = res.data?.data || res.data || [];
      setExistingTransfers(Array.isArray(list) ? list : []);
    } catch {
      // ignore
    } finally {
      setLoadingHistory(false);
    }
  };

  useEffect(() => {
    fetchMyTransfers();
  }, [paymentType]);

  const handleCopy = (label, value) => {
    navigator.clipboard.writeText(value);
    setCopiedField(label);
    setTimeout(() => setCopiedField(null), 2000);
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const ext = (file.name.split('.').pop() || '').toLowerCase();
    if (!['pdf', 'jpg', 'jpeg', 'png', 'webp'].includes(ext)) {
      onError?.(`Unsupported file type (.${ext}). Please upload JPG, PNG, WEBP, or PDF.`);
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      onError?.('Screenshot file must be under 5MB.');
      return;
    }
    setScreenshot(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!utrNumber.trim() || !paymentDate || !amount || !screenshot) {
      onError?.('Please fill all payment details and upload the transaction screenshot.');
      return;
    }

    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('paymentType', paymentType);
      if (referenceId) formData.append('referenceId', referenceId);
      formData.append('paymentMode', paymentMode);
      formData.append('utrNumber', utrNumber.trim());
      formData.append('paymentDate', paymentDate);
      formData.append('amount', amount);
      if (remarks.trim()) formData.append('remarks', remarks.trim());
      formData.append('screenshot', screenshot);

      const res = await bankTransferService.submit(formData);
      const created = res.data?.data || res.data;

      setUtrNumber('');
      setRemarks('');
      setScreenshot(null);
      await fetchMyTransfers();
      onSuccess?.(created);
    } catch (err) {
      onError?.(err.response?.data?.message || err.message || 'Failed to submit bank transfer details.');
    } finally {
      setSubmitting(false);
    }
  };

  const latestTransfer = existingTransfers[0];

  return (
    <div className="space-y-6 text-left">
      {/* Bank Account Details Card */}
      <div className="bg-gradient-to-br from-blue-50 via-white to-indigo-50 border border-blue-200/70 rounded-2xl sm:rounded-3xl p-5 sm:p-6 shadow-sm">
        <div className="flex items-start gap-3 sm:gap-4 mb-4">
          <div className="p-2.5 sm:p-3 bg-blue-600 text-white rounded-xl sm:rounded-2xl shadow-md shrink-0">
            <Landmark className="w-5 h-5 sm:w-6 sm:h-6" />
          </div>
          <div>
            <h4 className="text-sm sm:text-base font-black text-gray-900">{title}</h4>
            <p className="text-xs text-gray-500 mt-0.5 leading-relaxed">{subtitle}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-white rounded-2xl p-4 border border-blue-100 text-xs">
          <div>
            <span className="block text-[10px] font-extrabold uppercase text-gray-400 tracking-wider">Account Name</span>
            <span className="font-bold text-gray-900 mt-0.5 block">{SEMI_BANK_DETAILS.accountName}</span>
          </div>
          <div>
            <span className="block text-[10px] font-extrabold uppercase text-gray-400 tracking-wider">Bank & Branch</span>
            <span className="font-bold text-gray-900 mt-0.5 block">
              {SEMI_BANK_DETAILS.bankName} ({SEMI_BANK_DETAILS.branch})
            </span>
          </div>
          <div className="flex items-center justify-between gap-2 bg-slate-50 px-3 py-2 rounded-xl border border-slate-200/70">
            <div>
              <span className="block text-[10px] font-extrabold uppercase text-gray-400 tracking-wider">Account Number</span>
              <span className="font-mono font-black text-gray-900 text-sm">{SEMI_BANK_DETAILS.accountNumber}</span>
            </div>
            <button
              type="button"
              onClick={() => handleCopy('acc', SEMI_BANK_DETAILS.accountNumber)}
              className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors cursor-pointer"
              title="Copy Account Number"
            >
              {copiedField === 'acc' ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
            </button>
          </div>
          <div className="flex items-center justify-between gap-2 bg-slate-50 px-3 py-2 rounded-xl border border-slate-200/70">
            <div>
              <span className="block text-[10px] font-extrabold uppercase text-gray-400 tracking-wider">IFSC Code</span>
              <span className="font-mono font-black text-gray-900 text-sm">{SEMI_BANK_DETAILS.ifscCode}</span>
            </div>
            <button
              type="button"
              onClick={() => handleCopy('ifsc', SEMI_BANK_DETAILS.ifscCode)}
              className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors cursor-pointer"
              title="Copy IFSC Code"
            >
              {copiedField === 'ifsc' ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </div>

      {/* Latest Submission Status Banner */}
      {!loadingHistory && latestTransfer && (
        <div
          className={`rounded-2xl p-4 sm:p-5 border flex items-start gap-3 text-xs ${
            latestTransfer.status === 'Verified'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
              : latestTransfer.status === 'Rejected'
              ? 'bg-rose-50 border-rose-200 text-rose-900'
              : 'bg-amber-50 border-amber-200 text-amber-900'
          }`}
        >
          {latestTransfer.status === 'Verified' ? (
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
          ) : latestTransfer.status === 'Rejected' ? (
            <XCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
          ) : (
            <Clock className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          )}
          <div className="space-y-1 flex-1">
            <div className="font-black uppercase tracking-wider text-[11px]">
              Latest Transfer Status: {latestTransfer.status}
            </div>
            <p className="font-medium">
              {latestTransfer.paymentMode} • UTR: <span className="font-mono font-bold">{latestTransfer.utrNumber}</span> • ₹
              {Number(latestTransfer.amount).toLocaleString('en-IN')}
            </p>
            {latestTransfer.status === 'Rejected' && latestTransfer.rejectionReason && (
              <p className="text-rose-700 font-bold">Reason: {latestTransfer.rejectionReason}</p>
            )}
          </div>
        </div>
      )}

      {/* Submission Form */}
      {(() => {
        const formContent = (
          <div className="bg-white border border-gray-200 rounded-2xl sm:rounded-3xl p-5 sm:p-6 space-y-4 shadow-sm">
            <h5 className="text-sm font-black text-gray-900">Transfer Details & Screenshot</h5>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-[11px] font-extrabold uppercase text-gray-500 tracking-wider mb-1.5">
              Payment Mode *
            </label>
            <select
              value={paymentMode}
              onChange={(e) => setPaymentMode(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs font-bold text-gray-900 focus:outline-none focus:bg-white focus:border-blue-500"
            >
              <option value="NEFT">NEFT</option>
              <option value="IMPS">IMPS</option>
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-extrabold uppercase text-gray-500 tracking-wider mb-1.5">
              UTR / Transaction Reference No. *
            </label>
            <input
              type="text"
              required
              placeholder="e.g. SBINR1202612030001"
              value={utrNumber}
              onChange={(e) => setUtrNumber(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs font-mono font-bold text-gray-900 focus:outline-none focus:bg-white focus:border-blue-500"
            />
          </div>

          <div>
            <label className="block text-[11px] font-extrabold uppercase text-gray-500 tracking-wider mb-1.5">
              Payment Date *
            </label>
            <input
              type="date"
              required
              value={paymentDate}
              onChange={(e) => setPaymentDate(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs font-bold text-gray-900 focus:outline-none focus:bg-white focus:border-blue-500"
            />
          </div>

          <div>
            <label className="block text-[11px] font-extrabold uppercase text-gray-500 tracking-wider mb-1.5">
              Amount Paid (₹) *
            </label>
            <input
              type="number"
              required
              min="1"
              placeholder="e.g. 250000"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs font-bold text-gray-900 focus:outline-none focus:bg-white focus:border-blue-500"
            />
          </div>
        </div>

        <div>
          <label className="block text-[11px] font-extrabold uppercase text-gray-500 tracking-wider mb-1.5">
            Remarks (Optional)
          </label>
          <input
            type="text"
            placeholder="Any additional note for the admin"
            value={remarks}
            onChange={(e) => setRemarks(e.target.value)}
            className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs font-medium text-gray-900 focus:outline-none focus:bg-white focus:border-blue-500"
          />
        </div>

        {/* Screenshot Upload */}
        <div>
          <label className="block text-[11px] font-extrabold uppercase text-gray-500 tracking-wider mb-1.5">
            Payment Screenshot (JPG, PNG, PDF - Max 5MB) *
          </label>
          {screenshot ? (
            <div className="flex items-center justify-between p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs">
              <div className="flex items-center gap-2 truncate">
                <FileCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                <span className="font-bold text-emerald-900 truncate">{screenshot.name}</span>
              </div>
              <button
                type="button"
                onClick={() => setScreenshot(null)}
                className="p-1 text-rose-600 hover:bg-rose-100 rounded-lg cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <label className="flex flex-col items-center justify-center p-5 border-2 border-dashed border-gray-300 rounded-2xl bg-gray-50/70 hover:bg-blue-50/40 hover:border-blue-400 transition-colors cursor-pointer">
              <UploadCloud className="w-7 h-7 text-blue-600 mb-1.5" />
              <span className="text-xs font-bold text-gray-700">Click to upload payment screenshot</span>
              <span className="text-[10px] text-gray-400 mt-0.5">PNG, JPG, WEBP or PDF up to 5MB</span>
              <input
                type="file"
                accept=".png,.jpg,.jpeg,.webp,.pdf"
                onChange={handleFileChange}
                className="hidden"
              />
            </label>
          )}
        </div>

        {!embedded && (
          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3.5 px-6 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs sm:text-sm uppercase tracking-wider rounded-xl shadow-md transition-all flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer"
          >
            {submitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Submitting for Verification...
              </>
            ) : (
              'Submit Payment Details'
            )}
          </button>
        )}
          </div>
        );
        return embedded ? formContent : <form onSubmit={handleSubmit}>{formContent}</form>;
      })()}
    </div>
  );
};

export default BankTransferPayment;
