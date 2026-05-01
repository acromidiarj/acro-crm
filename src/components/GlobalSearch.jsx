import React, { useState, useEffect, useRef } from 'react';

export const GlobalSearch = ({ isOpen, onClose }) => {
    const [query, setQuery] = useState('');
    const [leads, setLeads] = useState([]);
    const [results, setResults] = useState([]);
    const [selectedIndex, setSelectedIndex] = useState(0);
    const inputRef = useRef(null);

    useEffect(() => {
        if (isOpen) {
            inputRef.current?.focus();
            loadLeads();
            setQuery('');
        }
    }, [isOpen]);

    const loadLeads = async () => {
        try {
            const res = await fetch(`${window.AcroCRMData.apiUrl}/leads`, {
                headers: { 'X-WP-Nonce': window.AcroCRMData.nonce }
            });
            const data = await res.json();
            // Flatten leads from funnel categories
            let allLeads = [];
            Object.values(data).forEach(funnel => {
                if (typeof funnel === 'object' && funnel !== null) {
                    Object.values(funnel).forEach(statusGroup => {
                        if (Array.isArray(statusGroup)) {
                            allLeads = [...allLeads, ...statusGroup];
                        }
                    });
                }
            });
            setLeads(allLeads);
        } catch (e) {}
    };

    useEffect(() => {
        if (!query.trim()) {
            setResults([]);
            return;
        }
        const filtered = leads.filter(l => 
            l.name?.toLowerCase().includes(query.toLowerCase()) ||
            l.company?.toLowerCase().includes(query.toLowerCase()) ||
            l.email?.toLowerCase().includes(query.toLowerCase())
        ).slice(0, 8);
        setResults(filtered);
        setSelectedIndex(0);
    }, [query, leads]);

    const handleKeyDown = (e) => {
        if (e.key === 'ArrowDown') {
            e.preventDefault();
            setSelectedIndex(prev => (prev < results.length - 1 ? prev + 1 : prev));
        } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            setSelectedIndex(prev => (prev > 0 ? prev - 1 : prev));
        } else if (e.key === 'Enter' && results[selectedIndex]) {
            e.preventDefault();
            handleSelect(results[selectedIndex]);
        } else if (e.key === 'Escape') {
            onClose();
        }
    };

    const handleSelect = (lead) => {
        window.dispatchEvent(new CustomEvent('acrocrm-view-lead', { detail: { lead } }));
        onClose();
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[11000] flex items-start justify-center pt-[15vh] px-4 bg-slate-900/60 backdrop-blur-md animate-in fade-in duration-300">
            <div className="w-full max-w-2xl bg-white dark:bg-slate-900 rounded-[35px] border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden" onKeyDown={handleKeyDown}>
                <div className="flex items-center gap-4 p-6 border-b border-slate-100 dark:border-slate-800">
                    <svg className="w-6 h-6 text-indigo-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                    </svg>
                    <input 
                        ref={inputRef}
                        type="text" 
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder="Buscar lead, empresa ou e-mail..." 
                        className="w-full bg-transparent border-none outline-none text-xl font-bold text-slate-800 dark:text-white placeholder:text-slate-400"
                        style={{boxShadow: 'none'}}
                    />
                    <div className="px-3 py-1.5 bg-slate-100 dark:bg-slate-800 rounded-lg text-[10px] font-black text-slate-400 uppercase tracking-widest shadow-sm">ESC</div>
                </div>

                <div className="max-h-[400px] overflow-y-auto custom-scrollbar p-2">
                    {query.trim() === '' ? (
                        <div className="p-10 text-center">
                            <p className="text-sm font-bold text-slate-400 uppercase tracking-widest">Digite algo para começar...</p>
                        </div>
                    ) : results.length > 0 ? (
                        results.map((r, idx) => (
                            <div 
                                key={r.id}
                                onClick={() => handleSelect(r)}
                                onMouseEnter={() => setSelectedIndex(idx)}
                                className={`flex items-center justify-between p-4 rounded-2xl cursor-pointer transition-all ${selectedIndex === idx ? 'bg-indigo-600 text-white shadow-lg' : 'hover:bg-slate-50 dark:hover:bg-slate-800/50'}`}
                            >
                                <div className="flex items-center gap-4">
                                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-black text-xs ${selectedIndex === idx ? 'bg-white/20 text-white' : 'bg-indigo-50 dark:bg-indigo-500/10 text-indigo-500'}`}>
                                        {r.name?.charAt(0).toUpperCase()}
                                    </div>
                                    <div>
                                        <h4 className={`text-sm font-bold ${selectedIndex === idx ? 'text-white' : 'text-slate-800 dark:text-white'}`}>{r.name}</h4>
                                        <p className={`text-[10px] font-bold uppercase tracking-wider ${selectedIndex === idx ? 'text-indigo-100' : 'text-slate-400'}`}>{r.company || 'Sem Empresa'}</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-3">
                                    <span className={`text-[9px] font-black uppercase px-2 py-1 rounded-full ${selectedIndex === idx ? 'bg-white/20 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-400'}`}>
                                        {r.status_slug?.replace('_', ' ')}
                                    </span>
                                    {selectedIndex === idx && <span className="text-[10px] font-black uppercase tracking-widest">ENTER</span>}
                                </div>
                            </div>
                        ))
                    ) : (
                        <div className="p-10 text-center">
                            <p className="text-sm font-bold text-slate-400 uppercase tracking-widest">Nenhum resultado encontrado.</p>
                        </div>
                    )}
                </div>

                <div className="p-4 bg-slate-50 dark:bg-slate-900/50 border-t border-slate-100 dark:border-slate-800 flex justify-between items-center">
                    <div className="flex gap-4">
                        <div className="flex items-center gap-2">
                            <div className="w-5 h-5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded flex items-center justify-center shadow-sm">
                                <svg className="w-3 h-3 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path d="M19 14l-7 7m0 0l-7-7m7 7V3" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" /></svg>
                            </div>
                            <div className="w-5 h-5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded flex items-center justify-center shadow-sm">
                                <svg className="w-3 h-3 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path d="M5 10l7-7m0 0l7 7m-7-7v18" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" /></svg>
                            </div>
                            <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Navegar</span>
                        </div>
                    </div>
                    <div className="flex items-center gap-2">
                        <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Command Center AcroCRM</span>
                    </div>
                </div>
            </div>
        </div>
    );
};
