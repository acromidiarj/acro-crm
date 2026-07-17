import React from 'react';

export const UserProfile = () => {
    const { userName, userEmail, userAvatar, logoutUrl } = window.AcroCRMData || {};
    
    return (
        <div className="flex items-center justify-between gap-3 w-full min-w-0 bg-slate-50 dark:bg-slate-950 px-3 py-2 rounded-2xl border border-slate-100 dark:border-slate-850 dark:border-slate-800 shadow-sm">
            <div className="flex items-center gap-2.5 min-w-0 flex-1">
                {/* Avatar à esquerda */}
                <div className="relative shrink-0">
                    <img 
                        src={userAvatar || 'https://www.gravatar.com/avatar/00000000000000000000000000000000?d=mp&f=y'} 
                        alt={userName} 
                        className="w-9 h-9 rounded-xl object-cover ring-2 ring-slate-200 dark:ring-white/10 shadow-lg" 
                    />
                    <div className="absolute -bottom-1 -right-1 w-2.5 h-2.5 bg-emerald-500 border-2 border-white dark:border-slate-950 rounded-full shadow-sm"></div>
                </div>
                {/* Nome/Email à esquerda com truncamento */}
                <div className="text-left min-w-0 flex-1">
                    <p className="text-[12px] font-black text-slate-700 dark:text-white leading-tight truncate">
                        {userName || 'Consultor'}
                    </p>
                    <p className="text-[9px] text-slate-400 dark:text-slate-500 font-bold uppercase tracking-wider truncate" title={userEmail}>
                        {userEmail || 'AcroCRM'}
                    </p>
                </div>
            </div>

            {/* Botão de Logout à direita */}
            <a 
                href={logoutUrl} 
                className="flex items-center justify-center w-8 h-8 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-400 dark:text-slate-500 hover:bg-red-50 dark:hover:bg-red-900/20 hover:text-red-600 dark:hover:text-red-400 hover:border-red-100 dark:hover:border-red-900/30 transition-all duration-300 shadow-sm shrink-0 group"
                title="Sair do Sistema"
            >
                <svg className="w-4 h-4 group-hover:scale-110 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                </svg>
            </a>
        </div>
    );
};
