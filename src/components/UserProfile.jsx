import React from 'react';

export const UserProfile = () => {
    const { userName, userEmail, userAvatar, logoutUrl } = window.AcroCRMData || {};
    
    return (
        <div className="flex items-center gap-3">
            <div className="flex items-center gap-3 md:gap-4 bg-white dark:bg-slate-900 px-3 md:px-4 py-2 rounded-2xl border border-slate-200 dark:border-slate-800 transition-all group shadow-sm">
                <div className="text-right hidden sm:block">
                    <p className="text-[13px] font-black text-slate-700 dark:text-white leading-tight">
                        {userName || 'Desenvolvedor'}
                    </p>
                    <p className="text-[10px] text-slate-400 dark:text-slate-500 font-bold uppercase tracking-wider">
                        {userEmail || 'AcroCRM IT'}
                    </p>
                </div>
                <div className="relative shrink-0">
                    <img 
                        src={userAvatar || 'https://www.gravatar.com/avatar/00000000000000000000000000000000?d=mp&f=y'} 
                        alt={userName} 
                        className="w-9 h-9 md:w-10 md:h-10 rounded-xl object-cover ring-2 ring-slate-200 dark:ring-white/10 shadow-lg" 
                    />
                    <div className="absolute -bottom-1 -right-1 w-3 h-3 bg-emerald-500 border-2 border-white dark:border-slate-950 rounded-full shadow-sm"></div>
                </div>
            </div>

            <a 
                href={logoutUrl} 
                className="flex items-center justify-center w-10 h-10 md:w-12 md:h-12 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-400 dark:text-slate-500 hover:bg-red-50 dark:hover:bg-red-900/20 hover:text-red-600 dark:hover:text-red-400 hover:border-red-100 dark:hover:border-red-900/30 transition-all duration-300 shadow-sm group"
                title="Sair do Sistema"
            >
                <svg className="w-5 h-5 md:w-6 md:h-6 group-hover:scale-110 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                </svg>
            </a>
        </div>
    );
};
