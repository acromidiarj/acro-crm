import React, { useState, useEffect } from 'react';
import { Kanban, Plus, ListTodo, ClipboardList, Check, Clock, ShieldCheck, DollarSign, Wrench, Trash2 } from 'lucide-react';
import { CurrencyInput } from './CurrencyInput';
import { 
  DndContext, DragOverlay, closestCorners, KeyboardSensor, 
  PointerSensor, useSensor, useSensors, useDroppable
} from '@dnd-kit/core';
import { 
  SortableContext, sortableKeyboardCoordinates, 
  verticalListSortingStrategy, useSortable 
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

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

const DroppableOSColumn = ({ id, items, title, count, children }) => {
    const { setNodeRef } = useDroppable({ id });
    return (
        <div className="flex-1 min-w-[300px] flex flex-col bg-slate-100/50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-[35px] p-4">
            <div className="flex justify-between items-center mb-4 px-2 shrink-0">
                <h3 className="text-sm font-black text-slate-700 dark:text-slate-300">{title}</h3>
                <span className="bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400 text-xs font-black px-2.5 py-1 rounded-full">{count}</span>
            </div>
            <div ref={setNodeRef} className="flex-1 overflow-y-auto space-y-4 pr-1 scrollbar-thin">
                <SortableContext items={items.map(i => i.id.toString())} strategy={verticalListSortingStrategy}>
                    {children}
                </SortableContext>
            </div>
        </div>
    );
};

const OSCardContent = ({ os, onChecklist, onMove, status }) => (
    <>
        <div>
            <span className="text-[10px] font-black uppercase text-indigo-500">OS #{os.id}</span>
            <h4 className="font-bold text-slate-800 dark:text-slate-200 truncate mt-0.5">{os.client_name}</h4>
            <p className="text-xs text-slate-400 dark:text-slate-500 mt-1 line-clamp-2">{os.description || 'Sem descrição.'}</p>
        </div>
        <div className="flex items-center justify-between text-xs text-slate-400">
            <span className="font-semibold text-slate-600 dark:text-slate-400">Técnico: {os.pro_name}</span>
            <span className="font-bold text-slate-800 dark:text-slate-300">R$ {parseFloat(os.value).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
        </div>
        <div className="flex justify-between items-center border-t border-slate-100 dark:border-slate-800/60 pt-3">
            <button 
                onPointerDown={(e) => e.stopPropagation()}
                onClick={() => onChecklist(os)}
                className="flex items-center gap-1 text-[11px] font-black text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/40 px-3 py-1.5 rounded-full hover:opacity-90"
            >
                <ListTodo className="w-3.5 h-3.5" /> Checklist
            </button>
            <div className="flex items-center gap-1.5">
                {status !== 'aberta' && (
                    <button 
                        onPointerDown={(e) => e.stopPropagation()}
                        onClick={() => onMove(os.id, status === 'concluida' ? 'execucao' : 'aberta')}
                        className="text-[10px] font-bold text-slate-400 hover:text-slate-600 px-2 py-1"
                    >
                        Voltar
                    </button>
                )}
                {status !== 'concluida' && (
                    <button 
                        onPointerDown={(e) => e.stopPropagation()}
                        onClick={() => onMove(os.id, status === 'aberta' ? 'execucao' : 'concluida')}
                        className="text-[11px] font-black text-white bg-indigo-600 hover:bg-indigo-700 px-3 py-1.5 rounded-full"
                    >
                        Avançar
                    </button>
                )}
            </div>
        </div>
    </>
);

const SortableOSCard = ({ os, onChecklist, onMove, status }) => {
    const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
        id: os.id.toString(),
        data: { type: 'OS', os }
    });

    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
        opacity: isDragging ? 0.4 : 1,
        zIndex: isDragging ? 999 : 1,
    };

    return (
        <div 
            ref={setNodeRef} 
            style={style} 
            {...attributes} 
            {...listeners} 
            className="p-5 bg-white dark:bg-slate-900 rounded-[30px] border border-slate-200 dark:border-slate-800/60 shadow-sm flex flex-col gap-3 group hover:border-slate-300 dark:hover:border-slate-700 transition-all cursor-grab active:cursor-grabbing"
        >
            <OSCardContent os={os} onChecklist={onChecklist} onMove={onMove} status={status} />
        </div>
    );
};

export const KanbanOS = () => {
    const [clients, setClients] = useState([]);
    const [pros, setPros] = useState([]);
    const [osList, setOsList] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [activeId, setActiveId] = useState(null);

    // Form states
    const [clientId, setClientId] = useState('');
    const [proId, setProId] = useState('');
    const [value, setValue] = useState('');
    const [description, setDescription] = useState('');
    const [dueDate, setDueDate] = useState('');
    const [tasksInput, setTasksInput] = useState('');

    // Modal de Checklist
    const [selectedOS, setSelectedOS] = useState(null);
    const [checklistTasks, setChecklistTasks] = useState([]);
    const [newTaskText, setNewTaskText] = useState('');

    const statuses = ['aberta', 'execucao', 'concluida'];

    const fetchData = async () => {
        setLoading(true);
        try {
            const [resClients, resPros, resOS] = await Promise.all([
                fetch(`${window.AcroCRMData.apiUrl}/clients`, { headers: { 'X-WP-Nonce': window.AcroCRMData.nonce } }),
                fetch(`${window.AcroCRMData.apiUrl}/pros`, { headers: { 'X-WP-Nonce': window.AcroCRMData.nonce } }),
                fetch(`${window.AcroCRMData.apiUrl}/os`, { headers: { 'X-WP-Nonce': window.AcroCRMData.nonce } })
            ]);
            if (resClients.ok && resPros.ok && resOS.ok) {
                const clientsData = await resClients.json();
                setClients(Array.isArray(clientsData) ? clientsData : (clientsData.clients || []));
                setPros(await resPros.json());
                setOsList(await resOS.json());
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

    const handleCreateOS = async (e) => {
        e.preventDefault();
        const tasks = tasksInput.split('\n').filter(t => t.trim() !== '');

        try {
            const response = await fetch(`${window.AcroCRMData.apiUrl}/os`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-WP-Nonce': window.AcroCRMData.nonce
                },
                body: JSON.stringify({
                    client_id: parseInt(clientId),
                    pro_id: parseInt(proId) || 0,
                    value: parseFloat(value) || 0,
                    description,
                    due_date: dueDate.replace('T', ' '),
                    tasks
                })
            });

            if (response.ok) {
                setShowCreateModal(false);
                // Reset form
                setClientId('');
                setProId('');
                setValue('');
                setDescription('');
                setDueDate('');
                setTasksInput('');
                fetchData();
            }
        } catch (err) {
            console.error(err);
        }
    };

    const handleMoveStatus = async (osId, nextStatus) => {
        try {
            if (nextStatus === 'concluida') {
                const targetOS = osList.find(o => o.id === osId);
                if (targetOS && parseFloat(targetOS.value) > 0) {
                    const confirmFinance = window.confirm(
                        `Esta OS possui o valor de R$ ${parseFloat(targetOS.value).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}. Deseja gerar automaticamente uma Conta a Receber correspondente para este cliente no Financeiro?`
                    );
                    if (confirmFinance) {
                        try {
                            const todayStr = new Date().toISOString().split('T')[0];
                            await fetch(`${window.AcroCRMData.apiUrl}/transactions`, {
                                method: 'POST',
                                headers: {
                                    'Content-Type': 'application/json',
                                    'X-WP-Nonce': window.AcroCRMData.nonce
                                },
                                body: JSON.stringify({
                                    type: 'receita',
                                    entity_id: targetOS.client_id,
                                    value: targetOS.value,
                                    description: `Faturamento automático OS #${osId} - ${targetOS.description || 'Entrega'}`,
                                    due_date: todayStr
                                })
                            });
                        } catch (financeErr) {
                            console.error('Erro ao gerar conta a receber:', financeErr);
                        }
                    }
                }
            }

            const response = await fetch(`${window.AcroCRMData.apiUrl}/os/${osId}/status`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-WP-Nonce': window.AcroCRMData.nonce
                },
                body: JSON.stringify({ status: nextStatus })
            });
            if (response.ok) {
                fetchData();
            }
        } catch (err) {
            console.error(err);
        }
    };

    const handleOpenChecklist = async (os) => {
        setSelectedOS(os);
        try {
            const res = await fetch(`${window.AcroCRMData.apiUrl}/os/${os.id}/tasks`, {
                headers: { 'X-WP-Nonce': window.AcroCRMData.nonce }
            });
            if (res.ok) {
                setChecklistTasks(await res.json());
            }
        } catch (e) {
            console.error(e);
        }
    };

    const handleAddTask = async (e) => {
        if (e) e.preventDefault();
        if (!newTaskText.trim()) return;

        const newTask = {
            id: `new_${Date.now()}`,
            description: newTaskText.trim(),
            is_completed: 0
        };

        const updated = [...checklistTasks, newTask];
        setChecklistTasks(updated);
        setNewTaskText('');

        try {
            await fetch(`${window.AcroCRMData.apiUrl}/os/${selectedOS.id}/tasks`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-WP-Nonce': window.AcroCRMData.nonce
                },
                body: JSON.stringify({ tasks: updated })
            });
        } catch (e) {
            console.error(e);
        }
    };

    const handleRemoveTask = async (taskId) => {
        const updated = checklistTasks.filter(t => t.id !== taskId);
        setChecklistTasks(updated);

        try {
            await fetch(`${window.AcroCRMData.apiUrl}/os/${selectedOS.id}/tasks`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-WP-Nonce': window.AcroCRMData.nonce
                },
                body: JSON.stringify({ tasks: updated })
            });
        } catch (e) {
            console.error(e);
        }
    };

    const handleToggleTask = async (taskId) => {
        const updated = checklistTasks.map(t => t.id === taskId ? { ...t, is_completed: t.is_completed === 1 ? 0 : 1 } : t);
        setChecklistTasks(updated);

        try {
            await fetch(`${window.AcroCRMData.apiUrl}/os/${selectedOS.id}/tasks`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-WP-Nonce': window.AcroCRMData.nonce
                },
                body: JSON.stringify({ tasks: updated })
            });
        } catch (e) {
            console.error(e);
        }
    };

    const sensors = useSensors(
        useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
        useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
    );

    const handleDragStart = (event) => {
        setActiveId(event.active.id);
    };

    const handleDragEnd = (event) => {
        const { active, over } = event;
        setActiveId(null);
        if (!over) return;

        const activeOSId = parseInt(active.id);
        const overIdStr = String(over.id);
        
        const activeOS = osList.find(o => o.id === activeOSId);
        if (!activeOS) return;

        let newStatus = overIdStr; // default, maybe dropped on column
        if (['aberta', 'execucao', 'concluida'].includes(overIdStr)) {
            newStatus = overIdStr;
        } else {
            // dropped on another OS card
            const overOS = osList.find(o => o.id === parseInt(overIdStr));
            if (overOS) {
                newStatus = overOS.status;
            }
        }

        if (activeOS.status !== newStatus) {
            setOsList(prev => prev.map(o => o.id === activeOSId ? { ...o, status: newStatus } : o));
            handleMoveStatus(activeOSId, newStatus);
        }
    };

    const activeOS = activeId ? osList.find(o => o.id === parseInt(activeId)) : null;

    const getColumnTitle = (status) => {
        switch (status) {
            case 'aberta': return 'Abertas / Aguardando';
            case 'execucao': return 'Em Execução / Visita';
            case 'concluida': return 'Concluídas & Faturadas';
            default: return status;
        }
    };

    return (
        <div className="space-y-6 h-[calc(100vh-140px)] flex flex-col">
            <header className="w-full flex flex-col md:flex-row justify-between items-start md:items-center gap-6 shrink-0 mb-6">
                <div className="flex items-center gap-4 sm:gap-5">
                    <div className="w-12 h-12 md:w-16 md:h-16 bg-indigo-600 dark:bg-slate-900 rounded-[18px] md:rounded-[24px] flex items-center justify-center shadow-2xl ring-4 md:ring-8 ring-slate-50 dark:ring-slate-800 shrink-0">
                        <Wrench className="w-6 h-6 md:w-8 md:h-8 text-white dark:text-indigo-400" />
                    </div>
                    <div>
                        <h1 className="text-[28px] md:text-[32px] font-extrabold text-slate-900 dark:text-white tracking-[-0.02em] leading-tight">Operações (OS)</h1>
                        <p className="text-indigo-500 text-[9px] md:text-[10px] font-black uppercase tracking-[0.2em] mt-1">Fluxo operacional completo</p>
                    </div>
                </div>

                <button 
                    onClick={() => setShowCreateModal(true)}
                    className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm px-5 py-3 rounded-2xl shadow-lg transition-all"
                >
                    <Plus className="w-4 h-4" /> Nova Ordem de Serviço
                </button>
            </header>

            {loading ? (
                <div className="flex-1 flex gap-5 overflow-x-auto min-h-0 pb-4">
                    {['aberta', 'execucao', 'concluida'].map(status => (
                        <div key={status} className="flex-1 min-w-[300px] flex flex-col bg-slate-100/50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-[35px] p-4">
                            <div className="flex justify-between items-center mb-4 px-2 shrink-0">
                                <div className="w-32 h-4 skeleton rounded" />
                                <div className="w-8 h-4 skeleton rounded-full" />
                            </div>
                            <div className="flex-1 space-y-4 pr-1">
                                <div className="h-32 skeleton rounded-[30px]" />
                                <div className="h-32 skeleton rounded-[30px]" />
                            </div>
                        </div>
                    ))}
                </div>
            ) : (
                <DndContext 
                    sensors={sensors}
                    collisionDetection={closestCorners}
                    onDragStart={handleDragStart}
                    onDragEnd={handleDragEnd}
                >
                    <div className="flex-1 flex gap-5 overflow-x-auto min-h-0 pb-4">
                        {statuses.map(status => {
                            const list = osList.filter(os => os.status === status);
                            return (
                                <DroppableOSColumn 
                                    key={status} 
                                    id={status}
                                    title={getColumnTitle(status)}
                                    count={list.length}
                                    items={list}
                                >
                                    {list.map(os => (
                                        <SortableOSCard 
                                            key={os.id}
                                            os={os}
                                            status={status}
                                            onChecklist={handleOpenChecklist}
                                            onMove={handleMoveStatus}
                                        />
                                    ))}
                                    {list.length === 0 && (
                                        <div className="py-8 text-center text-xs text-slate-400 dark:text-slate-500">Nenhum atendimento nesta etapa.</div>
                                    )}
                                </DroppableOSColumn>
                            );
                        })}
                    </div>
                    <DragOverlay>
                        {activeOS ? (
                            <div className="p-5 bg-white dark:bg-slate-900 rounded-[30px] border border-indigo-400 dark:border-indigo-500 shadow-2xl flex flex-col gap-3 rotate-2 scale-105 opacity-90 cursor-grabbing">
                                <OSCardContent 
                                    os={activeOS} 
                                    status={activeOS.status}
                                    onChecklist={() => {}}
                                    onMove={() => {}}
                                />
                            </div>
                        ) : null}
                    </DragOverlay>
                </DndContext>
            )}

            {/* Modal: Nova OS */}
            {showCreateModal && (
                <div className="fixed inset-0 z-[10000] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
                    <div className="bg-white dark:bg-slate-900 w-full max-w-lg rounded-[40px] shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col max-h-[90vh]">
                        <div className="bg-indigo-100/60 dark:bg-slate-950 px-8 py-6 flex items-center justify-between shrink-0 border-b border-indigo-100 dark:border-slate-800/80">
                            <div>
                                <h3 className="text-xl font-bold text-indigo-950 dark:text-white">Nova Ordem de Serviço</h3>
                                <p className="text-indigo-600 dark:text-indigo-400 text-[10px] font-black uppercase tracking-widest mt-1">Sincronização em tempo real</p>
                            </div>
                            <button onClick={() => setShowCreateModal(false)} className="text-indigo-400/80 hover:text-indigo-600 dark:text-white/50 dark:hover:text-white transition-colors">
                                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"/></svg>
                            </button>
                        </div>

                        <form onSubmit={handleCreateOS} className="p-8 overflow-y-auto custom-scrollbar space-y-6">
                            <IconField label="Cliente" icon={<svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"/></svg>}>
                                <select 
                                    required 
                                    value={clientId} 
                                    onChange={(e) => setClientId(e.target.value)}
                                    className={INPUT_INNER} 
                                    style={WP_RESET}
                                >
                                    <option value="">Selecione o Cliente</option>
                                    {clients.map(c => (
                                        <option key={c.id} value={c.id}>{c.name} {c.company ? `(${c.company})` : ''}</option>
                                    ))}
                                </select>
                            </IconField>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <IconField label="Responsável Técnico" icon={<svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"/></svg>}>
                                    <select 
                                        value={proId} 
                                        onChange={(e) => setProId(e.target.value)}
                                        className={INPUT_INNER} 
                                        style={WP_RESET}
                                    >
                                        <option value="">Não Atribuído</option>
                                        {pros.map(p => (
                                            <option key={p.id} value={p.id}>{p.name} ({p.specialty})</option>
                                        ))}
                                    </select>
                                </IconField>
                                <IconField label="Valor Total (R$)" icon={<svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>}>
                                    <CurrencyInput
                                        required 
                                        value={value} 
                                        onChange={(e) => setValue(e.target.value)}
                                        placeholder="0,00"
                                        className={INPUT_INNER} 
                                        style={WP_RESET}
                                    />
                                </IconField>
                            </div>

                            <IconField label="Vencimento / Data do Serviço" icon={<svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"/></svg>}>
                                <input 
                                    type="datetime-local" 
                                    required 
                                    value={dueDate} 
                                    onChange={(e) => setDueDate(e.target.value)}
                                    className={INPUT_INNER} 
                                    style={WP_RESET}
                                />
                            </IconField>

                            <IconField label="Descrição do Serviço" icon={<svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path d="M4 6h16M4 12h16M4 18h7"/></svg>}>
                                <textarea 
                                    value={description} 
                                    onChange={(e) => setDescription(e.target.value)}
                                    rows="2"
                                    placeholder="Detalhes sobre a ordem de serviço..."
                                    className={INPUT_INNER} 
                                    style={WP_RESET}
                                />
                            </IconField>

                            <IconField label="Checklist de Tarefas (Uma por linha)" icon={<svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"/></svg>}>
                                <textarea 
                                    value={tasksInput} 
                                    onChange={(e) => setTasksInput(e.target.value)}
                                    placeholder="Ex: Realizar backup de arquivos&#10;Trocar cabeamento de rede&#10;Testar conectividade final"
                                    rows="3"
                                    className={INPUT_INNER} 
                                    style={WP_RESET}
                                />
                            </IconField>

                            <div className="flex gap-4 pt-4">
                                <button type="button" onClick={() => setShowCreateModal(false)} className="flex-1 py-4 rounded-[20px] bg-slate-100 dark:bg-slate-800 text-slate-500 font-bold uppercase tracking-widest text-[11px] hover:bg-slate-200 transition-all">Cancelar</button>
                                <button type="submit" className="flex-[2] py-4 rounded-[20px] bg-indigo-600 text-white font-bold uppercase tracking-widest text-[11px] hover:bg-black shadow-xl transition-all">
                                    GRAVAR ORDEM DE SERVIÇO
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Modal: Checklist Tasks */}
            {selectedOS && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
                    <div className="bg-white dark:bg-slate-900 rounded-[35px] border border-slate-200 dark:border-slate-800 w-full max-w-md p-6 shadow-2xl flex flex-col">
                        <div className="mb-4">
                            <span className="text-[10px] font-black uppercase text-indigo-500">OS #{selectedOS.id}</span>
                            <h3 className="text-lg font-black text-slate-800 dark:text-slate-100">{selectedOS.client_name}</h3>
                            <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">Verificação técnica da prestação</p>
                        </div>

                        <div className="space-y-3 py-4 max-h-[50vh] overflow-y-auto custom-scrollbar pr-1">
                            {checklistTasks.length === 0 ? (
                                <div className="text-center py-6 text-sm text-slate-400">Nenhum checklist registrado para esta OS.</div>
                            ) : (
                                checklistTasks.map(t => (
                                    <div key={t.id} className="flex items-start gap-3 p-3 bg-slate-50 dark:bg-slate-950 hover:bg-slate-100/60 dark:hover:bg-slate-900/60 rounded-2xl border border-slate-100 dark:border-slate-900 group">
                                        <label className="flex-1 flex items-start gap-3 cursor-pointer">
                                            <input 
                                                type="checkbox" 
                                                checked={t.is_completed === 1}
                                                onChange={() => handleToggleTask(t.id)}
                                                className="mt-0.5 w-4.5 h-4.5 rounded-lg border-slate-300 text-indigo-600 focus:ring-indigo-500 cursor-pointer"
                                            />
                                            <span className={`text-sm ${t.is_completed === 1 ? 'line-through text-slate-400 dark:text-slate-600' : 'text-slate-700 dark:text-slate-300'}`}>
                                                {t.description}
                                            </span>
                                        </label>
                                        <button
                                            onClick={() => handleRemoveTask(t.id)}
                                            className="text-slate-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity p-1"
                                            title="Remover tarefa"
                                        >
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                    </div>
                                ))
                            )}
                        </div>

                        <form onSubmit={handleAddTask} className="flex items-center gap-2 mt-2 mb-4">
                            <input 
                                type="text"
                                value={newTaskText}
                                onChange={(e) => setNewTaskText(e.target.value)}
                                placeholder="Nova tarefa..."
                                className="flex-1 py-2.5 px-4 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-sm outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 transition-all dark:text-white"
                            />
                            <button 
                                type="submit"
                                disabled={!newTaskText.trim()}
                                className="bg-indigo-100 text-indigo-600 hover:bg-indigo-600 hover:text-white disabled:opacity-50 disabled:cursor-not-allowed p-2.5 rounded-xl transition-colors"
                            >
                                <Plus className="w-5 h-5" />
                            </button>
                        </form>

                        <div className="flex justify-end pt-3 border-t border-slate-100 dark:border-slate-800">
                            <button 
                                onClick={() => setSelectedOS(null)}
                                className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-bold"
                            >
                                Fechar
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};
