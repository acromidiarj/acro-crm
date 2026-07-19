import React, { useState, useEffect } from 'react';
import { EditProfileModal } from './EditProfileModal';
import { NewClientModal } from './NewClientModal';
import { ScheduleModal } from './ScheduleModal';
import { WppTemplateModal } from './WppTemplateModal';

const STATUS_MAP = {
  'lead_captado':      { label: 'Lead Captado', color: 'bg-indigo-50 text-indigo-600 border-indigo-100' },
  'contato_realizado': { label: 'Contato Realizado', color: 'bg-blue-50 text-blue-600 border-blue-100' },
  'qualificado':       { label: 'Qualificado', color: 'bg-emerald-50 text-emerald-600 border-emerald-100' },
  'proposta_enviada':  { label: 'Proposta Enviada', color: 'bg-amber-50 text-amber-600 border-amber-100' },
  'reuniao_demo':      { label: 'Reunião/Apresentação', color: 'bg-orange-50 text-orange-600 border-orange-100' },
  'em_negociacao':     { label: 'Em Negociação', color: 'bg-fuchsia-50 text-fuchsia-600 border-fuchsia-100' },
  'contrato_aceito':   { label: 'Contrato Aceito', color: 'bg-emerald-500 text-white border-emerald-500' },
  'desenvolvimento':   { label: 'Em Andamento', color: 'bg-cyan-50 text-cyan-600 border-cyan-100' },
  'projeto_entregue':  { label: 'Concluído', color: 'bg-slate-900 text-white border-slate-900' },
  'perdido':           { label: 'Perdido', color: 'bg-rose-50 text-rose-600 border-rose-100' },
};

const StatusFilterMenu = ({ value, onChange }) => {
  const [open, setOpen] = useState(false);
  const ref = React.useRef();

  useEffect(() => {
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const options = { all: 'Todos', active: 'Ativos', inactive: 'Inativos' };

  return (
    <div ref={ref} className="relative z-[60]">
      <button 
        onClick={() => setOpen(!open)}
        className="bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 px-6 py-4 rounded-[22px] text-[13px] font-black uppercase transition-all shadow-sm hover:bg-white dark:hover:bg-slate-900 focus:ring-4 focus:ring-indigo-100 dark:focus:ring-indigo-900 flex items-center gap-3 w-full lg:w-auto justify-between"
      >
        {options[value]}
        <svg className={`w-4 h-4 transition-transform ${open ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M19 9l-7 7-7-7"/></svg>
      </button>

      {open && (
        <div className="absolute top-full mt-2 left-0 w-full lg:min-w-[140px] bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-[18px] shadow-2xl overflow-hidden py-2 animate-in fade-in slide-in-from-top-2 origin-top">
          {Object.entries(options).map(([k, v]) => (
            <button 
              key={k}
              onClick={() => { onChange(k); setOpen(false); }}
              className={`w-full text-left px-5 py-3 text-[12px] font-black uppercase transition-colors
                ${value === k ? 'bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600' : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white'}
              `}
            >
              {v}
            </button>
          ))}
        </div>
      )}
    </div>
  );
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
    const [wppModalData, setWppModalData] = useState({ isOpen: false, contactName: '', contactPhone: '' });
    const [statusFilter, setStatusFilter] = useState('all');
    const perPage = 10;
    
    const isReadOnly = !window.AcroCRMData?.license?.active;

    const fetchClients = () => {
        if(typeof window.AcroCRMData === 'undefined') { setLoading(false); return; }
        setLoading(true);
        const endpoint = `${window.AcroCRMData.apiUrl}/clients?page=${page}&per_page=${perPage}&search=${searchTerm}&status_filter=${statusFilter}`;
        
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
    }, [page, searchTerm, refreshTrigger, statusFilter]);

    const toggleActiveStatus = async (client) => {
        if (isReadOnly) return;
        const newStatus = client.is_active == 1 ? 0 : 1;
        setClients(prev => prev.map(c => c.id === client.id ? { ...c, is_active: newStatus } : c));
        try {
            await fetch(`${window.AcroCRMData.apiUrl}/clients/${client.id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json', 'X-WP-Nonce': window.AcroCRMData.nonce },
                body: JSON.stringify({ is_active: newStatus })
            });
        } catch (e) {
            console.error("Erro ao alterar status", e);
            setRefreshTrigger(prev => prev + 1);
        }
    };

    const handleExport = async () => {
        try {
            const response = await fetch(`${window.AcroCRMData.apiUrl}/clients/export`, {
                headers: { 'X-WP-Nonce': window.AcroCRMData.nonce }
            });
            const blob = await response.blob();
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = 'acrocrm-clients.csv';
            document.body.appendChild(a);
            a.click();
            window.URL.revokeObjectURL(url);
            document.body.removeChild(a);
        } catch (e) {
            console.error("Erro ao exportar clientes", e);
        }
    };

    const formatCurrency = (val) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val);

    return (
        <div className="w-full flex flex-col">
            <header className="w-full flex flex-col md:flex-row justify-between items-start md:items-center gap-6 shrink-0 mb-6">
                <div className="flex items-center gap-4 sm:gap-5">
                    <div className="w-12 h-12 md:w-16 md:h-16 bg-indigo-600 dark:bg-slate-900 rounded-[18px] md:rounded-[24px] flex items-center justify-center shadow-2xl ring-4 md:ring-8 ring-slate-50 dark:ring-slate-800 shrink-0">
                        <svg className="w-6 h-6 md:w-8 md:h-8 text-white dark:text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" /></svg>
                    </div>
                    <div>
                        <h1 className="text-[28px] md:text-[32px] font-extrabold text-slate-900 dark:text-white tracking-[-0.02em] leading-tight">Base de Clientes</h1>
                        <p className="text-indigo-500 text-[9px] md:text-[10px] font-black uppercase tracking-[0.2em] mt-1">Gestão de Contas e Contatos</p>
                    </div>
                </div>
                
                <div className="flex flex-wrap items-center gap-4 w-full lg:w-auto">
                    <div 
                        onClick={() => window.dispatchEvent(new CustomEvent('acrocrm-open-search'))}
                        className="flex-1 lg:w-80 flex items-center bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 rounded-[22px] px-5 py-3 gap-3 cursor-pointer hover:bg-white dark:hover:bg-slate-800 transition-all group shadow-sm"
                    >
                        <svg className="w-5 h-5 text-slate-400 group-hover:text-indigo-500 transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/></svg>
                        <span className="text-[13px] font-bold text-slate-400 group-hover:text-slate-600 dark:group-hover:text-slate-300 transition-colors flex-1">Buscar leads, empresas...</span>
                        <kbd className="ml-auto hidden md:inline-block px-1.5 py-0.5 rounded bg-slate-200 dark:bg-slate-700 text-[9px] font-black text-slate-500">CTRL+K</kbd>
                    </div>

                    <StatusFilterMenu 
                        value={statusFilter} 
                        onChange={(val) => { setStatusFilter(val); setPage(1); }} 
                    />

                    <button onClick={handleExport} className="bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 px-8 py-4 rounded-[22px] text-[13px] font-black uppercase transition-all shadow-sm hover:bg-slate-100 dark:hover:bg-slate-700">EXPORTAR</button>
                    <button disabled={isReadOnly} onClick={() => setIsNewClientOpen(true)} className={`bg-indigo-600 text-white px-10 py-4 rounded-[24px] text-[13px] font-black uppercase transition-all shadow-xl ${isReadOnly ? 'opacity-50 cursor-not-allowed' : 'hover:bg-black'}`}>NOVO CLIENTE</button>
                </div>
            </header>

            {isReadOnly && (
                <div className="mb-8 bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/20 text-rose-600 dark:text-rose-400 px-6 py-4 rounded-[20px] text-[12px] font-bold flex items-center gap-3 animate-in fade-in slide-in-from-top-2">
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"/></svg>
                    Sua licença está inativa. O sistema está operando em Modo Leitura.
                </div>
            )}

            <div className="w-full border border-slate-200 dark:border-slate-800 rounded-[35px] bg-white dark:bg-slate-900 overflow-hidden shadow-sm">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="text-[11px] text-slate-400 uppercase tracking-widest border-b border-slate-50 dark:border-slate-800">
                                <th className="px-8 py-6">Cliente / Empresa</th>
                                <th className="px-8 py-6">Cargo / Segmento</th>
                                <th className="px-8 py-6">Status Atual</th>
                                <th className="px-8 py-6 text-center">Ativo</th>
                                <th className="px-8 py-6 text-right">Ações</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                Array.from({ length: 5 }).map((_, i) => (
                                    <tr key={i} className="border-b border-slate-50 dark:border-slate-800 last:border-0">
                                        <td className="px-8 py-6">
                                            <div className="flex items-center gap-4">
                                                <div className="w-10 h-10 rounded-xl skeleton" />
                                                <div>
                                                    <div className="w-32 h-3 skeleton mb-2" />
                                                    <div className="w-20 h-2 skeleton opacity-50" />
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-8 py-6">
                                            <div className="w-24 h-3 skeleton mb-2" />
                                            <div className="w-16 h-2 skeleton opacity-50" />
                                        </td>
                                        <td className="px-8 py-6">
                                            <div className="w-24 h-6 skeleton opacity-30 rounded-xl" />
                                        </td>
                                        <td className="px-8 py-6 text-center">
                                            <div className="w-10 h-5 skeleton mx-auto rounded-full" />
                                        </td>
                                        <td className="px-8 py-6 text-right">
                                            <div className="flex justify-end gap-2">
                                                <div className="w-9 h-9 rounded-xl skeleton" />
                                                <div className="w-9 h-9 rounded-xl skeleton" />
                                            </div>
                                        </td>
                                    </tr>
                                ))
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
                                        <td className="px-8 py-6 text-center">
                                            <button 
                                                disabled={isReadOnly}
                                                onClick={() => toggleActiveStatus(c)}
                                                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${c.is_active == 1 ? 'bg-indigo-500' : 'bg-slate-300 dark:bg-slate-700'} ${isReadOnly ? 'opacity-50 cursor-not-allowed' : ''}`}
                                            >
                                                <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${c.is_active == 1 ? 'translate-x-6' : 'translate-x-1'}`} />
                                            </button>
                                        </td>
                                        <td className="px-8 py-6 text-right">
                                            <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                                <button onClick={(e) => { e.stopPropagation(); setWppModalData({ isOpen: true, contactName: c.name, contactPhone: c.phone }); }} className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center hover:bg-emerald-500 hover:text-white transition-all" title="WhatsApp"><svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.414 0 .018 5.396.015 12.03c0 2.123.542 4.197 1.57 6.05L0 24l6.117-1.605a11.803 11.803 0 005.925 1.577h.005c6.632 0 12.032-5.396 12.035-12.031.003-3.218-1.251-6.243-3.528-8.52"/></svg></button>
                                                <button onClick={() => setSelectedClient(c)} className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center hover:bg-indigo-600 hover:text-white transition-all"><svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg></button>
                                                {!isReadOnly && <button onClick={() => { setSelectedClient(c); setIsEditProfileOpen(true); }} className="w-9 h-9 rounded-xl bg-slate-100 text-slate-600 flex items-center justify-center hover:bg-slate-900 hover:text-white transition-all"><svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg></button>}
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
            <WppTemplateModal 
                isOpen={wppModalData.isOpen} 
                onClose={() => setWppModalData({ ...wppModalData, isOpen: false })} 
                contactName={wppModalData.contactName} 
                contactPhone={wppModalData.contactPhone} 
                templates={window.AcroCRMData?.settings?.wpp_templates || []}
            />
        </div>
    );
};

