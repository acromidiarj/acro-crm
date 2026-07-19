import React, { useState } from 'react';
import { X, Calendar, DollarSign, AlignLeft, Tags, AlertCircle, FileText } from 'lucide-react';
import { CurrencyInput } from './CurrencyInput';

const WP_RESET = { border: 'none', boxShadow: 'none', background: 'transparent', outline: 'none' };
const INPUT_INNER = "flex-1 py-3 pr-4 bg-transparent outline-none text-slate-800 dark:text-white font-semibold text-[13px] placeholder:text-slate-400 min-w-0";

const IconField = ({ label, icon, children }) => (
  <div>
    <label className="block text-[10px] font-black text-indigo-500 uppercase tracking-widest mb-1.5 ml-2">{label}</label>
    <div className="flex items-center bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700/50 rounded-2xl focus-within:bg-white dark:bg-slate-900 focus-within:ring-2 focus-within:ring-indigo-100 dark:focus-within:ring-indigo-900/50 transition-all shadow-sm">
      <span className="pl-3 pr-2 text-slate-400 flex-shrink-0">{icon}</span>
      {children}
    </div>
  </div>
);

export const ContasPagarModal = ({ isOpen, onClose, onSave, editData }) => {
    const [description, setDescription] = useState('');
    const [value, setValue] = useState('');
    const [dueDate, setDueDate] = useState('');
    const [category, setCategory] = useState('geral');
    const [isFixed, setIsFixed] = useState(false);
    const [occurrence, setOccurrence] = useState('unica');
    const [installments, setInstallments] = useState(2);
    const [loading, setLoading] = useState(false);

    React.useEffect(() => {
        if (editData) {
            setDescription(editData.description || '');
            setValue(editData.value || '');
            const dateStr = editData.due_date ? editData.due_date.split(' ')[0] : '';
            setDueDate(dateStr);
            setCategory(editData.category || 'geral');
            setIsFixed(parseInt(editData.is_fixed) === 1);
            setOccurrence(editData.occurrence || 'unica');
            setInstallments(editData.total_installments || 2);
        } else {
            setDescription('');
            setValue('');
            setDueDate('');
            setCategory('geral');
            setIsFixed(false);
            setOccurrence('unica');
            setInstallments(2);
        }
    }, [editData, isOpen]);

    if (!isOpen) return null;

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            await onSave({
                description,
                value,
                due_date: dueDate,
                category,
                is_fixed: isFixed ? 1 : 0,
                occurrence,
                total_installments: occurrence === 'parcelada' ? installments : 1
            });
            onClose();
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-end bg-slate-900/40 backdrop-blur-sm">
            <div className="w-full max-w-md h-full bg-white dark:bg-[#0D1117] shadow-2xl flex flex-col animate-slide-in-right border-l border-slate-200 dark:border-slate-800">
                
                {/* HEADER */}
                <div className="flex items-center justify-between p-6 border-b border-slate-100 dark:border-slate-800/50 bg-slate-50/50 dark:bg-[#161B22]/50">
                    <div>
                        <h2 className="text-lg font-black text-slate-800 dark:text-white uppercase tracking-wider">
                            {editData ? 'Editar Conta' : 'Nova Conta'}
                        </h2>
                        <p className="text-xs text-slate-500 font-medium mt-1">
                            {editData ? 'Atualize as informações' : 'Lançamento de despesa'}
                        </p>
                    </div>
                    <button onClick={onClose} className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-full transition-colors">
                        <X className="w-5 h-5" />
                    </button>
                </div>

                {/* BODY */}
                <div className="flex-1 overflow-y-auto p-6">
                    <form id="bill-form" onSubmit={handleSubmit} className="space-y-5">
                        
                        <IconField label="Descrição" icon={<AlignLeft className="w-4 h-4"/>}>
                            <input type="text" required value={description} onChange={e => setDescription(e.target.value)} placeholder="Ex: Energia Elétrica" className={INPUT_INNER} style={WP_RESET} />
                        </IconField>

                        <div className="grid grid-cols-2 gap-4">
                            <IconField label="Valor (R$)" icon={<DollarSign className="w-4 h-4 text-emerald-500"/>}>
                                <CurrencyInput required value={value} onChange={e => setValue(e.target.value)} placeholder="0,00" className={INPUT_INNER} style={WP_RESET} />
                            </IconField>
                            <IconField label="Vencimento" icon={<Calendar className="w-4 h-4 text-indigo-500"/>}>
                                <input type="date" required value={dueDate} onChange={e => setDueDate(e.target.value)} className={INPUT_INNER} style={WP_RESET} />
                            </IconField>
                        </div>

                        <IconField label="Categoria" icon={<Tags className="w-4 h-4"/>}>
                            <select value={category} onChange={e => setCategory(e.target.value)} className={INPUT_INNER} style={WP_RESET}>
                                <option value="geral">Geral</option>
                                <option value="operacional">Operacional</option>
                                <option value="impostos">Impostos</option>
                                <option value="marketing">Marketing</option>
                                <option value="pessoal">Pessoal</option>
                            </select>
                        </IconField>

                        <div className="p-4 rounded-2xl bg-indigo-50/50 dark:bg-indigo-900/10 border border-indigo-100 dark:border-indigo-800/30 space-y-4">
                            <label className="flex items-center gap-3 cursor-pointer">
                                <input type="checkbox" checked={isFixed} onChange={e => setIsFixed(e.target.checked)} className="w-4 h-4 text-indigo-600 rounded border-slate-300 focus:ring-indigo-500" />
                                <span className="text-[13px] font-bold text-slate-700 dark:text-slate-300">Despesa Fixa</span>
                            </label>

                            <div className="space-y-1">
                                <label className="block text-[10px] font-black text-indigo-500 uppercase tracking-widest ml-2 mb-1">Frequência</label>
                                <select value={occurrence} onChange={e => setOccurrence(e.target.value)} className="w-full py-2.5 px-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-[13px] font-semibold text-slate-700 dark:text-slate-200 outline-none focus:ring-2 focus:ring-indigo-500/50">
                                    <option value="unica">Única</option>
                                    <option value="mensal">Mensal Recorrente</option>
                                    <option value="parcelada">Parcelada</option>
                                </select>
                            </div>

                            {occurrence === 'parcelada' && (
                                <IconField label="Quantidade de Parcelas" icon={<FileText className="w-4 h-4"/>}>
                                    <input type="number" min="2" max="600" required value={installments} onChange={e => setInstallments(e.target.value)} className={INPUT_INNER} style={WP_RESET} />
                                </IconField>
                            )}
                        </div>

                    </form>
                </div>

                {/* FOOTER */}
                <div className="p-6 border-t border-slate-100 dark:border-slate-800/50 bg-slate-50/50 dark:bg-[#161B22]/50">
                    <button type="submit" form="bill-form" disabled={loading} className="w-full flex items-center justify-center gap-2 py-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-[20px] text-[13px] font-black uppercase tracking-widest shadow-lg shadow-indigo-200 dark:shadow-none transition-all disabled:opacity-50">
                        {loading ? 'Salvando...' : editData ? 'Salvar Alterações' : 'Salvar Conta a Pagar'}
                    </button>
                </div>

            </div>
        </div>
    );
};
