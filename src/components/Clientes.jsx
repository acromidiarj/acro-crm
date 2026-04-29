import React, { useState, useEffect } from 'react';
import { EditProfileModal } from './EditProfileModal';
import { NewClientModal } from './NewClientModal';
import { ScheduleModal } from './ScheduleModal';

const STATUS_MAP = {
  'lead_captado':      { label: 'Lead Captado', color: 'bg-indigo-50 text-indigo-600 border-indigo-100' },
  'contato_realizado': { label: 'Contato Realizado', color: 'bg-blue-50 text-blue-600 border-blue-100' },
  'qualificado':       { label: 'Qualificado', color: 'bg-emerald-50 text-emerald-600 border-emerald-100' },
  'proposta_enviada':  { label: 'Proposta Enviada', color: 'bg-amber-50 text-amber-600 border-amber-100' },
  'reuniao_demo':      { label: 'Reunião/Demo', color: 'bg-orange-50 text-orange-600 border-orange-100' },
  'em_negociacao':     { label: 'Em Negociação', color: 'bg-fuchsia-50 text-fuchsia-600 border-fuchsia-100' },
  'contrato_aceito':   { label: 'Contrato Aceito', color: 'bg-emerald-500 text-white border-emerald-500' },
  'desenvolvimento':   { label: 'Em Desenvolvimento', color: 'bg-cyan-50 text-cyan-600 border-cyan-100' },
  'projeto_entregue':  { label: 'Projeto Entregue', color: 'bg-slate-900 text-white border-slate-900' },
  'perdido':           { label: 'Perdido', color: 'bg-rose-50 text-rose-600 border-rose-100' },
};

export const Clientes = ({ openModal, refreshTrigger, triggerRefresh }) => {
    const [clients, setClients] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedClient, setSelectedClient] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [totalItems, setTotalItems] = useState(0);
    const [isEditProfileOpen, setIsEditProfileOpen] = useState(false);
    const [isNewClientOpen, setIsNewClientOpen] = useState(false);
    const perPage = 10;

    const fetchClients = () => {
        if(typeof window.AcroCRMData === 'undefined') { setLoading(false); return; }
        setLoading(true);
        const endpoint = `${window.AcroCRMData.apiUrl}/clients?page=${page}&per_page=${perPage}&search=${searchTerm}`;
        
        fetch(endpoint, {
            headers: { 'X-WP-Nonce': window.AcroCRMData.nonce }
        })
        .then(r => r.json())
        .then(data => {
            if (data && data.clients) {
                setClients(data.clients);
                setTotalPages(data.total_pages || 1);
                setTotalItems(data.total || 0);
            }
            setLoading(false);
        }).catch(() => setLoading(false));
    };

    useEffect(() => {
        const timer = setTimeout(fetchClients, searchTerm ? 400 : 0);
        return () => clearTimeout(timer);
    }, [page, searchTerm, refreshTrigger]);

    const handleExport = () => {
        window.open(`${window.AcroCRMData.apiUrl}/clients/export?_wpnonce=${window.AcroCRMData.nonce}`, '_blank');
    };

    const formatCurrency = (val) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val);

    return (
        <div className="w-full flex flex-col">
            <header className="mb-10 w-full flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6">
                <div className="flex items-center gap-5">
                    <div className="w-16 h-16 bg-slate-900 rounded-[24px] flex items-center justify-center shadow-2xl">
                        <svg className="w-8 h-8 text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" /></svg>
                    </div>
                    <div>
                        <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white">Base de Clientes</h1>
                        <p className="text-indigo-500 text-[10px] font-black uppercase tracking-widest mt-1">Gestão de Contas e Contatos</p>
                    </div>
                </div>
                
                <div className="flex items-center gap-4 w-full lg:w-auto">
                    <div className="flex-1 flex items-center bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-[22px] shadow-sm px-5 py-3 gap-3 focus-within:ring-4 focus-within:ring-indigo-500/10 transition-all">
                        <svg className="w-5 h-5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/></svg>
                        <input type="text" value={searchTerm} onChange={e => setSearchTerm(e.target.value)} placeholder="Pesquisar clientes..." className="flex-1 !bg-transparent border-none outline-none text-[13px] font-bold text-slate-700 dark:text-white placeholder:text-slate-400 !shadow-none" style={{ backgroundColor: 'transparent' }} />
                    </div>

                    <button onClick={handleExport} className="bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 px-8 py-4 rounded-[22px] text-[13px] font-black uppercase transition-all shadow-sm hover:bg-slate-100 dark:hover:bg-slate-700">EXPORTAR</button>
                    <button onClick={() => setIsNewClientOpen(true)} className="bg-indigo-600 hover:bg-black text-white px-10 py-4 rounded-[24px] text-[13px] font-black uppercase transition-all shadow-xl">NOVO CLIENTE</button>
                </div>
            </header>

            <div className="w-full border border-slate-200 dark:border-slate-800 rounded-[35px] bg-white dark:bg-slate-900 overflow-hidden shadow-sm">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="text-[11px] text-slate-400 uppercase tracking-widest border-b border-slate-50 dark:border-slate-800">
                                <th className="px-8 py-6">Cliente / Empresa</th>
                                <th className="px-8 py-6">Cargo / Segmento</th>
                                <th className="px-8 py-6">Status Atual</th>
                                <th className="px-8 py-6 text-right">Ações</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr><td colSpan="4" className="text-center py-20 text-slate-400 font-bold">Carregando base de clientes...</td></tr>
                            ) : clients.map(c => {
                                const st = STATUS_MAP[c.current_status] || { label: 'Desconhecido', color: 'bg-slate-100 text-slate-400' };
                                return (
                                    <tr key={c.id} className="group hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-all border-b border-slate-50 dark:border-slate-800 last:border-0">
                                        <td className="px-8 py-6">
                                            <div className="flex items-center gap-4">
                                                <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-black text-sm">{c.name?.[0]}</div>
                                                <div>
                                                    <p className="font-bold text-slate-800 dark:text-white text-[14px] leading-none mb-1">{c.name}</p>
                                                    <p className="text-[11px] text-slate-400 font-medium">{c.company || 'Pessoa Física'}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-8 py-6">
                                            <p className="text-[13px] font-bold text-slate-700 dark:text-slate-300 mb-1">{c.role_title || 'Não informado'}</p>
                                            <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest">{c.segment || 'Geral'}</p>
                                        </td>
                                        <td className="px-8 py-6">
                                            <span className={`px-3 py-1.5 rounded-xl border text-[10px] font-black uppercase tracking-widest ${st.color}`}>
                                                {st.label}
                                            </span>
                                        </td>
                                        <td className="px-8 py-6 text-right">
                                            <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                                <button onClick={() => setSelectedClient(c)} className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center hover:bg-indigo-600 hover:text-white transition-all"><svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg></button>
                                                <button onClick={() => { setSelectedClient(c); setIsEditProfileOpen(true); }} className="w-9 h-9 rounded-xl bg-slate-100 text-slate-600 flex items-center justify-center hover:bg-slate-900 hover:text-white transition-all"><svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg></button>
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>

                {!loading && totalPages > 1 && (
                    <div className="p-6 flex items-center justify-between bg-slate-50 dark:bg-slate-800/20 border-t border-slate-50 dark:border-slate-800">
                        <span className="text-[11px] font-black text-slate-400 uppercase">Página {page} de {totalPages}</span>
                        <div className="flex gap-2">
                            <button onClick={() => setPage(p => Math.max(1, p - 1))} className="px-4 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-[10px] font-black uppercase">Anterior</button>
                            <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} className="px-4 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-[10px] font-black uppercase">Próxima</button>
                        </div>
                    </div>
                )}
            </div>

            {selectedClient && !isEditProfileOpen && <ScheduleModal lead={selectedClient} onClose={() => setSelectedClient(null)} />}
            {isEditProfileOpen && <EditProfileModal client={selectedClient} onClose={() => { setIsEditProfileOpen(false); setSelectedClient(null); }} onSaved={triggerRefresh} />}
            <NewClientModal isOpen={isNewClientOpen} onClose={() => setIsNewClientOpen(false)} onSaved={triggerRefresh} />
        </div>
    );
};
