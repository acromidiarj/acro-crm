import React, { useState, useEffect } from 'react';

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

export const EditProfileModal = ({ client, onClose, onSaved }) => {
  const [formData, setFormData] = useState({
    name: '', email: '', phone: '', company: '', role_title: '', segment: '',
    project_type: '', tech_stack: '', estimated_hours: '', value: '',
    temperature: 'morno', project_desc: ''
  });
  const [projectTypes, setProjectTypes] = useState(window.AcroCRMData?.settings?.project_types || []);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (client) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => { document.body.style.overflow = 'unset'; };
  }, [client]);

  useEffect(() => {
    if (client) {
      setFormData({
        name: client.name || '',
        email: client.email || '',
        phone: client.phone || '',
        company: client.company || '',
        role_title: client.role_title || '',
        segment: client.segment || '',
        project_type: client.project_type || '',
        tech_stack: client.tech_stack || '',
        estimated_hours: client.estimated_hours || '',
        value: client.lead_value ? maskCurrency(String(client.lead_value * 100)) : '',
        temperature: client.temperature || 'morno',
        project_desc: client.project_desc || ''
      });
    }
  }, [client]);

  const maskPhone = (v) => {
    let r = v.replace(/\D/g, "");
    if (r.length > 11) r = r.substring(0, 11);
    if (r.length > 7) {
      r = r.replace(/^(\d{2})(\d{5})(\d{4}).*/, "$1 $2-$3");
    } else if (r.length > 2) {
      r = r.replace(/^(\d{2})(\d{0,5})/, "$1 $2");
    }
    return r;
  };

  const maskCurrency = (v) => {
    let value = v.replace(/\D/g, "");
    if (!value) return "";
    value = (Number(value) / 100).toLocaleString('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    });
    return value;
  };

  const set = (field, val) => {
    if (field === 'phone') val = maskPhone(val);
    if (field === 'value') val = maskCurrency(val);
    setFormData(f => ({ ...f, [field]: val }));
  };

  const handleAddProjectType = async () => {
    const val = formData.project_type;
    if (val && !projectTypes.includes(val)) {
        const updated = [...projectTypes, val];
        setProjectTypes(updated);
        try {
            await fetch(`${window.AcroCRMData.apiUrl}/settings`, {
                method: 'POST',
                headers: { 'X-WP-Nonce': window.AcroCRMData.nonce, 'Content-Type': 'application/json' },
                body: JSON.stringify({ ...window.AcroCRMData.settings, project_types: updated })
            });
            window.AcroCRMData.settings.project_types = updated;
        } catch (e) {}
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    
    // Clean currency value for backend (R$ 1.234,56 -> 1234.56)
    const cleanValue = formData.value ? parseFloat(formData.value.replace(/[^\d,]/g, '').replace(',', '.')) : 0;
    
    const payload = {
        ...formData,
        value: cleanValue
    };

    try {
      const res = await fetch(`${window.AcroCRMData.apiUrl}/clients/${client.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'X-WP-Nonce': window.AcroCRMData.nonce
        },
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        onSaved();
        onClose();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  if (!client) return null;

  return (
    <div className="fixed inset-0 z-[10000] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
      <div className="bg-white dark:bg-slate-900 w-full max-w-2xl rounded-[40px] shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col max-h-[90vh]">
        <div className="bg-slate-900 px-8 py-6 flex items-center justify-between shrink-0">
          <div>
            <h3 className="text-xl font-bold text-white">Editar Perfil do Cliente</h3>
            <p className="text-indigo-400 text-[10px] font-black uppercase tracking-widest mt-1">ID: #{client.id} • Sincronização Ativa</p>
          </div>
          <button onClick={onClose} className="text-white/50 hover:text-white transition-colors">
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"/></svg>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-8 overflow-y-auto custom-scrollbar space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <IconField label="Nome Completo" icon={<svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"/></svg>}>
              <input type="text" value={formData.name} onChange={e => set('name', e.target.value)} placeholder="Ex: Lucas Mendes" className={INPUT_INNER} style={WP_RESET} required />
            </IconField>
            <IconField label="WhatsApp / Celular" icon={<svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"/></svg>}>
              <input type="tel" value={formData.phone} onChange={e => set('phone', e.target.value)} placeholder="(27) 99999-0000" className={INPUT_INNER} style={WP_RESET} required />
            </IconField>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <IconField label="Empresa" icon={<svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"/></svg>}>
              <input type="text" value={formData.company} onChange={e => set('company', e.target.value)} placeholder="Nome da Empresa" className={INPUT_INNER} style={WP_RESET} />
            </IconField>
            <IconField label="E-mail Corporativo" icon={<svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"/></svg>}>
              <input type="email" value={formData.email} onChange={e => set('email', e.target.value)} placeholder="email@empresa.com" className={INPUT_INNER} style={WP_RESET} />
            </IconField>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <IconField label="Cargo" icon={<svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"/></svg>}>
              <input type="text" value={formData.role_title} onChange={e => set('role_title', e.target.value)} placeholder="Cargo" className={INPUT_INNER} style={WP_RESET} />
            </IconField>
            <IconField label="Segmento" icon={<svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"/></svg>}>
              <input type="text" value={formData.segment} onChange={e => set('segment', e.target.value)} placeholder="Segmento" className={INPUT_INNER} style={WP_RESET} />
            </IconField>
            <IconField label="Valor do Projeto" icon={<svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>}>
              <input type="text" value={formData.value} onChange={e => set('value', e.target.value)} placeholder="R$ 0,00" className={INPUT_INNER} style={WP_RESET} />
            </IconField>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <IconField label="Tipo de Projeto" icon={<svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4"/></svg>}>
              <div className="flex-1 flex items-center pr-2">
                <input list="project-types-list-edit" value={formData.project_type} onChange={e => set('project_type', e.target.value)} placeholder="Tipo..." className={INPUT_INNER} style={WP_RESET} />
                <datalist id="project-types-list-edit">
                  {projectTypes.map(t => <option key={t} value={t} />)}
                </datalist>
                <button type="button" onClick={handleAddProjectType} title="Cadastrar novo tipo" className="w-8 h-8 rounded-lg bg-indigo-600 text-white flex items-center justify-center hover:bg-black transition-colors">
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M12 6v6m0 0v6m0-6h6m-6 0H6" /></svg>
                </button>
              </div>
            </IconField>
            <IconField label="Stack Tecnológica" icon={<svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" /></svg>}>
              <input type="text" value={formData.tech_stack} onChange={e => set('tech_stack', e.target.value)} placeholder="React, Node, etc." className={INPUT_INNER} style={WP_RESET} />
            </IconField>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <IconField label="Horas Estimadas" icon={<svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>}>
              <input type="number" value={formData.estimated_hours} onChange={e => set('estimated_hours', e.target.value)} placeholder="Ex: 120" className={INPUT_INNER} style={WP_RESET} />
            </IconField>
            <IconField label="Temperatura" icon={<svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>}>
              <select value={formData.temperature} onChange={e => set('temperature', e.target.value)} className={INPUT_INNER} style={WP_RESET}>
                <option value="quente">🔥 Quente</option>
                <option value="morno">⚡ Morno</option>
                <option value="frio">❄️ Frio</option>
              </select>
            </IconField>
          </div>

          <IconField label="Descrição do Projeto" icon={<svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path d="M4 6h16M4 12h16M4 18h7"/></svg>}>
            <textarea value={formData.project_desc} onChange={e => set('project_desc', e.target.value)} placeholder="Detalhes do projeto..." rows={3} className={INPUT_INNER} style={WP_RESET}></textarea>
          </IconField>

          <div className="flex gap-4 pt-4">
            <button type="button" onClick={onClose} className="flex-1 py-4 rounded-[20px] bg-slate-100 dark:bg-slate-800 text-slate-500 font-bold uppercase tracking-widest text-[11px] hover:bg-slate-200 transition-all">Cancelar</button>
            <button type="submit" disabled={saving} className="flex-[2] py-4 rounded-[20px] bg-indigo-600 text-white font-bold uppercase tracking-widest text-[11px] hover:bg-black shadow-xl  transition-all">
              {saving ? 'SALVANDO...' : 'SALVAR ALTERAÇÕES'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
