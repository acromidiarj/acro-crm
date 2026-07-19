import React, { useState, useEffect, useRef } from 'react';
import { ScheduleModal } from './ScheduleModal';
import { EditLeadModal } from './EditLeadModal';
import { WppTemplateModal } from './WppTemplateModal';
import { ProposalGenerator } from './ProposalGenerator';
import { CRMToERPHandoffModal } from './CRMToERPHandoffModal';
import { 
  DndContext, DragOverlay, closestCorners, KeyboardSensor, 
  PointerSensor, useSensor, useSensors,
  useDroppable
} from '@dnd-kit/core';
import { 
  SortableContext, arrayMove, sortableKeyboardCoordinates, 
  verticalListSortingStrategy, useSortable 
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

const STATUS_ORDER = [
  'lead_captado', 'contato_realizado', 'qualificado',
  'proposta_enviada', 'reuniao_demo', 'em_negociacao',
  'contrato_aceito', 'desenvolvimento', 'projeto_entregue', 'perdido'
];

const TAB_CONFIG = {
  captacao:   { label: 'Captação & Qualificação', columns: { lead_captado: { title: 'Lead Captado', dotColor: 'bg-indigo-400' }, contato_realizado: { title: 'Contato Realizado', dotColor: 'bg-blue-400' }, qualificado: { title: 'Qualificado', dotColor: 'bg-emerald-400' } } },
  comercial: { label: 'Comercial & Propostas', columns: { proposta_enviada: { title: 'Proposta Enviada', dotColor: 'bg-amber-400' }, reuniao_demo: { title: 'Reunião/Apresentação', dotColor: 'bg-orange-400' }, em_negociacao: { title: 'Em Negociação', dotColor: 'bg-fuchsia-500' } } },
  fechamento:  { label: 'Fechamento & Entrega', columns: { contrato_aceito: { title: 'Contrato Aceito', dotColor: 'bg-emerald-500' }, desenvolvimento: { title: 'Em Andamento', dotColor: 'bg-cyan-500' }, projeto_entregue: { title: 'Concluído', dotColor: 'bg-slate-900' } } },
  perdidos:  { label: 'Perdidos', columns: { perdido: { title: 'Não Conversos', dotColor: 'bg-rose-700' } } }
};

const flattenAllLeads = (data) => {
  const results = [];
  for (const tab in TAB_CONFIG) {
    for (const col in TAB_CONFIG[tab].columns) {
      (data[tab]?.[col] || []).forEach(item => {
        results.push({ ...item, _colTitle: TAB_CONFIG[tab].columns[col].title, _tabLabel: TAB_CONFIG[tab].label });
      });
    }
  }
  return results;
};

const CardMenu = ({ onEdit, onDelete, onProposal, onToggle, isReadOnly }) => {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const handler = (e) => { 
      if (ref.current && !ref.current.contains(e.target)) {
        setOpen(false);
        if (onToggle) onToggle(false);
      } 
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleToggle = (e) => {
    e.stopPropagation();
    setOpen(o => {
      const newVal = !o;
      if (onToggle) onToggle(newVal);
      return newVal;
    });
  };

  if (isReadOnly) return null;

  return (
    <div ref={ref} className="relative">
      <button
        onPointerDown={e => e.stopPropagation()}
        onClick={handleToggle}
        className="w-8 h-8 rounded-xl bg-slate-100 dark:bg-slate-800/50 text-slate-500 border border-slate-200 dark:border-slate-700 flex items-center justify-center hover:bg-slate-200 transition-all shadow-sm"
      >
        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
          <circle cx="12" cy="5" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="12" cy="19" r="1.5"/>
        </svg>
      </button>
      {open && (
        <div className="absolute right-0 top-10 z-50 bg-white dark:bg-slate-900 rounded-[16px] shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden min-w-[150px]">
          <button onClick={() => { setOpen(false); onEdit(); }} className="flex items-center gap-2.5 w-full px-4 py-3 text-[12px] font-bold text-slate-700 dark:text-slate-200 hover:bg-indigo-50 dark:hover:bg-indigo-500/10 transition-colors">
            Editar Lead
          </button>
          <button onClick={() => { setOpen(false); onProposal(); }} className="flex items-center gap-2.5 w-full px-4 py-3 text-[12px] font-bold text-slate-700 dark:text-slate-200 hover:bg-indigo-50 dark:hover:bg-indigo-500/10 transition-colors">
            Gerar Proposta
          </button>
          <button onClick={() => { setOpen(false); onDelete(); }} className="flex items-center gap-2.5 w-full px-4 py-3 text-[12px] font-bold text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-500/10 transition-colors">
            Excluir Lead
          </button>
        </div>
      )}
    </div>
  );
};

const TEMP_BADGE = {
  quente: { cls: 'bg-orange-50 text-orange-500 border-orange-200', label: 'Quente' },
  morno: { cls: 'bg-amber-50 text-amber-500 border-amber-200', label: 'Morno' },
  frio: { cls: 'bg-slate-100 dark:bg-slate-800/50 text-slate-400 border-slate-200 dark:border-slate-700', label: 'Frio' },
};

const KanbanCard = ({ item, isDragging, onDelete, onMove, onSchedule, onEdit, onWhatsAppClick, onProposal, isReadOnly }) => {
  if (!item) return null;

  const currentIndex = STATUS_ORDER.indexOf(item.status_slug);
  const temp = TEMP_BADGE[item.temperature] || null;

  const formatCurrency = (val) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val);

  return (
    <div 
      className={`bg-white dark:bg-slate-900 rounded-[24px] p-4 mb-5 border transition-all relative group/card
        ${isDragging ? 'opacity-0' : 'shadow-sm hover:shadow-xl hover:-translate-y-1'}
        border-slate-200 dark:border-slate-800
        ${isReadOnly ? 'cursor-default' : 'cursor-grab active:cursor-grabbing'}`}
    >
      <div className="flex items-start gap-3 w-full">
        <div className="w-10 h-10 rounded-[15px] bg-indigo-500 flex-shrink-0 flex items-center justify-center text-white font-[900] text-[15px]">
          {item.name?.[0]?.toUpperCase()}
        </div>
        <div className="flex-1 min-w-0">
          <h4 className="font-[800] text-slate-800 dark:text-white text-[13px] truncate">{item.name}</h4>
          <div className="flex flex-wrap gap-1 mt-1.5">
            {item.company && (
              <span className="text-teal-600 font-[900] text-[9px] uppercase bg-teal-50 px-2 py-0.5 rounded-lg">
                🏢 {item.company}
              </span>
            )}
            <span className="text-indigo-500 font-[900] text-[9px] uppercase bg-indigo-50 px-2 py-0.5 rounded-lg">
              {item.project_type || 'SERVIÇO'}
            </span>
          </div>
        </div>
        {temp && (
          <div className={`px-2 py-1 rounded-[10px] border text-[9px] font-black uppercase tracking-wider ${temp.cls}`}>
            {temp.label}
          </div>
        )}
      </div>

       <div className="mt-4 flex justify-between items-center bg-slate-50 dark:bg-slate-800/50 p-2 rounded-2xl border border-slate-200 dark:border-slate-800">
        <div className="flex items-center gap-1.5 ml-1">
          <div className="text-[12px] font-black text-slate-800 dark:text-white">
            {formatCurrency(item.value)}
          </div>
          <div 
            className="w-6 h-6 rounded-lg bg-slate-200 dark:bg-slate-700 flex items-center justify-center text-[9px] font-black text-slate-500 dark:text-slate-400 border border-white dark:border-slate-800 shadow-sm"
            title={`Responsável: ${item.owner_name}`}
          >
            {item.owner_name?.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase()}
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          {!isReadOnly && currentIndex > 0 && (
            <button onClick={(e) => { e.stopPropagation(); onMove(item.id, STATUS_ORDER[currentIndex - 1]); }} className="w-8 h-8 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-center text-slate-400 hover:bg-slate-900 hover:text-white transition-all shadow-sm">
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M15 19l-7-7 7-7"/></svg>
            </button>
          )}
          {!isReadOnly && currentIndex < STATUS_ORDER.length - 1 && (
            <button onClick={(e) => { e.stopPropagation(); onMove(item.id, STATUS_ORDER[currentIndex + 1]); }} className="w-8 h-8 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-center text-slate-400 hover:bg-slate-900 hover:text-white transition-all shadow-sm">
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M9 5l7 7-7 7"/></svg>
            </button>
          )}
          <button 
            onClick={(e) => {
              e.stopPropagation();
              if (onWhatsAppClick) onWhatsAppClick(item);
            }} 
            className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center hover:bg-emerald-500 hover:text-white transition-all shadow-sm"
            title="Falar no WhatsApp"
          >
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
              <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.414 0 .018 5.396.015 12.03c0 2.123.542 4.197 1.57 6.05L0 24l6.117-1.605a11.803 11.803 0 005.925 1.577h.005c6.632 0 12.032-5.396 12.035-12.031.003-3.218-1.251-6.243-3.528-8.52"/>
            </svg>
          </button>
          <button onClick={() => onSchedule(item)} className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-500 flex items-center justify-center hover:bg-indigo-500 hover:text-white transition-all shadow-sm">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2-2v12a2 2 0 002 2z"/></svg>
          </button>
          <CardMenu onEdit={() => onEdit(item)} onDelete={() => onDelete(item.id)} onProposal={() => onProposal(item)} isReadOnly={isReadOnly} />
        </div>
      </div>
    </div>
  );
};

const SortableItem = ({ id, item, onDelete, onMove, onSchedule, onEdit, onWhatsAppClick, onProposal, isReadOnly }) => {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id, disabled: isReadOnly });
  return (
    <div ref={setNodeRef} style={{ transform: CSS.Transform.toString(transform), transition }} {...attributes} {...listeners}>
      <KanbanCard item={item} isDragging={isDragging} onDelete={onDelete} onMove={onMove} onSchedule={onSchedule} onEdit={onEdit} onWhatsAppClick={onWhatsAppClick} onProposal={onProposal} isReadOnly={isReadOnly} />
    </div>
  );
};

const SkeletonKanbanCard = () => (
  <div className="bg-white dark:bg-slate-900 rounded-[24px] p-4 mb-5 border border-slate-200 dark:border-slate-800">
    <div className="flex items-start gap-3">
      <div className="w-10 h-10 rounded-[15px] skeleton flex-shrink-0" />
      <div className="flex-1">
        <div className="w-24 h-3 skeleton mb-2" />
        <div className="w-16 h-2.5 skeleton opacity-50" />
      </div>
    </div>
    <div className="mt-4 h-10 skeleton opacity-30 rounded-2xl" />
  </div>
);

const DroppableColumn = ({ colId, col, items, onDelete, onMove, onSchedule, onEdit, onWhatsAppClick, onProposal, loading, isReadOnly }) => {
  const { setNodeRef } = useDroppable({ id: colId, disabled: isReadOnly });
  return (
    <div ref={setNodeRef} className="flex-1 min-w-[300px] rounded-[30px] p-5 flex flex-col bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800">
      <div className="flex items-center gap-3 mb-6 px-1">
        <div className={`w-3 h-3 rounded-full ${col.dotColor}`}></div>
        <h3 className="font-[900] text-slate-800 dark:text-white text-[14px]">{col.title}</h3>
        <div className="ml-auto bg-white dark:bg-slate-900 px-2 py-0.5 rounded-lg text-[10px] font-black text-slate-400 border border-slate-200 dark:border-slate-800">{loading ? '...' : items.length}</div>
      </div>
      <div className="flex-1 overflow-y-auto custom-scrollbar pr-1">
        {loading ? (
          <>
            <SkeletonKanbanCard />
            <SkeletonKanbanCard />
            <SkeletonKanbanCard />
          </>
        ) : (
          <SortableContext id={colId} items={items.map(i => i.id)} strategy={verticalListSortingStrategy}>
            {items.map((item) => (
              <SortableItem key={item.id} id={item.id} item={item} onDelete={onDelete} onMove={onMove} onSchedule={onSchedule} onEdit={onEdit} onWhatsAppClick={onWhatsAppClick} onProposal={onProposal} isReadOnly={isReadOnly} />
            ))}
          </SortableContext>
        )}
      </div>
    </div>
  );
};

export const Kanban = ({ openModal, refreshTrigger, triggerRefresh }) => {
  const [activeTab, setActiveTab] = useState('captacao');
  const [data, setData] = useState({ captacao: {}, comercial: {}, fechamento: {}, perdidos: {} });
  const [loading, setLoading] = useState(true);
  const [scheduleLead, setScheduleLead] = useState(null);
  const [editLead, setEditLead] = useState(null);
  const [proposalLead, setProposalLead] = useState(null);
  const [activeId, setActiveId] = useState(null);
  const [wppModalData, setWppModalData] = useState({ isOpen: false, contactName: '', contactPhone: '' });
  const [handoffLead, setHandoffLead] = useState(null);
  
  const isReadOnly = !window.AcroCRMData?.license?.active;

  const fetchLeads = async () => {
    try {
      const res = await fetch(`${window.AcroCRMData.apiUrl}/leads`, {
        headers: { 'X-WP-Nonce': window.AcroCRMData.nonce }
      });
      const result = await res.json();
      if (res.ok) setData(result);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchLeads(); }, [refreshTrigger]);

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }), useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }));

  const onDragStart = (e) => {
    if (isReadOnly) return;
    setActiveId(e.active.id);
  }

  const findContainer = (id) => {
    if (id in data[activeTab]) return id;
    for (const key in data[activeTab]) {
      if (data[activeTab][key].find(i => i.id === id)) return key;
    }
    return null;
  };

  const findItem = (id) => {
    for (const key in data[activeTab]) {
      const item = data[activeTab][key].find(i => i.id === id);
      if (item) return item;
    }
    return null;
  };

  const onDragOver = ({ active, over }) => {
    if (isReadOnly) return;
    const overId = over?.id;
    if (!overId || active.id === overId) return;
    const ac = findContainer(active.id), oc = findContainer(overId);
    if (!ac || !oc || ac === oc) return;
    setData(prev => {
      const ai = prev[activeTab][ac], oi = prev[activeTab][oc];
      const aIdx = ai.findIndex(i => i.id === active.id), oIdx = oi.findIndex(i => i.id === overId);
      const newIdx = overId in prev[activeTab] ? oi.length + 1 : (oIdx >= 0 ? oIdx : oi.length + 1);
      return { ...prev, [activeTab]: { ...prev[activeTab], [ac]: ai.filter(i => i.id !== active.id), [oc]: [...oi.slice(0, newIdx), ai[aIdx], ...oi.slice(newIdx)] } };
    });
  };

  const onDragEnd = ({ active, over }) => {
    if (isReadOnly) return;
    const overId = over?.id, oc = findContainer(overId);
    if (oc) {
      if (oc === 'contrato_aceito') {
        const leadObj = flattenAllLeads(data).find(l => l.id === active.id);
        if (leadObj) {
          setHandoffLead(leadObj);
          setActiveId(null);
          return;
        }
      }
      fetch(`${window.AcroCRMData.apiUrl}/leads/${active.id}/status`, {
        method: 'PUT', headers: { 'X-WP-Nonce': window.AcroCRMData.nonce, 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: oc })
      }).then(() => triggerRefresh());
    }
    setActiveId(null);
  };



  return (
    <>
      <header className="w-full flex flex-col md:flex-row justify-between items-start md:items-center gap-6 shrink-0 mb-6">
        <div className="flex items-center gap-4 sm:gap-5">
          <div className="w-12 h-12 md:w-16 md:h-16 bg-indigo-600 dark:bg-slate-900 rounded-[18px] md:rounded-[24px] flex items-center justify-center shadow-2xl ring-4 md:ring-8 ring-slate-50 dark:ring-slate-800 shrink-0">
            <svg className="w-6 h-6 md:w-8 md:h-8 text-white dark:text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 17V7m0 10a2 2 0 01-2 2H5a2 2 0 01-2-2V7a2 2 0 012-2h2a2 2 0 012 2m0 10a2 2 0 002 2h2a2 2 0 002-2M9 7a2 2 0 012-2h2a2 2 0 012 2m0 10V7m0 10a2 2 0 002 2h2a2 2 0 002-2V7a2 2 0 00-2-2h-2a2 2 0 00-2 2" /></svg>
          </div>
          <div>
            <h1 className="text-[28px] md:text-[32px] font-extrabold text-slate-900 dark:text-white tracking-[-0.02em] leading-tight">Pipeline de Vendas</h1>
            <p className="text-indigo-500 text-[9px] md:text-[10px] font-black uppercase tracking-[0.2em] mt-1">Gestão Comercial</p>
          </div>
        </div>
        <div className="flex items-center gap-4 w-full md:w-auto">
          <div 
            onClick={() => window.dispatchEvent(new CustomEvent('acrocrm-open-search'))}
            className="flex-1 md:w-80 flex items-center bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 rounded-[22px] px-5 py-3 gap-3 cursor-pointer hover:bg-white dark:hover:bg-slate-800 transition-all group"
          >
            <svg className="w-5 h-5 text-slate-400 group-hover:text-indigo-500 transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/></svg>
            <span className="text-[13px] font-bold text-slate-400 group-hover:text-slate-600 dark:group-hover:text-slate-300 transition-colors">Buscar leads, empresas...</span>
            <kbd className="ml-auto hidden md:inline-block px-1.5 py-0.5 rounded bg-slate-200 dark:bg-slate-700 text-[9px] font-black text-slate-500">CTRL+K</kbd>
          </div>
          <button disabled={isReadOnly} onClick={openModal} className={`bg-indigo-600 text-white px-10 py-5 rounded-[24px] text-[13px] font-black tracking-widest uppercase transition-all shadow-xl ${isReadOnly ? 'opacity-50 cursor-not-allowed' : 'hover:bg-black hover:-translate-y-1'}`}>ADICIONAR LEAD</button>
        </div>
      </header>

      {isReadOnly && (
        <div className="mb-8 bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/20 text-rose-600 dark:text-rose-400 px-6 py-4 rounded-[20px] text-[12px] font-bold flex items-center gap-3 animate-in fade-in slide-in-from-top-2">
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"/></svg>
          Sua licença está inativa. O sistema está operando em Modo Leitura.
        </div>
      )}

      <div className="bg-white dark:bg-slate-900 p-2 rounded-[28px] border border-slate-200 dark:border-slate-800 shadow-sm flex gap-2 overflow-x-auto mb-8">
        {Object.entries(TAB_CONFIG).map(([key, cfg]) => (
          <button key={key} onClick={() => setActiveTab(key)} className={`px-6 py-3 rounded-[20px] text-[11px] font-[900] tracking-widest uppercase transition-all whitespace-nowrap ${activeTab === key ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:bg-slate-100 hover:text-slate-600'}`}>
            {cfg.label}
          </button>
        ))}
      </div>

      <div className="flex gap-6 min-h-[600px] overflow-x-auto pb-10">
        <DndContext sensors={sensors} collisionDetection={closestCorners} onDragStart={onDragStart} onDragOver={onDragOver} onDragEnd={onDragEnd}>
          {Object.entries(TAB_CONFIG[activeTab].columns).map(([colId, col]) => (
            <DroppableColumn key={colId} colId={colId} col={col} items={data[activeTab][colId] || []} loading={loading} isReadOnly={isReadOnly} onDelete={(id) => { if(confirm('Excluir?')) fetch(`${window.AcroCRMData.apiUrl}/leads/${id}`, { method:'DELETE', headers:{'X-WP-Nonce':window.AcroCRMData.nonce}}).then(()=>triggerRefresh()) }} onMove={(id, s) => { 
              if (s === 'contrato_aceito') {
                const leadObj = flattenAllLeads(data).find(l => l.id === id);
                if (leadObj) {
                  setHandoffLead(leadObj);
                  return;
                }
              }
              fetch(`${window.AcroCRMData.apiUrl}/leads/${id}/status`, { method:'PUT', headers:{'X-WP-Nonce':window.AcroCRMData.nonce, 'Content-Type':'application/json'}, body:JSON.stringify({status:s})}).then(()=>triggerRefresh()) 
            }} onSchedule={setScheduleLead} onEdit={setEditLead} onWhatsAppClick={(lead) => setWppModalData({ isOpen: true, contactName: lead.name, contactPhone: lead.phone })} onProposal={setProposalLead} />
          ))}
          <DragOverlay>
            {activeId ? <KanbanCard item={findItem(activeId)} isDragging={false} isReadOnly={isReadOnly} /> : null}
          </DragOverlay>
        </DndContext>
      </div>

      {scheduleLead && <ScheduleModal lead={scheduleLead} onClose={() => setScheduleLead(null)} />}
      {editLead && <EditLeadModal lead={editLead} onClose={() => setEditLead(null)} onSaved={triggerRefresh} />}
      {proposalLead && <ProposalGenerator lead={proposalLead} onClose={() => setProposalLead(null)} />}
      <WppTemplateModal 
        isOpen={wppModalData.isOpen} 
        onClose={() => setWppModalData({ ...wppModalData, isOpen: false })} 
        contactName={wppModalData.contactName} 
        contactPhone={wppModalData.contactPhone} 
        templates={window.AcroCRMData?.settings?.wpp_templates || []}
      />
      <CRMToERPHandoffModal 
        isOpen={!!handoffLead} 
        onClose={() => setHandoffLead(null)} 
        lead={handoffLead} 
        onCompleted={triggerRefresh} 
      />
    </>
  );
};

