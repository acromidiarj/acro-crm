import React, { useState, useEffect } from 'react';
import { X, CheckSquare, Square, Calendar, ArrowRightLeft, Sparkles } from 'lucide-react';

export const CRMToERPHandoffModal = ({ isOpen, onClose, lead, onCompleted }) => {
    const [createContract, setCreateContract] = useState(false);
    const [contractPeriodicity, setContractPeriodicity] = useState('mensal');
    const [createOS, setCreateOS] = useState(true);
    const [osDueDate, setOsDueDate] = useState('');
    const [createReceivable, setCreateReceivable] = useState(true);
    const [receivableDueDate, setReceivableDueDate] = useState('');
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (isOpen) {
            const nextWeek = new Date();
            nextWeek.setDate(nextWeek.getDate() + 7);
            setOsDueDate(nextWeek.toISOString().split('T')[0]);

            const today = new Date();
            setReceivableDueDate(today.toISOString().split('T')[0]);

            setCreateContract(false);
            setCreateOS(true);
            setCreateReceivable(true);
            setContractPeriodicity('mensal');
        }
    }, [isOpen]);

    if (!isOpen || !lead) return null;

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(false);
        try {
            setLoading(true);
            const res = await fetch(`${window.AcroCRMData.apiUrl}/leads/${lead.id}/convert-erp`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-WP-Nonce': window.AcroCRMData.nonce
                },
                body: JSON.stringify({
                    create_contract: createContract,
                    contract_periodicity: contractPeriodicity,
                    create_os: createOS,
                    os_due_date: osDueDate,
                    create_receivable: createReceivable,
                    receivable_due_date: receivableDueDate
                })
            });

            if (res.ok) {
                if (onCompleted) onCompleted();
                onClose();
            }
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const formatCurrency = (val) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val);

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
            <div className="w-full max-w-lg bg-white dark:bg-[#0D1117] rounded-[32px] shadow-2xl overflow-hidden border border-slate-200 dark:border-slate-800 animate-scale-in">
                
                {/* HEADER */}
                <div className="p-6 border-b border-slate-100 dark:border-slate-800/50 bg-slate-50/50 dark:bg-[#161B22]/50 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
                            <Sparkles className="w-5 h-5" />
                        </div>
                        <div>
                            <h2 className="text-[16px] font-black text-slate-800 dark:text-white uppercase tracking-wider">
                                Conversão para o ERP
                            </h2>
                            <p className="text-[11px] text-slate-400 font-bold uppercase tracking-wider mt-0.5">
                                Lead: {lead.name} • {formatCurrency(lead.value)}
                            </p>
                        </div>
                    </div>
                    <button onClick={onClose} className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-full transition-colors">
                        <X className="w-5 h-5" />
                    </button>
                </div>

                {/* FORM */}
                <form onSubmit={handleSubmit} className="p-6 space-y-6">
                    <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                        Selecione quais registros deseja gerar automaticamente no ERP para este cliente de forma integrada:
                    </p>

                    <div className="space-y-4">
                        
                        {/* OPÇÃO 1: CONTRATO */}
                        <div className={`p-4 rounded-2xl border transition-all ${createContract ? 'bg-indigo-50/30 dark:bg-indigo-950/10 border-indigo-200 dark:border-indigo-900/50' : 'bg-slate-50/30 dark:bg-slate-900/30 border-slate-200 dark:border-slate-800'}`}>
                            <div className="flex items-start justify-between cursor-pointer" onClick={() => setCreateContract(!createContract)}>
                                <div className="flex gap-3">
                                    <div className="mt-0.5 text-indigo-600 dark:text-indigo-400">
                                        {createContract ? <CheckSquare className="w-5 h-5" /> : <Square className="w-5 h-5 text-slate-400" />}
                                    </div>
                                    <div>
                                        <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200">Gerar Contrato de Assinatura</h4>
                                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Para serviços de recorrência mensal, semanal ou trimestral.</p>
                                    </div>
                                </div>
                            </div>
                            {createContract && (
                                <div className="mt-4 pl-8 grid grid-cols-2 gap-4 animate-fadeIn">
                                    <div>
                                        <label className="block text-[9px] font-black text-indigo-500 uppercase tracking-widest mb-1.5">Periodicidade</label>
                                        <select value={contractPeriodicity} onChange={e => setContractPeriodicity(e.target.value)} className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-bold text-slate-700 dark:text-white px-3 py-2.5 rounded-xl outline-none">
                                            <option value="semanal">Semanal</option>
                                            <option value="mensal">Mensal</option>
                                            <option value="trimestral">Trimestral</option>
                                        </select>
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* OPÇÃO 2: ORDEM DE SERVIÇO (OS) */}
                        <div className={`p-4 rounded-2xl border transition-all ${createOS ? 'bg-indigo-50/30 dark:bg-indigo-950/10 border-indigo-200 dark:border-indigo-900/50' : 'bg-slate-50/30 dark:bg-slate-900/30 border-slate-200 dark:border-slate-800'}`}>
                            <div className="flex items-start justify-between cursor-pointer" onClick={() => setCreateOS(!createOS)}>
                                <div className="flex gap-3">
                                    <div className="mt-0.5 text-indigo-600 dark:text-indigo-400">
                                        {createOS ? <CheckSquare className="w-5 h-5" /> : <Square className="w-5 h-5 text-slate-400" />}
                                    </div>
                                    <div>
                                        <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200">Criar Ordem de Serviço (OS)</h4>
                                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Abre um chamado operacional para entrega do projeto/serviço.</p>
                                    </div>
                                </div>
                            </div>
                            {createOS && (
                                <div className="mt-4 pl-8 grid grid-cols-2 gap-4 animate-fadeIn">
                                    <div>
                                        <label className="block text-[9px] font-black text-indigo-500 uppercase tracking-widest mb-1.5">Prazo de Entrega</label>
                                        <div className="flex items-center bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2">
                                            <Calendar className="w-4 h-4 text-slate-400 mr-2 flex-shrink-0" />
                                            <input type="date" required value={osDueDate} onChange={e => setOsDueDate(e.target.value)} className="bg-transparent border-none outline-none text-xs font-bold text-slate-700 dark:text-white w-full" />
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* OPÇÃO 3: CONTA A RECEBER */}
                        <div className={`p-4 rounded-2xl border transition-all ${createReceivable ? 'bg-indigo-50/30 dark:bg-indigo-950/10 border-indigo-200 dark:border-indigo-900/50' : 'bg-slate-50/30 dark:bg-slate-900/30 border-slate-200 dark:border-slate-800'}`}>
                            <div className="flex items-start justify-between cursor-pointer" onClick={() => setCreateReceivable(!createReceivable)}>
                                <div className="flex gap-3">
                                    <div className="mt-0.5 text-indigo-600 dark:text-indigo-400">
                                        {createReceivable ? <CheckSquare className="w-5 h-5" /> : <Square className="w-5 h-5 text-slate-400" />}
                                    </div>
                                    <div>
                                        <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200">Gerar Lançamento Financeiro</h4>
                                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Registra a entrada de receita correspondente no Contas a Receber.</p>
                                    </div>
                                </div>
                            </div>
                            {createReceivable && (
                                <div className="mt-4 pl-8 grid grid-cols-2 gap-4 animate-fadeIn">
                                    <div>
                                        <label className="block text-[9px] font-black text-indigo-500 uppercase tracking-widest mb-1.5">Vencimento da Fatura</label>
                                        <div className="flex items-center bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2">
                                            <Calendar className="w-4 h-4 text-slate-400 mr-2 flex-shrink-0" />
                                            <input type="date" required value={receivableDueDate} onChange={e => setReceivableDueDate(e.target.value)} className="bg-transparent border-none outline-none text-xs font-bold text-slate-700 dark:text-white w-full" />
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>

                    </div>

                    {/* BUTTONS */}
                    <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800/50">
                        <button type="button" onClick={onClose} className="px-5 py-3 rounded-2xl border border-slate-200 dark:border-slate-800 text-xs font-bold text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-900 transition-all">
                            Cancelar
                        </button>
                        <button type="submit" disabled={loading || (!createContract && !createOS && !createReceivable)} className="px-6 py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-xs font-bold transition-all shadow-lg flex items-center gap-2">
                            {loading ? 'Processando...' : 'Confirmar e Integrar'}
                            <ArrowRightLeft className="w-4 h-4" />
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};
