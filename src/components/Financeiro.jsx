import React, { useState, useEffect } from 'react';
import { DollarSign, ArrowUpRight, ArrowDownRight, RefreshCw, CheckCircle, Ban, Filter, Plus } from 'lucide-react';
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

export const Financeiro = () => {
    const [transactions, setTransactions] = useState([]);
    const [clients, setClients] = useState([]);
    const [pros, setPros] = useState([]);
    const [loading, setLoading] = useState(true);
    
    // Filter & Select states
    const [selectedType, setSelectedType] = useState('all'); // all, receita, despesa
    const [selectedStatus, setSelectedStatus] = useState('all'); // all, pendente, pago, cancelado
    const [selectedIds, setSelectedIds] = useState([]);

    // Modal state
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [txType, setTxType] = useState('receita');
    const [entityId, setEntityId] = useState('');
    const [value, setValue] = useState('');
    const [description, setDescription] = useState('');
    const [dueDate, setDueDate] = useState('');

    const fetchData = async () => {
        setLoading(true);
        try {
            const [resTx, resClients, resPros] = await Promise.all([
                fetch(`${window.AcroCRMData.apiUrl}/finance`, { headers: { 'X-WP-Nonce': window.AcroCRMData.nonce } }),
                fetch(`${window.AcroCRMData.apiUrl}/clients`, { headers: { 'X-WP-Nonce': window.AcroCRMData.nonce } }),
                fetch(`${window.AcroCRMData.apiUrl}/pros`, { headers: { 'X-WP-Nonce': window.AcroCRMData.nonce } })
            ]);
            if (resTx.ok && resClients.ok && resPros.ok) {
                setTransactions(await resTx.json());
                const clientsData = await resClients.json();
                setClients(Array.isArray(clientsData) ? clientsData : (clientsData.clients || []));
                setPros(await resPros.json());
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

    const handleCreateTransaction = async (e) => {
        e.preventDefault();
        try {
            const response = await fetch(`${window.AcroCRMData.apiUrl}/finance`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-WP-Nonce': window.AcroCRMData.nonce
                },
                body: JSON.stringify({
                    type: txType,
                    entity_id: parseInt(entityId) || 0,
                    value: parseFloat(value),
                    description,
                    due_date: dueDate
                })
            });
            if (response.ok) {
                setShowCreateModal(false);
                setEntityId('');
                setValue('');
                setDescription('');
                setDueDate('');
                fetchData();
            }
        } catch (e) {
            console.error(e);
        }
    };

    const handleBatchAction = async (action) => {
        if (selectedIds.length === 0) return;
        try {
            const response = await fetch(`${window.AcroCRMData.apiUrl}/finance/batch-action`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-WP-Nonce': window.AcroCRMData.nonce
                },
                body: JSON.stringify({
                    ids: selectedIds,
                    batch_action: action,
                    type: selectedType === 'despesa' ? 'despesa' : 'receita' // Ação em lote é feita por tipo
                })
            });
            if (response.ok) {
                setSelectedIds([]);
                fetchData();
            }
        } catch (e) {
            console.error(e);
        }
    };

    const toggleSelect = (id) => {
        if (selectedIds.includes(id)) {
            setSelectedIds(selectedIds.filter(x => x !== id));
        } else {
            setSelectedIds([...selectedIds, id]);
        }
    };

    const filtered = transactions.filter(tx => {
        if (selectedType !== 'all' && tx.type !== selectedType) return false;
        if (selectedStatus !== 'all' && tx.status !== selectedStatus) return false;
        return true;
    });

    // Totais do fluxo de caixa
    const totalReceitasPagas = transactions.filter(t => t.type === 'receita' && t.status === 'pago').reduce((acc, x) => acc + x.value, 0);
    const totalDespesasPagas = transactions.filter(t => t.type === 'despesa' && t.status === 'pago').reduce((acc, x) => acc + x.value, 0);
    const saldoLiquido = totalReceitasPagas - totalDespesasPagas;

    return (
        <div className="space-y-6">
            <header className="w-full flex flex-col md:flex-row justify-between items-start md:items-center gap-6 shrink-0 mb-6">
                <div className="flex items-center gap-4 sm:gap-5">
                    <div className="w-12 h-12 md:w-16 md:h-16 bg-indigo-600 dark:bg-slate-900 rounded-[18px] md:rounded-[24px] flex items-center justify-center shadow-2xl ring-4 md:ring-8 ring-slate-50 dark:ring-slate-800 shrink-0">
                        <DollarSign className="w-6 h-6 md:w-8 md:h-8 text-white dark:text-indigo-400" />
                    </div>
                    <div>
                        <h1 className="text-[28px] md:text-[32px] font-extrabold text-slate-900 dark:text-white tracking-[-0.02em] leading-tight">Fluxo de Caixa & Finanças</h1>
                        <p className="text-indigo-500 text-[9px] md:text-[10px] font-black uppercase tracking-[0.2em] mt-1">Contas, Faturamento e Repasse</p>
                    </div>
                </div>

                <button 
                    onClick={() => setShowCreateModal(true)}
                    className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm px-5 py-3 rounded-2xl shadow-lg transition-all"
                >
                    <Plus className="w-4 h-4" /> Novo Lançamento
                </button>
            </header>


            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                <div className="bg-white dark:bg-slate-900 p-6 rounded-[35px] border border-slate-200 dark:border-slate-800 shadow-sm flex items-center gap-4 group hover:shadow-2xl hover:-translate-y-1 transition-all duration-300 cursor-default">
                    <div className="p-3 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 rounded-2xl group-hover:scale-110 group-hover:-rotate-3 transition-transform duration-300">
                        <ArrowUpRight className="w-6 h-6" />
                    </div>
                    <div>
                        <span className="text-xs font-black uppercase text-slate-400">Receitas Recebidas</span>
                        <h3 className="text-xl font-black mt-0.5 text-slate-800 dark:text-slate-100 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors duration-300">
                            R$ {totalReceitasPagas.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                        </h3>
                    </div>
                </div>

                <div className="bg-white dark:bg-slate-900 p-6 rounded-[35px] border border-slate-200 dark:border-slate-800 shadow-sm flex items-center gap-4 group hover:shadow-2xl hover:-translate-y-1 transition-all duration-300 cursor-default">
                    <div className="p-3 bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:rose-400 rounded-2xl group-hover:scale-110 group-hover:rotate-3 transition-transform duration-300">
                        <ArrowDownRight className="w-6 h-6" />
                    </div>
                    <div>
                        <span className="text-xs font-black uppercase text-slate-400">Despesas Pagas</span>
                        <h3 className="text-xl font-black mt-0.5 text-slate-800 dark:text-slate-100 group-hover:text-rose-600 dark:group-hover:text-rose-400 transition-colors duration-300">
                            R$ {totalDespesasPagas.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                        </h3>
                    </div>
                </div>

                <div className="bg-white dark:bg-slate-900 p-6 rounded-[35px] border border-slate-200 dark:border-slate-800 shadow-sm flex items-center gap-4 group hover:shadow-2xl hover:-translate-y-1 transition-all duration-300 cursor-default">
                    <div className="p-3 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 rounded-2xl group-hover:scale-110 group-hover:rotate-6 transition-transform duration-300">
                        <DollarSign className="w-6 h-6" />
                    </div>
                    <div>
                        <span className="text-xs font-black uppercase text-slate-400">Saldo Líquido</span>
                        <h3 className={`text-xl font-black mt-0.5 transition-colors duration-300 ${saldoLiquido >= 0 ? 'text-emerald-600 group-hover:text-emerald-500' : 'text-rose-600 group-hover:text-rose-500'}`}>
                            R$ {saldoLiquido.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                        </h3>
                    </div>
                </div>
            </div>

            {/* Filters and Batch Actions */}
            <div className="bg-white dark:bg-slate-900 p-5 rounded-[35px] border border-slate-200 dark:border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex flex-wrap items-center gap-3">
                    <div className="flex items-center gap-2">
                        <Filter className="w-4 h-4 text-slate-400" />
                        <span className="text-xs font-black uppercase text-slate-400">Filtros:</span>
                    </div>

                    <select 
                        value={selectedType}
                        onChange={(e) => { setSelectedType(e.target.value); setSelectedIds([]); }}
                        className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-1.5 text-xs font-bold"
                    >
                        <option value="all">Todas as transações</option>
                        <option value="receita">Receitas</option>
                        <option value="despesa">Despesas</option>
                    </select>

                    <select 
                        value={selectedStatus}
                        onChange={(e) => setSelectedStatus(e.target.value)}
                        className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-1.5 text-xs font-bold"
                    >
                        <option value="all">Todos os Status</option>
                        <option value="pendente">Pendente</option>
                        <option value="pago">Pago / Baixado</option>
                        <option value="cancelado">Cancelado</option>
                    </select>
                </div>

                {selectedIds.length > 0 && (
                    <div className="flex items-center gap-2 bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-100 dark:border-indigo-900 px-4 py-2 rounded-2xl">
                        <span className="text-xs font-black text-indigo-700 dark:text-indigo-300">{selectedIds.length} selecionados:</span>
                        <button 
                            onClick={() => handleBatchAction('baixar')}
                            className="flex items-center gap-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[10px] uppercase px-3 py-1.5 rounded-xl"
                        >
                            <CheckCircle className="w-3 h-3" /> Dar Baixa (Pagar/Receber)
                        </button>
                        <button 
                            onClick={() => handleBatchAction('cancelar')}
                            className="flex items-center gap-1 bg-rose-600 hover:bg-rose-700 text-white font-bold text-[10px] uppercase px-3 py-1.5 rounded-xl"
                        >
                            <Ban className="w-3 h-3" /> Cancelar Lançamento
                        </button>
                    </div>
                )}
            </div>

            {/* Table Container */}
            <div className="bg-white dark:bg-slate-900 rounded-[35px] border border-slate-200 dark:border-slate-800/80 overflow-hidden shadow-sm">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="border-b border-slate-100 dark:border-slate-800/80 text-xs font-black text-slate-400 uppercase bg-slate-50/50 dark:bg-slate-900">
                                <th className="px-6 py-4 w-12 text-center">
                                </th>
                                <th className="px-6 py-4">Vencimento</th>
                                <th className="px-6 py-4">Tipo</th>
                                <th className="px-6 py-4">Descrição</th>
                                <th className="px-6 py-4">Origem / Destinatário</th>
                                <th className="px-6 py-4">Valor (R$)</th>
                                <th className="px-6 py-4">Status</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 text-sm font-semibold">
                            {loading ? (
                                Array.from({ length: 5 }).map((_, i) => (
                                    <tr key={i} className="animate-pulse">
                                        <td className="px-6 py-4"></td>
                                        <td className="px-6 py-4"><div className="w-20 h-4 bg-slate-200 dark:bg-slate-800 rounded"></div></td>
                                        <td className="px-6 py-4"><div className="w-16 h-4 bg-slate-200 dark:bg-slate-800 rounded"></div></td>
                                        <td className="px-6 py-4"><div className="w-40 h-4 bg-slate-200 dark:bg-slate-800 rounded"></div></td>
                                        <td className="px-6 py-4"><div className="w-32 h-4 bg-slate-200 dark:bg-slate-800 rounded"></div></td>
                                        <td className="px-6 py-4"><div className="w-24 h-4 bg-slate-200 dark:bg-slate-800 rounded"></div></td>
                                        <td className="px-6 py-4"><div className="w-16 h-6 bg-slate-200 dark:bg-slate-800 rounded-full"></div></td>
                                    </tr>
                                ))
                            ) : filtered.map(tx => (
                                <tr key={`${tx.type}-${tx.id}`} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/20">
                                    <td className="px-6 py-4 text-center">
                                        {tx.status === 'pendente' && (
                                            <input 
                                                type="checkbox" 
                                                checked={selectedIds.includes(tx.id)}
                                                onChange={() => toggleSelect(tx.id)}
                                                className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500"
                                            />
                                        )}
                                    </td>
                                    <td className="px-6 py-4">{new Date(tx.due_date).toLocaleDateString('pt-BR')}</td>
                                    <td className="px-6 py-4 capitalize">
                                        <span className={`flex items-center gap-1.5 text-xs font-black ${tx.type === 'receita' ? 'text-emerald-600' : 'text-rose-600'}`}>
                                            {tx.type === 'receita' ? <ArrowUpRight className="w-3.5 h-3.5" /> : <ArrowDownRight className="w-3.5 h-3.5" />}
                                            {tx.type}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 max-w-[200px] truncate">{tx.description}</td>
                                    <td className="px-6 py-4 text-slate-500 dark:text-slate-400">{tx.entity_name}</td>
                                    <td className="px-6 py-4 font-bold text-slate-800 dark:text-slate-300">R$ {tx.value.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</td>
                                    <td className="px-6 py-4">
                                        <span className={`px-2.5 py-1 text-[10px] font-black uppercase rounded-full ${
                                            tx.status === 'pago' ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-400' : 
                                            tx.status === 'cancelado' ? 'bg-rose-50 text-rose-600 dark:bg-rose-950/40 dark:text-rose-400' : 
                                            'bg-amber-50 text-amber-600 dark:bg-amber-950/40 dark:text-amber-400'
                                        }`}>
                                            {tx.status}
                                        </span>
                                    </td>
                                </tr>
                            ))}
                            {!loading && filtered.length === 0 && (
                                <tr>
                                    <td colSpan="7" className="text-center py-10 text-slate-400">Nenhum lançamento financeiro corresponde a estes filtros.</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
            {/* Modal: Novo Lançamento */}
            {showCreateModal && (
                <div className="fixed inset-0 z-[10000] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
                    <div className="bg-white dark:bg-slate-900 w-full max-w-md rounded-[40px] shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col max-h-[90vh]">
                        <div className="bg-indigo-100/60 dark:bg-slate-950 px-8 py-6 flex items-center justify-between shrink-0 border-b border-indigo-100 dark:border-slate-800/80">
                            <div>
                                <h3 className="text-xl font-bold text-indigo-950 dark:text-white">Novo Lançamento</h3>
                                <p className="text-indigo-600 dark:text-indigo-400 text-[10px] font-black uppercase tracking-widest mt-1">Sincronização em tempo real</p>
                            </div>
                            <button onClick={() => setShowCreateModal(false)} className="text-indigo-400/80 hover:text-indigo-600 dark:text-white/50 dark:hover:text-white transition-colors">
                                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"/></svg>
                            </button>
                        </div>

                        <form onSubmit={handleCreateTransaction} className="p-8 overflow-y-auto custom-scrollbar space-y-6">
                            <IconField label="Tipo de Lançamento" icon={<svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"/></svg>}>
                                <select 
                                    value={txType} 
                                    onChange={(e) => { setTxType(e.target.value); setEntityId(''); }}
                                    className={INPUT_INNER} 
                                    style={WP_RESET}
                                >
                                    <option value="receita">Receita (Contas a Receber)</option>
                                    <option value="despesa">Despesa (Contas a Pagar)</option>
                                </select>
                            </IconField>

                            <IconField 
                                label={txType === 'receita' ? 'Cliente de Origem' : 'Especialista / Credor'} 
                                icon={<svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"/></svg>}
                            >
                                <select 
                                    value={entityId} 
                                    onChange={(e) => setEntityId(e.target.value)}
                                    className={INPUT_INNER} 
                                    style={WP_RESET}
                                >
                                    <option value="">Nenhum / Geral</option>
                                    {txType === 'receita' ? (
                                        clients.map(c => <option key={c.id} value={c.id}>{c.name}</option>)
                                    ) : (
                                        pros.map(p => <option key={p.id} value={p.id}>{p.name} ({p.specialty})</option>)
                                    )}
                                </select>
                            </IconField>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="md:col-span-1">
                                    <label className="block text-[11px] font-black uppercase tracking-widest text-indigo-500 mb-2 pl-2">Valor (R$)</label>
                                    <div className={`flex items-center bg-slate-50 dark:bg-slate-800 border ${txType === 'receita' ? 'border-emerald-200' : 'border-rose-200'} dark:border-slate-700 rounded-[18px] focus-within:ring-4 focus-within:ring-indigo-100 transition-all pl-4 pr-2`}>
                                        <DollarSign className={`w-4 h-4 ${txType === 'receita' ? 'text-emerald-500' : 'text-rose-500'}`} />
                                        <CurrencyInput 
                                            required 
                                            value={value} 
                                            onChange={(e) => setValue(e.target.value)}
                                            placeholder="0,00"
                                            className={INPUT_INNER} 
                                            style={WP_RESET}
                                        />
                                    </div>
                                </div>

                                <IconField label="Vencimento" icon={<svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"/></svg>}>
                                    <input 
                                        type="date" 
                                        required 
                                        value={dueDate} 
                                        onChange={(e) => setDueDate(e.target.value)}
                                        className={INPUT_INNER} 
                                        style={WP_RESET}
                                    />
                                </IconField>
                            </div>

                            <IconField label="Descrição" icon={<svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path d="M4 6h16M4 12h16M4 18h7"/></svg>}>
                                <textarea 
                                    required
                                    value={description} 
                                    onChange={(e) => setDescription(e.target.value)}
                                    placeholder="Ex: Aquisição de licença de software"
                                    rows="2"
                                    className={INPUT_INNER} 
                                    style={WP_RESET}
                                />
                            </IconField>

                            <div className="flex gap-4 pt-4">
                                <button type="button" onClick={() => setShowCreateModal(false)} className="flex-1 py-4 rounded-[20px] bg-slate-100 dark:bg-slate-800 text-slate-500 font-bold uppercase tracking-widest text-[11px] hover:bg-slate-200 transition-all">Cancelar</button>
                                <button type="submit" className="flex-[2] py-4 rounded-[20px] bg-indigo-600 text-white font-bold uppercase tracking-widest text-[11px] hover:bg-black shadow-xl transition-all">
                                    GRAVAR LANÇAMENTO
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};
