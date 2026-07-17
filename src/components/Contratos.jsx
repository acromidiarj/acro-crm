import React, { useState, useEffect } from 'react';
import { Calendar, Plus, RefreshCw, Layers, ShieldCheck, DollarSign, Activity, Edit3, Trash2 } from 'lucide-react';
import { CurrencyInput } from './CurrencyInput';

const WP_RESET = { border: 'none', boxShadow: 'none', background: 'transparent', outline: 'none' };
const INPUT_INNER = "flex-1 py-3.5 pr-5 bg-transparent outline-none text-slate-800 dark:text-white font-semibold text-[14px] placeholder:text-slate-300 min-w-0";

const IconField = ({ label, icon, children }) => (
  <div>
    <label className="block text-[11px] font-black text-indigo-600 uppercase tracking-[0.2em] mb-2">{label}</label>
    <div className="flex items-center bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-[18px] focus-within:bg-white dark:bg-slate-900 focus-within:ring-4 focus-within:ring-indigo-100 focus-within:border-indigo-400 transition-all shadow-sm">
      <span className="pl-4 pr-2 text-slate-400 flex-shrink-0">{icon}</span>
      {children}
    </div>
  </div>
);

export const Contratos = () => {
    const [clients, setClients] = useState([]);
    const [services, setServices] = useState([]);
    const [contracts, setContracts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [billingLoading, setBillingLoading] = useState(false);

    // Form states
    const [editingContract, setEditingContract] = useState(null);
    const [clientId, setClientId] = useState('');
    const [serviceId, setServiceId] = useState('');
    const [value, setValue] = useState('');
    const [periodicity, setPeriodicity] = useState('mensal');
    const [status, setStatus] = useState('ativo');

    const fetchData = async () => {
        setLoading(true);
        try {
            const [resClients, resServices, resContracts] = await Promise.all([
                fetch(`${window.AcroCRMData.apiUrl}/clients`, { headers: { 'X-WP-Nonce': window.AcroCRMData.nonce } }),
                fetch(`${window.AcroCRMData.apiUrl}/services`, { headers: { 'X-WP-Nonce': window.AcroCRMData.nonce } }),
                fetch(`${window.AcroCRMData.apiUrl}/contracts`, { headers: { 'X-WP-Nonce': window.AcroCRMData.nonce } })
            ]);
            if (resClients.ok && resServices.ok && resContracts.ok) {
                const clientsData = await resClients.json();
                setClients(Array.isArray(clientsData) ? clientsData : (clientsData.clients || []));
                setServices(await resServices.json());
                setContracts(await resContracts.json());
            }
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const handleSaveContract = async (e) => {
        e.preventDefault();
        try {
            const isEdit = !!editingContract;
            const url = isEdit ? `${window.AcroCRMData.apiUrl}/contracts/${editingContract}` : `${window.AcroCRMData.apiUrl}/contracts`;
            const method = isEdit ? 'PUT' : 'POST';

            const response = await fetch(url, {
                method,
                headers: {
                    'Content-Type': 'application/json',
                    'X-WP-Nonce': window.AcroCRMData.nonce
                },
                body: JSON.stringify({
                    id: isEdit ? editingContract : undefined,
                    client_id: parseInt(clientId),
                    service_id: parseInt(serviceId),
                    value: parseFloat(value),
                    periodicity,
                    status
                })
            });
            if (response.ok) {
                closeModal();
                fetchData();
            }
        } catch (err) {
            console.error(err);
        }
    };

    const handleDeleteContract = async (id) => {
        if (!window.confirm("Tem certeza que deseja excluir esta assinatura? Esta ação não pode ser desfeita.")) return;
        try {
            const response = await fetch(`${window.AcroCRMData.apiUrl}/contracts/${id}`, {
                method: 'DELETE',
                headers: { 'X-WP-Nonce': window.AcroCRMData.nonce }
            });
            if (response.ok) {
                fetchData();
            }
        } catch (err) {
            console.error(err);
        }
    };

    const handleEditContract = (contract) => {
        setEditingContract(contract.id);
        setClientId(contract.client_id);
        setServiceId(contract.service_id);
        setValue(contract.value);
        setPeriodicity(contract.periodicity);
        setStatus(contract.status);
        setShowCreateModal(true);
    };

    const closeModal = () => {
        setShowCreateModal(false);
        setEditingContract(null);
        setClientId('');
        setServiceId('');
        setValue('');
        setPeriodicity('mensal');
        setStatus('ativo');
    };

    const handleTriggerBilling = async () => {
        setBillingLoading(true);
        try {
            const response = await fetch(`${window.AcroCRMData.apiUrl}/contracts/cron`, {
                method: 'POST',
                headers: { 'X-WP-Nonce': window.AcroCRMData.nonce }
            });
            if (response.ok) {
                const res = await response.json();
                alert(`Faturamento recorrente processado! Contratos faturados: ${res.billed_count}`);
                fetchData();
            }
        } catch (e) {
            console.error(e);
        } finally {
            setBillingLoading(false);
        }
    };

    return (
        <div className="space-y-6">
            <header className="w-full flex flex-col md:flex-row justify-between items-start md:items-center gap-6 shrink-0 mb-6">
                <div className="flex items-center gap-4 sm:gap-5">
                    <div className="w-12 h-12 md:w-16 md:h-16 bg-indigo-600 dark:bg-slate-900 rounded-[18px] md:rounded-[24px] flex items-center justify-center shadow-2xl ring-4 md:ring-8 ring-slate-50 dark:ring-slate-800 shrink-0">
                        <ShieldCheck className="w-6 h-6 md:w-8 md:h-8 text-white dark:text-indigo-400" />
                    </div>
                    <div>
                        <h1 className="text-[28px] md:text-[32px] font-extrabold text-slate-900 dark:text-white tracking-[-0.02em] leading-tight">Contratos de Recorrência</h1>
                        <p className="text-indigo-500 text-[9px] md:text-[10px] font-black uppercase tracking-[0.2em] mt-1">Assinaturas e Prestação Mensal</p>
                    </div>
                </div>

                <div className="flex items-center gap-3">
                    <button 
                        onClick={handleTriggerBilling}
                        disabled={billingLoading}
                        className="flex items-center gap-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-900 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-800 font-bold text-sm px-5 py-3 rounded-2xl shadow-sm transition-all"
                    >
                        <RefreshCw className={`w-4 h-4 ${billingLoading ? 'animate-spin' : ''}`} /> Rodar Faturamento Manual
                    </button>

                    <button 
                        onClick={() => { closeModal(); setShowCreateModal(true); }}
                        className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm px-5 py-3 rounded-2xl shadow-lg transition-all"
                    >
                        <Plus className="w-4 h-4" /> Novo Contrato
                    </button>
                </div>
            </header>

            <div className="bg-white dark:bg-slate-900 rounded-[35px] border border-slate-200 dark:border-slate-800/80 overflow-hidden shadow-sm">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="border-b border-slate-100 dark:border-slate-800/80 text-xs font-black text-slate-400 uppercase bg-slate-50/50 dark:bg-slate-900">
                                <th className="px-6 py-4">ID</th>
                                <th className="px-6 py-4">Cliente</th>
                                <th className="px-6 py-4">Serviço Contratado</th>
                                <th className="px-6 py-4">Periodicidade</th>
                                <th className="px-6 py-4">Próx. Faturamento</th>
                                <th className="px-6 py-4">Mensalidade</th>
                                <th className="px-6 py-4">Status</th>
                                <th className="px-6 py-4 text-right">Ações</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 text-sm font-semibold">
                            {loading ? (
                                Array.from({ length: 5 }).map((_, i) => (
                                    <tr key={i} className="animate-pulse">
                                        <td className="px-6 py-4"><div className="w-8 h-4 bg-slate-200 dark:bg-slate-800 rounded"></div></td>
                                        <td className="px-6 py-4"><div className="w-32 h-4 bg-slate-200 dark:bg-slate-800 rounded"></div></td>
                                        <td className="px-6 py-4"><div className="w-40 h-4 bg-slate-200 dark:bg-slate-800 rounded"></div></td>
                                        <td className="px-6 py-4"><div className="w-16 h-4 bg-slate-200 dark:bg-slate-800 rounded"></div></td>
                                        <td className="px-6 py-4"><div className="w-24 h-4 bg-slate-200 dark:bg-slate-800 rounded"></div></td>
                                        <td className="px-6 py-4"><div className="w-20 h-4 bg-slate-200 dark:bg-slate-800 rounded"></div></td>
                                        <td className="px-6 py-4"><div className="w-16 h-6 bg-slate-200 dark:bg-slate-800 rounded-full"></div></td>
                                        <td className="px-6 py-4 text-right"></td>
                                    </tr>
                                ))
                            ) : contracts.map(contract => (
                                <tr key={contract.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/20">
                                    <td className="px-6 py-4 font-bold text-slate-400">#{contract.id}</td>
                                    <td className="px-6 py-4 font-bold text-slate-800 dark:text-slate-200">{contract.client_name}</td>
                                    <td className="px-6 py-4 text-slate-500 dark:text-slate-400">{contract.service_name || 'Serviço Personalizado'}</td>
                                    <td className="px-6 py-4 capitalize">{contract.periodicity}</td>
                                    <td className="px-6 py-4 text-slate-500 dark:text-slate-400">{contract.next_billing_date ? new Date(contract.next_billing_date).toLocaleDateString('pt-BR') : 'Finalizado'}</td>
                                    <td className="px-6 py-4 font-bold text-slate-800 dark:text-slate-300">R$ {contract.value.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</td>
                                    <td className="px-6 py-4">
                                        <span className={`px-2.5 py-1 text-[10px] font-black uppercase rounded-full ${contract.status === 'ativo' ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-400' : 'bg-slate-100 text-slate-500'}`}>
                                            {contract.status}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-right space-x-2">
                                        <button onClick={() => handleEditContract(contract)} className="w-8 h-8 rounded-lg bg-indigo-50 dark:bg-indigo-900/30 text-indigo-500 hover:bg-indigo-500 hover:text-white transition-colors inline-flex items-center justify-center shadow-sm">
                                            <Edit3 className="w-3.5 h-3.5" />
                                        </button>
                                        <button onClick={() => handleDeleteContract(contract.id)} className="w-8 h-8 rounded-lg bg-rose-50 dark:bg-rose-900/30 text-rose-500 hover:bg-rose-500 hover:text-white transition-colors inline-flex items-center justify-center shadow-sm">
                                            <Trash2 className="w-3.5 h-3.5" />
                                        </button>
                                    </td>
                                </tr>
                            ))}
                            {contracts.length === 0 && (
                                <tr>
                                    <td colSpan="8" className="text-center py-10 text-slate-400">Nenhum contrato recorrente cadastrado até o momento.</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Modal: Novo Contrato */}
            {showCreateModal && (
                <div className="fixed inset-0 z-[10000] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
                    <div className="bg-white dark:bg-slate-900 w-full max-w-md rounded-[40px] shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col max-h-[90vh]">
                        <div className="bg-indigo-100/60 dark:bg-slate-950 px-8 py-6 flex items-center justify-between shrink-0 border-b border-indigo-100 dark:border-slate-800/80">
                            <div>
                                <h3 className="text-xl font-bold text-indigo-950 dark:text-white">{editingContract ? 'Editar Contrato' : 'Novo Contrato'}</h3>
                                <p className="text-indigo-600 dark:text-indigo-400 text-[10px] font-black uppercase tracking-widest mt-1">Sincronização em tempo real</p>
                            </div>
                            <button onClick={closeModal} className="text-indigo-400/80 hover:text-indigo-600 dark:text-white/50 dark:hover:text-white transition-colors">
                                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"/></svg>
                            </button>
                        </div>

                        <form onSubmit={handleSaveContract} className="p-8 overflow-y-auto custom-scrollbar space-y-6">
                            <IconField label="Cliente" icon={<svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"/></svg>}>
                                <select 
                                    required 
                                    value={clientId} 
                                    onChange={(e) => setClientId(e.target.value)}
                                    className={INPUT_INNER} 
                                    style={WP_RESET}
                                >
                                    <option className="bg-white dark:bg-slate-900 text-slate-800 dark:text-white" value="">Selecione o Cliente</option>
                                    {clients.map(c => (
                                        <option className="bg-white dark:bg-slate-900 text-slate-800 dark:text-white" key={c.id} value={c.id}>{c.name}</option>
                                    ))}
                                </select>
                            </IconField>

                            <IconField label="Serviço do Catálogo" icon={<svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4"/></svg>}>
                                <select 
                                    required 
                                    value={serviceId} 
                                    onChange={(e) => setServiceId(e.target.value)}
                                    className={INPUT_INNER} 
                                    style={WP_RESET}
                                >
                                    <option className="bg-white dark:bg-slate-900 text-slate-800 dark:text-white" value="">Selecione o Serviço</option>
                                    {services.map(s => (
                                        <option className="bg-white dark:bg-slate-900 text-slate-800 dark:text-white" key={s.id} value={s.id}>{s.name} (R$ {s.price.toLocaleString('pt-BR')})</option>
                                    ))}
                                </select>
                            </IconField>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <IconField label="Valor do Contrato" icon={<svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>}>
                                    <CurrencyInput 
                                        required 
                                        value={value} 
                                        onChange={(e) => setValue(e.target.value)}
                                        placeholder="0,00"
                                        className={INPUT_INNER} 
                                        style={WP_RESET}
                                    />
                                </IconField>

                                <IconField label="Periodicidade" icon={<svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"/></svg>}>
                                    <select 
                                        value={periodicity} 
                                        onChange={(e) => setPeriodicity(e.target.value)}
                                        className={INPUT_INNER} 
                                        style={WP_RESET}
                                    >
                                        <option className="bg-white dark:bg-slate-900 text-slate-800 dark:text-white" value="semanal">Semanal</option>
                                        <option className="bg-white dark:bg-slate-900 text-slate-800 dark:text-white" value="mensal">Mensal</option>
                                        <option className="bg-white dark:bg-slate-900 text-slate-800 dark:text-white" value="trimestral">Trimestral</option>
                                        <option className="bg-white dark:bg-slate-900 text-slate-800 dark:text-white" value="semestral">Semestral</option>
                                        <option className="bg-white dark:bg-slate-900 text-slate-800 dark:text-white" value="anual">Anual</option>
                                    </select>
                                </IconField>
                                <IconField label="Status" icon={<svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>}>
                                    <select 
                                        value={status} 
                                        onChange={(e) => setStatus(e.target.value)}
                                        className={INPUT_INNER} 
                                        style={WP_RESET}
                                    >
                                        <option className="bg-white dark:bg-slate-900 text-slate-800 dark:text-white" value="ativo">Ativo</option>
                                        <option className="bg-white dark:bg-slate-900 text-slate-800 dark:text-white" value="inativo">Inativo (Pausado)</option>
                                    </select>
                                </IconField>
                            </div>

                            <div className="flex gap-4 pt-6">
                                <button type="button" onClick={closeModal} className="flex-1 py-4 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 rounded-[22px] text-xs font-black uppercase tracking-widest transition-colors">
                                    Cancelar
                                </button>
                                <button type="submit" className="flex-1 py-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-[22px] text-xs font-black uppercase tracking-widest shadow-md hover:shadow-lg transition-all">
                                    {editingContract ? 'Salvar Alterações' : 'Ativar Contrato'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};
