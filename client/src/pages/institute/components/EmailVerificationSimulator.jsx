import { Mail } from 'lucide-react';

const getLoginUrl = () => {
  const base = import.meta.env.BASE_URL || '/';
  const cleanBase = base.endsWith('/') ? base.slice(0, -1) : base;
  return `${window.location.origin}${cleanBase}/institute/login`;
};

const EmailVerificationSimulator = ({ user }) => {
  return (
    <div className="max-w-xl mx-auto w-full space-y-5 sm:space-y-6 text-left animate-in fade-in duration-200">
      <div className="bg-white border border-gray-200/80 rounded-2xl sm:rounded-3xl p-5 sm:p-10 shadow-xl text-center space-y-5 sm:space-y-6">
        <div className="mx-auto w-16 h-16 bg-blue-50 rounded-2xl flex items-center justify-center shadow-inner border border-blue-100">
          <Mail className="w-8 h-8 text-blue-600 animate-bounce" />
        </div>

        <div className="space-y-2">
          <span className="text-[10px] font-black uppercase text-blue-600 tracking-wider">Awaiting Verification</span>
          <h2 className="text-2xl font-extrabold text-gray-900">Verify your Email</h2>
          <p className="text-sm text-gray-500 font-semibold leading-relaxed">
            We have reserved your institutional credentials for <span className="text-gray-900 font-bold">{user?.email || 'your registered email'}</span>.
          </p>
        </div>

        <div className="bg-blue-50/50 border border-blue-100/80 rounded-2xl p-6 text-xs text-blue-900 font-bold leading-relaxed space-y-4">
          <span className="text-[10px] uppercase font-black tracking-wider text-blue-600 block">Next Steps</span>
          <p className="text-left leading-relaxed text-blue-800 font-medium">
            Please check your inbox for a verification email. Click the verify button in that email. Once verified, you can proceed to the login page: <a href={getLoginUrl()} target="_blank" rel="noopener noreferrer" className="text-blue-600 underline font-bold break-all hover:text-blue-700">{getLoginUrl()}</a>
          </p>
        </div>

        <div className="text-[10px] text-gray-400 border-t border-gray-100 pt-4 leading-relaxed font-semibold">
          Society for Emergency Medicine India (SEMI) Academic Board Office
        </div>
      </div>
    </div>
  );
};

export default EmailVerificationSimulator;