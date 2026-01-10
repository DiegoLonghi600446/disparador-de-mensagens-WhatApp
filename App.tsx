
import React, { useState, useCallback, useEffect, useRef } from 'react';
import { Contact, CampaignSettings } from './types';

import {
  Users,
  Upload,
  Send,
  MessageSquare,
  Settings as SettingsIcon,
  CheckCircle2,
  Trash2,
  AlertCircle,
  Plus,
  ArrowUp,
  Clock
} from 'lucide-react';

const App: React.FC = () => {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [settings, setSettings] = useState<CampaignSettings>({
    templates: ['']
  });
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSentSectionVisible, setIsSentSectionVisible] = useState(false);
  const sentSectionRef = useRef<HTMLDivElement>(null);
  const [lastFocusedIndex, setLastFocusedIndex] = useState<number>(0);
  const textareaRefs = useRef<(HTMLTextAreaElement | null)[]>([]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsSentSectionVisible(entry.isIntersecting);
      },
      { threshold: 0.1 }
    );

    if (sentSectionRef.current) {
      observer.observe(sentSectionRef.current);
    }

    return () => observer.disconnect();
  }, [contacts]);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      const lines = text.split('\n');
      const newContacts: Contact[] = lines
        .slice(1) // skip header
        .filter(line => line.trim())
        .map((line, index) => {
          const parts = line.split(',');
          // Remove caracteres não numéricos do telefone
          const rawPhone = parts[1]?.trim().replace(/\D/g, '') || '';
          // Adiciona o DDI 55 se o usuário não tiver colocado (comum em listas brasileiras)
          const formattedPhone = rawPhone.length === 11 || rawPhone.length === 10 ? `55${rawPhone}` : rawPhone;

          return {
            id: `contact-${Date.now()}-${index}`,
            name: parts[0]?.trim() || 'Sem Nome',
            phone: formattedPhone,
            company: parts[2]?.trim() || '',
            customData: parts[3]?.trim() || '',
            status: 'pending'
          };
        });
      setContacts(prev => [...prev, ...newContacts]);
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const getTemplateByIndex = (index: number) => {
    const validTemplates = settings.templates.filter(t => t.trim().length > 0);
    if (validTemplates.length === 0) return '';
    return validTemplates[index % validTemplates.length];
  };

  const startGeneration = async () => {
    if (contacts.length === 0) return;

    setIsGenerating(true);
    setError(null);

    try {
      // Simula um delay para feedback visual
      await new Promise(resolve => setTimeout(resolve, 500));

      const updatedContacts = contacts.map((contact, index) => {
        let message = getTemplateByIndex(index);

        // Substituição de variáveis
        message = message.replace(/{nome}/gi, contact.name);
        message = message.replace(/{empresa}/gi, contact.company || '');
        message = message.replace(/{telefone}/gi, contact.phone);
        message = message.replace(/{info}/gi, contact.customData || '');

        // Limpeza (apenas pontas)
        message = message.trim();

        return {
          ...contact,
          personalizedMessage: message,
          status: 'ready'
        } as Contact;
      });

      setContacts(updatedContacts);
    } catch (err) {
      setError("Erro ao gerar mensagens. Tente novamente.");
      console.error(err);
    } finally {
      setIsGenerating(false);
    }
  };

  const sendWhatsApp = (contact: Contact) => {
    let message = contact.personalizedMessage;

    // Se não tiver mensagem gerada, gera na hora
    if (!message) {
      const index = contacts.findIndex(c => c.id === contact.id);
      let template = getTemplateByIndex(index !== -1 ? index : 0);
      if (!template) {
        alert("Erro: Nenhuma mensagem configurada. Adicione pelo menos uma variação.");
        return;
      }

      message = template;
      message = message.replace(/{nome}/gi, contact.name);
      message = message.replace(/{empresa}/gi, contact.company || '');
      message = message.replace(/{telefone}/gi, contact.phone);
      message = message.replace(/{info}/gi, contact.customData || '');
      message = message.trim();

      setContacts(prev => prev.map(c =>
        c.id === contact.id ? { ...c, personalizedMessage: message, status: 'ready' } : c
      ));
    }

    if (!contact.phone) {
      alert("Erro: Telefone ausente para este contato.");
      return;
    }

    if (!message.trim()) {
      alert("Erro: A mensagem está vazia.");
      return;
    }

    const cleanPhone = contact.phone.replace(/\D/g, '');
    const encodedMsg = encodeURIComponent(message);
    const url = `https://web.whatsapp.com/send?phone=${cleanPhone}&text=${encodedMsg}`;

    window.open(url, '_blank');

    setContacts(prev => prev.map(c =>
      c.id === contact.id ? { ...c, status: 'sent' as const } : c
    ));
  };

  const removeContact = (id: string) => {
    setContacts(prev => prev.filter(c => c.id !== id));
  };

  const insertTag = (tag: string) => {
    const index = lastFocusedIndex;
    const textarea = textareaRefs.current[index];
    const currentContent = settings.templates[index];

    if (textarea) {
      const start = textarea.selectionStart;
      const end = textarea.selectionEnd;
      const newContent =
        currentContent.substring(0, start) +
        tag +
        currentContent.substring(end);

      const newTemplates = [...settings.templates];
      newTemplates[index] = newContent;
      setSettings({ ...settings, templates: newTemplates });

      // Devolver o foco e posicionar cursor após a tag
      setTimeout(() => {
        textarea.focus();
        textarea.setSelectionRange(start + tag.length, start + tag.length);
      }, 0);
    } else {
      const newTemplates = [...settings.templates];
      newTemplates[index] += tag;
      setSettings({ ...settings, templates: newTemplates });
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 pb-20 font-sans">
      <header className="bg-emerald-600 text-white p-6 shadow-lg mb-8">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <MessageSquare size={32} />
            <h1 className="text-2xl font-bold tracking-tight">ZapCampaigner</h1>
          </div>
          <div className="flex items-center gap-3">
            {contacts.filter(c => c.status === 'sent').length > 0 && (
              <button
                onClick={() => document.getElementById('sent-section')?.scrollIntoView({ behavior: 'smooth' })}
                className="flex items-center gap-2 bg-white/20 hover:bg-white/30 text-white px-4 py-1.5 rounded-full text-sm font-medium transition-all active:scale-95"
              >
                <CheckCircle2 size={16} />
                <span>Ir aos Enviados</span>
              </button>
            )}

          </div>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-4 mb-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Card Fila de Contatos */}
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 flex items-center justify-between group hover:border-blue-400 transition-all">
            <div>
              <p className="text-slate-500 text-sm font-medium mb-1">Fila de Contatos</p>
              <h3 className="text-3xl font-bold text-slate-800">{contacts.filter(c => c.status !== 'sent').length}</h3>
            </div>
            <div className="w-12 h-12 bg-blue-50 text-blue-500 rounded-xl flex items-center justify-center group-hover:bg-blue-500 group-hover:text-white transition-all">
              <Clock size={24} />
            </div>
          </div>

          {/* Card Contatos Enviados */}
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 flex items-center justify-between group hover:border-red-400 transition-all">
            <div>
              <p className="text-slate-500 text-sm font-medium mb-1">Contatos Enviados</p>
              <h3 className="text-3xl font-bold text-slate-800">{contacts.filter(c => c.status === 'sent').length}</h3>
            </div>
            <div className="w-12 h-12 bg-red-50 text-red-500 rounded-xl flex items-center justify-center group-hover:bg-red-500 group-hover:text-white transition-all">
              <CheckCircle2 size={24} />
            </div>
          </div>
        </div>
      </div>

      <main className="max-w-6xl mx-auto px-4 grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1 space-y-6">
          <section className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
            <div className="flex items-center gap-2 mb-4 text-emerald-700 font-semibold">
              <Upload size={20} />
              <h2>Upload de Contatos</h2>
            </div>
            <p className="text-xs text-slate-500 mb-4 bg-slate-50 p-2 rounded">
              Formato CSV: <strong>Nome, Telefone</strong>
            </p>
            <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-slate-200 rounded-xl cursor-pointer hover:border-emerald-400 hover:bg-emerald-50/30 transition-all group">
              <div className="flex flex-col items-center justify-center pt-5 pb-6">
                <Upload className="w-8 h-8 mb-2 text-slate-400 group-hover:text-emerald-500" />
                <p className="text-sm text-slate-500 group-hover:text-emerald-600">Carregar arquivo .csv</p>
              </div>
              <input type="file" className="hidden" accept=".csv" onChange={handleFileUpload} />
            </label>
          </section>

          <section className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
            <div className="flex items-center gap-2 mb-4 text-emerald-700 font-semibold">
              <SettingsIcon size={20} />
              <h2>Variações de Mensagem</h2>
            </div>

            <div className="space-y-4">
              {/* Guia de Variáveis */}
              <div className="mb-3 p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs space-y-2">
                <div>
                  <span className="font-bold text-slate-700 block mb-1">Use variáveis dos contatos:</span>
                  <div className="flex flex-wrap gap-2">
                    <button
                      onClick={() => insertTag('{nome}')}
                      className="px-1.5 py-0.5 bg-emerald-100 text-emerald-700 rounded border border-emerald-200 font-mono hover:bg-emerald-200 transition-colors cursor-pointer"
                      title="Clique para adicionar"
                    >
                      {'{nome}'}
                    </button>
                  </div>
                </div>
                <p className="text-[10px] text-slate-400">
                  *O sistema alternará sequencialmente entre as variações para cada contato (1, 2, 3, 1, 2...).
                </p>
              </div>

              <div className="space-y-3">
                {settings.templates.map((template, index) => (
                  <div key={index} className="relative group">
                    <div className="absolute top-2 right-2 flex gap-1">
                      <span className="text-[10px] font-bold text-slate-300 bg-slate-100 px-1.5 py-0.5 rounded">
                        #{index + 1}
                      </span>
                      {settings.templates.length > 1 && (
                        <button
                          onClick={() => {
                            const newTemplates = settings.templates.filter((_, i) => i !== index);
                            setSettings({ ...settings, templates: newTemplates });
                          }}
                          className="p-1 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded transition-colors"
                          title="Remover variação"
                        >
                          <Trash2 size={14} />
                        </button>
                      )}
                    </div>
                    <textarea
                      ref={el => textareaRefs.current[index] = el}
                      rows={4}
                      className="w-full p-3 bg-white border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none text-sm transition-all resize-y"
                      value={template}
                      onFocus={() => setLastFocusedIndex(index)}
                      onChange={e => {
                        const newTemplates = [...settings.templates];
                        newTemplates[index] = e.target.value;
                        setSettings({ ...settings, templates: newTemplates });
                      }}
                      placeholder={`Variação de mensagem ${index + 1}...`}
                    />
                  </div>
                ))}
              </div>

              <button
                onClick={() => setSettings({ ...settings, templates: [...settings.templates, ''] })}
                className="w-full py-2 border-2 border-dashed border-slate-200 rounded-lg text-slate-500 text-sm font-bold hover:border-emerald-400 hover:text-emerald-600 hover:bg-emerald-50/30 transition-all flex items-center justify-center gap-2"
              >
                <Plus size={16} />
                Adicionar Variação
              </button>
            </div>
          </section>

          <button
            disabled={contacts.length === 0 || isGenerating}
            onClick={startGeneration}
            className={`w-full py-4 rounded-xl font-bold text-white shadow-lg transition-all flex items-center justify-center gap-2 ${contacts.length === 0 || isGenerating
              ? 'bg-slate-300 cursor-not-allowed opacity-70'
              : 'bg-emerald-600 hover:bg-emerald-700 active:scale-95 hover:shadow-emerald-200 hover:shadow-xl'
              }`}
          >
            {isGenerating ? (
              <>
                <div className="animate-spin rounded-full h-5 w-5 border-2 border-white/30 border-t-white"></div>
                Gerando...
              </>
            ) : (
              <>
                <MessageSquare size={20} />
                Gerar Mensagens
              </>
            )}
          </button>
        </div>

        <div className="lg:col-span-2 space-y-6">
          {/* Fila de Contatos Pendentes */}
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
              <div className="flex items-center gap-2 text-slate-700 font-semibold">
                <Users size={20} />
                <h2>Fila de Contatos <span className="ml-2 px-2 py-0.5 bg-blue-500 text-white rounded text-xs">{contacts.filter(c => c.status !== 'sent').length}</span></h2>
              </div>
              {contacts.length > 0 && (
                <button
                  onClick={() => setContacts([])}
                  className="text-xs text-red-500 hover:text-red-600 font-medium flex items-center gap-1 transition-colors"
                >
                  <Trash2 size={14} /> Limpar tudo
                </button>
              )}
            </div>

            {error && (
              <div className="m-6 p-4 bg-red-50 border border-red-100 text-red-700 rounded-xl flex items-center gap-3">
                <AlertCircle size={20} />
                <p className="text-sm font-medium">{error}</p>
              </div>
            )}

            <div className="divide-y divide-slate-100">
              {contacts.filter(c => c.status !== 'sent').length === 0 ? (
                <div className="p-20 text-center">
                  <div className="bg-slate-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Users size={32} className="text-slate-300" />
                  </div>
                  <p className="text-slate-400 font-medium">
                    {contacts.length === 0 ? 'Importe um arquivo CSV para começar.' : 'Todos os contatos foram enviados!'}
                  </p>
                </div>
              ) : (
                contacts
                  .filter(contact => contact.status !== 'sent')
                  .map((contact) => (
                    <div key={contact.id} className="p-6 hover:bg-slate-50/50 transition-colors animate-in fade-in slide-in-from-top-2">
                      <div className="flex justify-between items-center mb-3">
                        <div className="flex items-center gap-3 min-w-0 flex-1">
                          <div className="w-10 h-10 bg-emerald-100 text-emerald-700 rounded-full flex-shrink-0 flex items-center justify-center font-bold text-sm">
                            {contact.name.charAt(0)}
                          </div>
                          <div className="min-w-0">
                            <h3 className="font-bold text-slate-800 truncate">{contact.name}</h3>
                            <p className="text-xs text-slate-500 truncate">+{contact.phone}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 flex-shrink-0 ml-4">
                          <button
                            onClick={() => sendWhatsApp(contact)}
                            className="px-4 py-2 bg-emerald-600 text-white rounded-lg text-xs font-bold flex items-center justify-center gap-2 hover:bg-emerald-700 transition-all shadow-sm active:scale-95 group"
                          >
                            <Send size={14} className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                            Enviar no WhatsApp
                          </button>
                          <span className={`px-2.5 py-1.5 rounded-md text-[10px] uppercase font-black tracking-wider shadow-sm ${contact.status === 'ready' ? 'bg-blue-500 text-white' : 'bg-slate-100 text-slate-400'}`}>
                            {contact.status === 'ready' ? 'Pronta' : 'Pendente'}
                          </span>
                          <button
                            onClick={() => removeContact(contact.id)}
                            className="p-1.5 text-slate-300 hover:text-red-500 transition-colors rounded-lg hover:bg-red-50"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </div>

                      {contact.personalizedMessage && (
                        <div className="mt-4 animate-in fade-in slide-in-from-top-2">
                          <div className="bg-slate-50 border border-slate-200 p-4 rounded-xl relative">
                            <p className="text-sm text-slate-700 whitespace-pre-wrap leading-relaxed">
                              {contact.personalizedMessage}
                            </p>
                          </div>
                        </div>
                      )}


                    </div>
                  ))
              )}
            </div>
          </div>

          {/* Área de Contatos Enviados */}
          {contacts.filter(c => c.status === 'sent').length > 0 && (
            <div
              id="sent-section"
              ref={sentSectionRef}
              className="bg-white rounded-2xl shadow-sm border-red-200 overflow-hidden animate-in fade-in slide-in-from-bottom-4 scroll-mt-8"
            >
              <div className="p-6 border-b border-red-100 flex justify-between items-center bg-red-50/50">
                <div className="flex items-center gap-2 text-red-700 font-semibold">
                  <CheckCircle2 size={20} />
                  <h2>Contatos Enviados <span className="ml-2 px-2 py-0.5 bg-red-600 text-white rounded text-xs">{contacts.filter(c => c.status === 'sent').length}</span></h2>
                </div>
                <button
                  onClick={() => setContacts(prev => prev.filter(c => c.status !== 'sent'))}
                  className="text-xs text-red-500 hover:text-red-600 font-medium flex items-center gap-1 transition-colors"
                >
                  <Trash2 size={14} /> Limpar enviados
                </button>
              </div>

              <div className="divide-y divide-red-100">
                {contacts
                  .filter(contact => contact.status === 'sent')
                  .map((contact) => (
                    <div key={contact.id} className="p-6 hover:bg-red-50/30 transition-colors animate-in fade-in slide-in-from-bottom-2">
                      <div className="flex justify-between items-center mb-3">
                        <div className="flex items-center gap-3 min-w-0 flex-1">
                          <div className="w-10 h-10 bg-red-500 text-white rounded-full flex-shrink-0 flex items-center justify-center font-bold text-sm">
                            {contact.name.charAt(0)}
                          </div>
                          <div className="min-w-0">
                            <h3 className="font-bold text-slate-800 truncate">{contact.name}</h3>
                            <p className="text-xs text-slate-500 truncate">+{contact.phone}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 flex-shrink-0 ml-4">
                          <button
                            onClick={() => sendWhatsApp(contact)}
                            className="px-4 py-2 bg-red-600 text-white rounded-lg text-xs font-bold flex items-center justify-center gap-2 hover:bg-red-700 transition-all shadow-sm active:scale-95 group"
                          >
                            <Send size={14} className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                            Reenviar
                          </button>
                          <span className="px-2.5 py-1.5 rounded-md text-[10px] uppercase font-black tracking-wider shadow-sm bg-red-600 text-white flex items-center gap-1">
                            <CheckCircle2 size={12} />
                            Enviada
                          </span>
                          <button
                            onClick={() => removeContact(contact.id)}
                            className="p-1.5 text-slate-300 hover:text-red-500 transition-colors rounded-lg hover:bg-red-50"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </div>

                      {contact.personalizedMessage && (
                        <div className="mt-4">
                          <div className="bg-red-50 border border-red-200 p-4 rounded-xl relative">
                            <p className="text-sm text-slate-700 whitespace-pre-wrap leading-relaxed">
                              {contact.personalizedMessage}
                            </p>
                          </div>
                        </div>
                      )}


                    </div>
                  ))
                }
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Botão Flutuante para Voltar ao Topo */}
      {isSentSectionVisible && contacts.filter(c => c.status === 'sent').length > 0 && (
        <button
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          className="fixed bottom-8 left-8 bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-3 rounded-full shadow-2xl transition-all active:scale-95 flex items-center gap-2 z-50 animate-in fade-in slide-in-from-bottom-5"
        >
          <ArrowUp size={20} />
          <span className="font-bold text-sm">Voltar aos Não Enviados</span>
        </button>
      )}
    </div>
  );
};

export default App;
