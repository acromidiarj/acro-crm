import React, { useState, useEffect } from 'react';

export const AgendaPopup = () => {
    const [reminders, setReminders] = useState([]);
    const { apiUrl, nonce } = window.AcroCRMData || {};

    const fetchReminders = async () => {
        try {
            const res = await fetch(`${apiUrl}/reminders`, {
                headers: { 'X-WP-Nonce': nonce }
            });
            const data = await res.json();
            if (Array.isArray(data)) {
                // Toca som se houver novos lembretes
                if (data.length > reminders.length) {
                    if (window.playNotificationSound) window.playNotificationSound();
                }
                setReminders(data);
            }
        } catch (e) {
            console.error('Erro ao buscar lembretes', e);
        }
    };

    useEffect(() => {
        fetchReminders();
        const interval = setInterval(fetchReminders, 60000); // Check every minute
        return () => clearInterval(interval);
    }, []);

    const markAsDone = async (id) => {
        try {
            await fetch(`${apiUrl}/reminders/${id}/status`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'X-WP-Nonce': nonce
                },
                body: JSON.stringify({ status: 'done' })
            });
            setReminders(prev => prev.filter(r => r.id !== id));
        } catch (e) {
            console.error('Erro ao concluir lembrete', e);
        }
    };

    if (reminders.length === 0) return null;

    return (
        <div className="fixed bottom-24 right-6 z-[9999] flex flex-col gap-3 max-w-xs w-full animate-in slide-in-from-right-4 duration-500">
            {reminders.map(r => (
                <div 
                    key={r.id} 
                    onClick={() => window.dispatchEvent(new CustomEvent('acrocrm-open-lead', { detail: { lead: { id: r.client_id, name: r.name } } }))}
                    className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 rounded-2xl shadow-2xl backdrop-blur-xl cursor-pointer hover:ring-2 hover:ring-indigo-500 transition-all group"
                >
                    <div className="flex items-start justify-between gap-3">
                        <div className="bg-indigo-500/10 p-2 rounded-xl group-hover:bg-indigo-500 transition-colors">
                            <svg className="w-5 h-5 text-indigo-500 group-hover:text-white transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                        </div>
                        <button 
                            onClick={(e) => { e.stopPropagation(); markAsDone(r.id); }} 
                            className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1"
                        >
                            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </button>
                    </div>
                    <div className="mt-3">
                        <p className="text-[10px] font-black uppercase tracking-widest text-indigo-500 mb-1">Agenda: {new Date(r.remind_at).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</p>
                        <h4 className="text-sm font-bold text-slate-800 dark:text-white group-hover:text-indigo-500 transition-colors">{r.name}</h4>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-2 font-medium">{r.text_desc}</p>
                    </div>
                </div>
            ))}
        </div>
    );
};
