import React, { useState, useEffect } from 'react';
import { DollarSign, CheckCircle, Ban, Trash2, Plus, RefreshCw, AlertCircle, Calendar, AlignLeft, Tags, Pencil, Undo2 } from 'lucide-react';
import { ContasPagarModal } from './ContasPagarModal';

export const ContasPagar = () => {
    const [bills, setBills] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [refreshTrigger, setRefreshTrigger] = useState(0);
    const [filterStatus, setFilterStatus] = useState('all');
    const [dateFilter, setDateFilter] = useState('all');
    const [customStart, setCustomStart] = useState('');
    const [customEnd, setCustomEnd] = useState('');
    const [editBill, setEditBill] = useState(null);

    const fetchBills = async () => {
        setLoading(true);
        try {
            let start = '';
            let end = '';
            const today = new Date();
            
            if (dateFilter === 'hoje') {
                const yyyy = today.getFullYear();
                const mm = String(today.getMonth() + 1).padStart(2, '0');
                const dd = String(today.getDate()).padStart(2, '0');
                start = `${yyyy}-${mm}-${dd}`;
                end = `${yyyy}-${mm}-${dd}`;
            } else if (dateFilter === 'semana') {
                const day = today.getDay();
                const diffToMonday = today.getDate() - day + (day === 0 ? -6 : 1);
                const monday = new Date(today.setDate(diffToMonday));
                const sunday = new Date(monday);
                sunday.setDate(monday.getDate() + 6);
                
                const formatDateLocal = (d) => {
                    const y = d.getFullYear();
                    const m = String(d.getMonth() + 1).padStart(2, '0');
                    const dayStr = String(d.getDate()).padStart(2, '0');
                    return `${y}-${m}-${dayStr}`;
                };
                
                start = formatDateLocal(monday);
                end = formatDateLocal(sunday);
            } else if (dateFilter === 'mes') {
                const y = today.getFullYear();
                const m = today.getMonth();
                const firstDay = new Date(y, m, 1);
                const lastDay = new Date(y, m + 1, 0);
                
                const formatDateLocal = (d) => {
                    const yr = d.getFullYear();
                    const mn = String(d.getMonth() + 1).padStart(2, '0');
                    const dayStr = String(d.getDate()).padStart(2, '0');
                    return `${yr}-${mn}-${dayStr}`;
                };
                
                start = formatDateLocal(firstDay);
                end = formatDateLocal(lastDay);
            } else if (dateFilter === 'custom') {
                start = customStart;
                end = customEnd;
            }

            let url = `${window.AcroCRMData.apiUrl}/bills?status=${filterStatus}`;
            if (start) url += `&start_date=${start}`;
            if (end) url += `&end_date=${end}`;

            const res = await fetch(url, {
                headers: { 'X-WP-Nonce': window.AcroCRMData.nonce }
            });
            if (res.ok) {
                setBills(await res.json());
            }
        } catch (e) {
            console.error(e);
        }
        setLoading(false);
    };

    useEffect(() => {
        if (dateFilter === 'custom' && (!customStart || !customEnd)) return;
        fetchBills();
    }, [refreshTrigger, filterStatus, dateFilter, customStart, customEnd]);

    const handleSaveBill = async (data) => {
        try {
            const isEditing = !!editBill;
            const url = isEditing 
                ? `${window.AcroCRMData.apiUrl}/bills/${editBill.id}`
                : `${window.AcroCRMData.apiUrl}/bills`;
            
            const res = await fetch(url, {
                method: isEditing ? 'PUT' : 'POST',
                headers: { 
                    'Content-Type': 'application/json',
                    'X-WP-Nonce': window.AcroCRMData.nonce 
                },
                body: JSON.stringify(data)
            });
            if (res.ok) {
                setEditBill(null);
                setRefreshTrigger(prev => prev + 1);
            }
        } catch (e) {
            console.error(e);
        }
    };

    const handlePay = async (id) => {
        try {
            const res = await fetch(`${window.AcroCRMData.apiUrl}/bills/${id}/pay`, {
                method: 'PUT',
                headers: { 'X-WP-Nonce': window.AcroCRMData.nonce }
            });
            if (res.ok) setRefreshTrigger(prev => prev + 1);
        } catch (e) {
            console.error(e);
        }
    };

    const handleRevert = async (id) => {
        try {
            const res = await fetch(`${window.AcroCRMData.apiUrl}/bills/${id}/revert`, {
                method: 'PUT',
                headers: { 'X-WP-Nonce': window.AcroCRMData.nonce }
            });
            if (res.ok) setRefreshTrigger(prev => prev + 1);
        } catch (e) {
            console.error(e);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Deseja realmente excluir esta conta?")) return;
        try {
            const res = await fetch(`${window.AcroCRMData.apiUrl}/bills/${id}`, {
                method: 'DELETE',
                headers: { 'X-WP-Nonce': window.AcroCRMData.nonce }
            });
            if (res.ok) setRefreshTrigger(prev => prev + 1);
        } catch (e) {
            console.error(e);
        }
    };

    const formatCurrency = (val) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val);
    const formatDate = (dateStr) => {
        if (!dateStr) return '--';
        const d = new Date(dateStr);
        return new Intl.DateTimeFormat('pt-BR').format(d);
    };

    // Resumo
    const totalPendente = bills.filter(b => b.status === 'pendente').reduce((acc, curr) => acc + parseFloat(curr.value), 0);
    const totalPago = bills.filter(b => b.status === 'pago').reduce((acc, curr) => acc + parseFloat(curr.value), 0);

    return (
        <div className="w-full flex flex-col min-h-screen p-6 md:p-8 space-y-6 animate-fade-in">
            {/* HEADER */}
            <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                <div className="flex items-center gap-5">
                    <div className="w-14 h-14 bg-indigo-600 dark:bg-slate-900 rounded-[20px] flex items-center justify-center shadow-xl ring-8 ring-slate-50 dark:ring-slate-800">
                        <DollarSign className="w-7 h-7 text-white dark:text-indigo-400" />
                    </div>
                    <div>
                        <h1 className="text-3xl font-black text-slate-800 dark:text-white tracking-tight">Contas a Pagar</h1>
                        <p className="text-sm font-semibold text-slate-500 mt-1 uppercase tracking-wider">Gestão Financeira</p>
                    </div>
                </div>
                <div className="flex items-center gap-3 w-full md:w-auto">
                    <button onClick={() => setRefreshTrigger(prev => prev + 1)} className="p-4 bg-white dark:bg-slate-800 text-slate-400 hover:text-indigo-600 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 transition-all">
                        <RefreshCw className="w-5 h-5" />
                    </button>
                    <button onClick={() => setShowModal(true)} className="flex-1 md:flex-none flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-8 py-4 rounded-[22px] font-black uppercase text-[13px] tracking-widest shadow-xl shadow-indigo-200 dark:shadow-none transition-all">
                        <Plus className="w-5 h-5" /> Nova Conta
                    </button>
                </div>
            </header>

            {/* SUMMARY CARDS */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-white dark:bg-slate-800 rounded-[24px] p-6 shadow-sm border border-slate-200 dark:border-slate-700 flex items-center justify-between">
                    <div>
                        <p className="text-xs font-black text-slate-400 uppercase tracking-widest mb-1">Total Pendente</p>
                        <h3 className="text-2xl font-black text-slate-800 dark:text-white">{formatCurrency(totalPendente)}</h3>
                    </div>
                    <div className="w-12 h-12 bg-amber-50 dark:bg-amber-900/20 rounded-full flex items-center justify-center">
                        <AlertCircle className="w-6 h-6 text-amber-500" />
                    </div>
                </div>
                <div className="bg-white dark:bg-slate-800 rounded-[24px] p-6 shadow-sm border border-slate-200 dark:border-slate-700 flex items-center justify-between">
                    <div>
                        <p className="text-xs font-black text-slate-400 uppercase tracking-widest mb-1">Total Pago</p>
                        <h3 className="text-2xl font-black text-slate-800 dark:text-white">{formatCurrency(totalPago)}</h3>
                    </div>
                    <div className="w-12 h-12 bg-emerald-50 dark:bg-emerald-900/20 rounded-full flex items-center justify-center">
                        <CheckCircle className="w-6 h-6 text-emerald-500" />
                    </div>
                </div>
            </div>

            {/* TAB BAR & DATE FILTER */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div className="flex space-x-2 p-1.5 bg-slate-200/50 dark:bg-slate-800 rounded-[20px] w-full max-w-sm shrink-0">
                    <button onClick={() => setFilterStatus('all')} className={`flex-1 py-3 text-[12px] font-black uppercase tracking-wider rounded-2xl transition-all ${filterStatus === 'all' ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-white shadow-sm' : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'}`}>Todos</button>
                    <button onClick={() => setFilterStatus('pendente')} className={`flex-1 py-3 text-[12px] font-black uppercase tracking-wider rounded-2xl transition-all ${filterStatus === 'pendente' ? 'bg-white dark:bg-slate-700 text-amber-600 dark:text-amber-400 shadow-sm' : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'}`}>Pendentes</button>
                    <button onClick={() => setFilterStatus('pago')} className={`flex-1 py-3 text-[12px] font-black uppercase tracking-wider rounded-2xl transition-all ${filterStatus === 'pago' ? 'bg-white dark:bg-slate-700 text-emerald-600 dark:text-emerald-400 shadow-sm' : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'}`}>Pagos</button>
                </div>

                <div className="flex flex-wrap items-center gap-3 w-full md:w-auto bg-slate-200/50 dark:bg-slate-800/80 p-2 rounded-[20px] border border-slate-200/20 dark:border-slate-700/50">
                    <div className="flex items-center gap-2 pl-2">
                        <Calendar className="w-4 h-4 text-slate-400" />
                        <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 dark:text-slate-500">Período:</span>
                    </div>
                    <select value={dateFilter} onChange={e => setDateFilter(e.target.value)} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-[11px] font-bold text-slate-700 dark:text-white px-3 py-2 rounded-xl outline-none cursor-pointer">
                        <option value="all">Sem Filtro</option>
                        <option value="hoje">Hoje</option>
                        <option value="semana">Esta Semana</option>
                        <option value="mes">Este Mês</option>
                        <option value="custom">Personalizado</option>
                    </select>

                    {dateFilter === 'custom' && (
                        <div className="flex items-center gap-2">
                            <input type="date" value={customStart} onChange={e => setCustomStart(e.target.value)} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-[11px] font-bold text-slate-700 dark:text-white px-2.5 py-1.5 rounded-xl outline-none" />
                            <span className="text-[10px] font-bold text-slate-400 uppercase">a</span>
                            <input type="date" value={customEnd} onChange={e => setCustomEnd(e.target.value)} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-[11px] font-bold text-slate-700 dark:text-white px-2.5 py-1.5 rounded-xl outline-none" />
                        </div>
                    )}
                </div>
            </div>

            {/* LIST */}
            <div className="bg-white dark:bg-slate-800 rounded-[24px] shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-slate-50 dark:bg-slate-900/50 border-b border-slate-100 dark:border-slate-700/50">
                                <th className="py-4 px-6 text-[10px] font-black text-slate-400 uppercase tracking-widest whitespace-nowrap">Descrição</th>
                                <th className="py-4 px-6 text-[10px] font-black text-slate-400 uppercase tracking-widest whitespace-nowrap">Vencimento</th>
                                <th className="py-4 px-6 text-[10px] font-black text-slate-400 uppercase tracking-widest whitespace-nowrap">Valor</th>
                                <th className="py-4 px-6 text-[10px] font-black text-slate-400 uppercase tracking-widest whitespace-nowrap">Status</th>
                                <th className="py-4 px-6 text-[10px] font-black text-slate-400 uppercase tracking-widest whitespace-nowrap">Ações</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-700/50">
                            {loading ? (
                                <tr><td colSpan="5" className="p-8 text-center text-slate-500 text-sm font-semibold">Carregando...</td></tr>
                            ) : bills.length === 0 ? (
                                <tr><td colSpan="5" className="p-12 text-center text-slate-500 text-sm font-semibold">Nenhuma conta encontrada.</td></tr>
                            ) : bills.map((bill) => (
                                <tr key={bill.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-700/20 transition-colors group">
                                    <td className="py-5 px-6">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center flex-shrink-0">
                                                <AlignLeft className="w-4 h-4 text-slate-400" />
                                            </div>
                                            <div>
                                                <p className="text-[13px] font-bold text-slate-800 dark:text-slate-200">{bill.description}</p>
                                                <div className="flex gap-2 mt-1">
                                                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider">{bill.category}</span>
                                                    {parseInt(bill.is_fixed) === 1 && <span className="bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 text-[9px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full">Fixa</span>}
                                                </div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="py-5 px-6 whitespace-nowrap">
                                        <div className="flex items-center gap-2 text-[13px] font-bold text-slate-600 dark:text-slate-300">
                                            <Calendar className="w-4 h-4 text-slate-400" />
                                            {formatDate(bill.due_date)}
                                        </div>
                                    </td>
                                    <td className="py-5 px-6 whitespace-nowrap">
                                        <p className="text-[14px] font-black text-slate-800 dark:text-white">{formatCurrency(bill.value)}</p>
                                    </td>
                                    <td className="py-5 px-6 whitespace-nowrap">
                                        {bill.status === 'pago' ? (
                                            <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 text-[11px] font-black uppercase tracking-widest rounded-full">
                                                <CheckCircle className="w-3.5 h-3.5" /> Pago
                                            </span>
                                        ) : (
                                            <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-amber-50 dark:bg-amber-900/20 text-amber-600 text-[11px] font-black uppercase tracking-widest rounded-full">
                                                <AlertCircle className="w-3.5 h-3.5" /> Pendente
                                            </span>
                                        )}
                                    </td>
                                    <td className="py-5 px-6 whitespace-nowrap">
                                        <div className="flex items-center gap-2">
                                            {bill.status !== 'pago' ? (
                                                <button onClick={() => handlePay(bill.id)} className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-50 dark:bg-emerald-950/30 hover:bg-emerald-100 dark:hover:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 rounded-xl text-xs font-bold transition-all shadow-sm" title="Baixar Pagamento">
                                                    <CheckCircle className="w-3.5 h-3.5" /> Baixar
                                                </button>
                                            ) : (
                                                <button onClick={() => handleRevert(bill.id)} className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 dark:bg-slate-700/50 hover:bg-slate-200 dark:hover:bg-slate-650 text-slate-600 dark:text-slate-350 rounded-xl text-xs font-bold transition-all shadow-sm" title="Estornar / Reverter Pagamento">
                                                    <Undo2 className="w-3.5 h-3.5" /> Reverter
                                                </button>
                                            )}
                                            <button onClick={() => { setEditBill(bill); setShowModal(true); }} className="p-2 text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-slate-50 dark:hover:bg-slate-700 rounded-xl transition-colors" title="Editar Conta">
                                                <Pencil className="w-5 h-5" />
                                            </button>
                                            <button onClick={() => handleDelete(bill.id)} className="p-2 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-900/20 rounded-xl transition-colors" title="Excluir Conta">
                                                <Trash2 className="w-5 h-5" />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            <ContasPagarModal isOpen={showModal} onClose={() => { setShowModal(false); setEditBill(null); }} onSave={handleSaveBill} editData={editBill} />
        </div>
    );
};
