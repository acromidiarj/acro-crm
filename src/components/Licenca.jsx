import React, { useState } from 'react';

export const Licenca = () => {
    const [key, setKey] = useState(window.AcroCRMData?.license?.key || '');
    const [isSaving, setIsSaving] = useState(false);
    const [message, setMessage] = useState({ text: '', type: '' });

    const handleActivate = () => {
        if (!key.trim()) return;
        setIsSaving(true);
        setMessage({ text: '', type: '' });

        fetch(`${window.AcroCRMData.apiUrl}/license`, {
            method: 'POST',
            headers: { 
                'X-WP-Nonce': window.AcroCRMData.nonce, 
                'Content-Type': 'application/json' 
            },
            body: JSON.stringify({ license_key: key })
        })
        .then(r => r.json())
        .then(data => {
            if (data.success) {
                setMessage({ text: 'Licença ativada com sucesso! Reiniciando...', type: 'success' });
                setTimeout(() => window.location.reload(), 1500);
            } else {
                setMessage({ text: 'Chave inválida. Verifique seus dados na Acromidia.', type: 'error' });
            }
            setIsSaving(false);
        }).catch(() => {
            setMessage({ text: 'Erro de conexão.', type: 'error' });
            setIsSaving(false);
        });
    };

    const handleRevoke = () => {
        if (!confirm('Revogar acesso deste domínio?')) return;
        setIsSaving(true);
        
        fetch(`${window.AcroCRMData.apiUrl}/license`, {
            method: 'DELETE',
            headers: { 'X-WP-Nonce': window.AcroCRMData.nonce }
        })
        .then(r => r.json())
        .then(() => {
            setMessage({ text: 'Acesso revogado.', type: 'success' });
            setTimeout(() => window.location.reload(), 1500);
        })
        .catch(() => {
            setMessage({ text: 'Erro ao revogar.', type: 'error' });
            setIsSaving(false);
        });
    };

    const isActive = window.AcroCRMData?.license?.active;

    return (
        <div className="w-full flex flex-col">
            <header className="w-full flex flex-col md:flex-row justify-between items-start md:items-center gap-6 shrink-0 mb-6">
                <div className="flex items-center gap-4 sm:gap-5">
                    <div className="w-12 h-12 md:w-16 md:h-16 bg-indigo-600 dark:bg-slate-900 rounded-[18px] md:rounded-[24px] flex items-center justify-center shadow-2xl ring-4 md:ring-8 ring-slate-50 dark:ring-slate-800 shrink-0">
                        <svg className="w-6 h-6 md:w-8 md:h-8 text-white dark:text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" /></svg>
                    </div>
                    <div>
                        <h1 className="text-[28px] md:text-[32px] font-extrabold text-slate-900 dark:text-white tracking-[-0.02em] leading-tight">Licença</h1>
                        <p className="text-indigo-500 text-[9px] md:text-[10px] font-black uppercase tracking-[0.2em] mt-1">Gestão de Ativação AcroLicense</p>
                    </div>
                </div>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
                <div className={`p-8 rounded-[40px] border flex flex-col justify-center ${isActive ? 'bg-emerald-600 text-white' : 'bg-rose-500 text-white'}`}>
                    <p className="text-[10px] font-black uppercase mb-2 opacity-60">Status</p>
                    <p className="text-2xl font-extrabold">{isActive ? 'Ativa' : 'Inativa'}</p>
                </div>
                <div className="bg-white dark:bg-slate-900 p-8 rounded-[40px] border border-slate-200 dark:border-slate-800 flex flex-col justify-center">
                    <p className="text-[10px] font-black text-slate-400 uppercase mb-2">Plano</p>
                    <p className="text-xl font-extrabold text-slate-900 dark:text-white">{window.AcroCRMData?.license?.type || 'AcroCRM Enterprise'}</p>
                </div>
                <div className="bg-indigo-600 p-8 rounded-[40px] text-white flex flex-col justify-center">
                    <p className="text-[10px] font-black uppercase mb-2 opacity-60">Domínio</p>
                    <p className="text-lg font-extrabold truncate">{window.location.hostname}</p>
                </div>
            </div>

            <div className="max-w-2xl bg-white dark:bg-slate-900 rounded-[40px] border border-slate-200 dark:border-slate-800 p-10">
                <h3 className="text-xl font-black text-slate-800 dark:text-white mb-6">Chave de Ativação</h3>
                <input 
                    type="text" value={key} onChange={e => setKey(e.target.value.toUpperCase())} placeholder="XXXX-XXXX-XXXX-XXXX" readOnly={isActive}
                    className={`w-full p-5 rounded-2xl text-center text-lg md:text-xl font-black tracking-widest outline-none border-2 transition-all ${
                        isActive 
                        ? 'bg-slate-100 dark:bg-slate-800 text-slate-400 border-transparent cursor-not-allowed' 
                        : 'bg-white dark:bg-slate-950 text-slate-900 dark:text-white border-slate-200 dark:border-slate-700 focus:border-indigo-500'
                    }`}
                />
                
                {message.text && (
                    <div className={`mt-6 p-4 rounded-xl text-center text-[11px] font-black uppercase ${message.type === 'success' ? 'bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400' : 'bg-rose-50 dark:bg-rose-500/10 text-rose-600 dark:text-rose-400'}`}>
                        {message.text}
                    </div>
                )}

                <div className="flex gap-4 mt-8">
                    <button 
                        onClick={isActive ? handleRevoke : handleActivate} 
                        disabled={isSaving || (!key && !isActive)} 
                        className={`flex-1 py-5 rounded-2xl font-black uppercase text-[11px] transition-all shadow-xl disabled:opacity-50 disabled:cursor-not-allowed ${
                            isActive 
                            ? 'bg-white dark:bg-slate-800 text-rose-500 border border-rose-100 dark:border-rose-900' 
                            : 'bg-indigo-600 text-white hover:bg-indigo-700'
                        }`}
                    >
                        {isSaving ? 'PROCESSANDO...' : (isActive ? 'REVOGAR ACESSO' : 'ATIVAR AGORA')}
                    </button>
                    <a href="https://acromidia.com" target="_blank" className="px-10 py-5 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-500 font-black uppercase text-[11px] flex items-center hover:bg-slate-200 dark:hover:bg-slate-700 transition-all">SUPORTE</a>
                </div>
            </div>
        </div>
    );
};
