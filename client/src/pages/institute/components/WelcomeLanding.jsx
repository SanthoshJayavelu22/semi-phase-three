import { Building2, Plus, ArrowRight, Lock, UserCheck, GraduationCap } from 'lucide-react';

const WelcomeLanding = ({ setCurrentStep }) => {
  return (
    <div className="text-center py-8 sm:py-12 px-4 sm:px-8 bg-white rounded-2xl sm:rounded-3xl shadow-xl border border-gray-100 max-w-4xl mx-auto w-full">
      {/* Icon Badge */}
      <div className="bg-blue-50 w-16 h-16 sm:w-20 sm:h-20 rounded-2xl sm:rounded-3xl flex items-center justify-center mx-auto mb-4 sm:mb-6 text-blue-600 shadow-inner">
        <Building2 className="w-8 h-8 sm:w-10 sm:h-10" />
      </div>

      {/* Pill Badge */}
      <span className="inline-block text-[10px] sm:text-xs uppercase font-extrabold tracking-widest text-blue-700 bg-blue-100/70 px-3.5 py-1 sm:px-4 sm:py-1.5 rounded-full border border-blue-200/50">
        Official CCTEM Training Program & Institution Portal
      </span>

      {/* Heading */}
      <h2 className="text-2xl sm:text-4xl font-extrabold text-gray-900 mt-4 sm:mt-6 tracking-tight leading-tight">
        Apply for CCTEM
      </h2>

      {/* Subheading / Description */}
      <p className="text-sm sm:text-base text-gray-600 max-w-2xl mx-auto mt-3 sm:mt-4 leading-relaxed font-normal">
        SEMI online portal for healthcare institutions to apply for SEMI CCTEM training program and student management
      </p>

      {/* Action Cards for New & Existing Institutions */}
      <div className="mt-8 sm:mt-10 grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6 text-left max-w-3xl mx-auto">
        {/* New Institution Card */}
        <div className="p-5 sm:p-6 rounded-2xl border-2 border-blue-100 bg-gradient-to-b from-blue-50/40 to-white hover:border-blue-300 transition-all shadow-sm hover:shadow-md flex flex-col justify-between group">
          <div>
            <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center mb-3.5 shadow-md shadow-blue-500/20">
              <Plus className="w-5 h-5" />
            </div>
            <h3 className="text-base sm:text-lg font-black text-gray-900 tracking-tight">
              New institution application
            </h3>
            <p className="text-xs sm:text-sm text-gray-600 mt-1.5 leading-relaxed">
              Sign up and create a profile for applying CCTEM for your institution.
            </p>
          </div>
          <button 
            type="button"
            onClick={() => setCurrentStep('register')}
            className="mt-5 w-full py-3.5 px-4 bg-blue-600 text-white font-bold rounded-xl shadow-md hover:bg-blue-700 transition-all duration-200 flex items-center justify-center gap-2 text-xs sm:text-sm uppercase tracking-wider cursor-pointer active:scale-[0.98]"
          >
            Start New Application
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </button>
        </div>

        {/* Existing Institution Card */}
        <div className="p-5 sm:p-6 rounded-2xl border border-gray-200 bg-white hover:border-gray-300 transition-all shadow-sm hover:shadow-md flex flex-col justify-between group">
          <div>
            <div className="w-10 h-10 rounded-xl bg-slate-100 text-gray-700 flex items-center justify-center mb-3.5 border border-gray-200">
              <Lock className="w-5 h-5 text-gray-600" />
            </div>
            <h3 className="text-base sm:text-lg font-black text-gray-900 tracking-tight">
              Existing institution
            </h3>
            <p className="text-xs sm:text-sm text-gray-600 mt-1.5 leading-relaxed">
              Institutions already running CCTM - Login here for your student and exam management.
            </p>
          </div>
          <button 
            type="button"
            onClick={() => setCurrentStep('login')}
            className="mt-5 w-full py-3.5 px-4 bg-gray-50 text-gray-800 border border-gray-300 font-bold rounded-xl hover:bg-gray-100 hover:border-gray-400 transition-all duration-200 flex items-center justify-center gap-2 text-xs sm:text-sm uppercase tracking-wider cursor-pointer active:scale-[0.98]"
          >
            <Lock className="w-4 h-4 text-gray-500" />
            Login to Portal
          </button>
        </div>
      </div>

      {/* Portal Stats Section */}
      <div className="mt-12 sm:mt-16 pt-8 sm:pt-12 border-t border-gray-100 grid grid-cols-1 sm:grid-cols-3 gap-6 sm:gap-8 text-center">
        <div className="px-2">
          <h4 className="text-2xl sm:text-4xl font-black text-blue-600 tracking-tight">480+</h4>
          <p className="text-xs font-bold text-gray-500 mt-1 uppercase tracking-wider">Registered Institutions</p>
        </div>
        <div className="border-y sm:border-y-0 sm:border-x border-gray-100 py-4 sm:py-0 px-2">
          <h4 className="text-2xl sm:text-4xl font-black text-blue-600 tracking-tight">1,200+</h4>
          <p className="text-xs font-bold text-gray-500 mt-1 uppercase tracking-wider">Active Batches</p>
        </div>
        <div className="px-2">
          <h4 className="text-2xl sm:text-4xl font-black text-blue-600 tracking-tight">10k+</h4>
          <p className="text-xs font-bold text-gray-500 mt-1 uppercase tracking-wider">CCTEM Candidates</p>
        </div>
      </div>
    </div>
  );
};

export default WelcomeLanding;
