import { useState, useEffect } from 'react';
import {
  CheckCircle2,
  XCircle,
  Clock,
  ExternalLink,
  Landmark,
  RefreshCw,
} from 'lucide-react';
import bankTransferService from '../../../api/bankTransfer';
import Toast from '../../../Components/Toast';

const AcademyBankTransfers = () => {
  const [transfers, setTransfers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('Pending');
  const [toast, setToast] = useState(null);
  const [rejectingId, setRejectingId] = useState(null);
  const [rejectionReason, setRejectionReason] = useState('');

  const fetchTransfers = async () => {
    try {
      setLoading(true);
      const res = await bankTransferService.listAll({ status: statusFilter });
      const list = res.data?.data || res.data || [];
      setTransfers(Array.isArray(list) ? list : []);
    } catch (err) {
      setToast({ message: err.response?.data?.message || 'Failed to load bank transfers', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTransfers();
  }, [statusFilter]);

  const handleVerify = async (id, status) => {
    if (status === 'Rejected' && !rejectionReason.trim()) {
      setToast({ message: 'Please enter a rejection reason.', type: 'error' });
      return;
    }
    try {
      await bankTransferService.verify(id, {
        status,
        rejectionReason: status === 'Rejected' ? rejectionReason.trim() : undefined,
      });
      setToast({ message: `Payment ${status.toLowerCase()} successfully.`, type: 'success' });
      setRejectingId(null);
      setRejectionReason('');
      fetchTransfers();
    } catch (err) {
      setToast({ message: err.response?.data?.message || 'Verification failed', type: 'error' });
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 sm:p-6 space-y-5">
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-blue-50 text-blue-600 rounded-xl">
            <Landmark className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-black text-slate-900">Bank Transfer Verifications (NEFT / IMPS)</h3>
            <p className="text-xs text-slate-500">Review uploaded payment screenshots and UTR details</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {['Pending', 'Verified', 'Rejected', 'All'].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                statusFilter === st
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {st}
            </button>
          ))}
          <button
            type="button"
            onClick={fetchTransfers}
            className="p-2 bg-slate-100 hover:bg-slate-200 rounded-xl text-slate-600 cursor-pointer"
            title="Refresh"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {loading ? (
        <div className="py-10 text-center text-xs font-bold text-slate-400">Loading bank transfers...</div>
      ) : transfers.length === 0 ? (
        <div className="py-10 text-center text-xs font-bold text-slate-400">
          No {statusFilter.toLowerCase()} bank transfers found.
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-[10px] font-black uppercase text-slate-500 tracking-wider">
                <th className="py-3 px-4">Institute / User</th>
                <th className="py-3 px-4">Type</th>
                <th className="py-3 px-4">Mode & UTR</th>
                <th className="py-3 px-4">Amount & Date</th>
                <th className="py-3 px-4">Screenshot</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {transfers.map((t) => (
                <tr key={t._id} className="hover:bg-slate-50/70">
                  <td className="py-3 px-4">
                    <div className="font-bold text-slate-900">
                      {t.institute?.orgName || t.submittedBy?.name || 'N/A'}
                    </div>
                    <div className="text-[11px] text-slate-500">
                      {t.institute?.emailAddress || t.submittedBy?.email}
                    </div>
                  </td>
                  <td className="py-3 px-4 font-bold text-slate-700 capitalize">
                    {t.paymentType?.replace(/_/g, ' ')}
                  </td>
                  <td className="py-3 px-4">
                    <span className="px-2 py-0.5 bg-blue-50 text-blue-700 rounded font-black text-[10px] mr-1.5">
                      {t.paymentMode}
                    </span>
                    <span className="font-mono font-bold text-slate-800">{t.utrNumber}</span>
                  </td>
                  <td className="py-3 px-4">
                    <div className="font-black text-slate-900">₹{Number(t.amount).toLocaleString('en-IN')}</div>
                    <div className="text-[11px] text-slate-500">
                      {t.paymentDate ? new Date(t.paymentDate).toLocaleDateString('en-IN') : ''}
                    </div>
                  </td>
                  <td className="py-3 px-4">
                    <a
                      href={t.screenshotUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-blue-600 hover:underline font-bold"
                    >
                      View <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </td>
                  <td className="py-3 px-4">
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase ${
                        t.status === 'Verified'
                          ? 'bg-emerald-50 text-emerald-700'
                          : t.status === 'Rejected'
                          ? 'bg-rose-50 text-rose-700'
                          : 'bg-amber-50 text-amber-700'
                      }`}
                    >
                      {t.status === 'Verified' ? (
                        <CheckCircle2 className="w-3 h-3" />
                      ) : t.status === 'Rejected' ? (
                        <XCircle className="w-3 h-3" />
                      ) : (
                        <Clock className="w-3 h-3" />
                      )}
                      {t.status}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right">
                    {t.status === 'Pending' && (
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => handleVerify(t._id, 'Verified')}
                          className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-lg text-[11px] cursor-pointer"
                        >
                          Verify
                        </button>
                        <button
                          type="button"
                          onClick={() => setRejectingId(t._id)}
                          className="px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold rounded-lg text-[11px] cursor-pointer"
                        >
                          Reject
                        </button>
                      </div>
                    )}
                    {rejectingId === t._id && (
                      <div className="mt-2 flex items-center gap-2 justify-end">
                        <input
                          type="text"
                          placeholder="Rejection reason..."
                          value={rejectionReason}
                          onChange={(e) => setRejectionReason(e.target.value)}
                          className="px-2.5 py-1 border border-slate-300 rounded-lg text-xs"
                        />
                        <button
                          type="button"
                          onClick={() => handleVerify(t._id, 'Rejected')}
                          className="px-2.5 py-1 bg-rose-600 text-white rounded-lg text-xs font-bold cursor-pointer"
                        >
                          Confirm
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default AcademyBankTransfers;
