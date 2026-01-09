
import { Contact, CampaignSettings } from "../types";

export const generatePersonalizedMessages = async (
  contacts: Contact[],
  settings: CampaignSettings
): Promise<Contact[]> => {
  // Simula um pequeno delay para dar feedback visual de "processando"
  await new Promise(resolve => setTimeout(resolve, 500));

  // Função auxiliar para processar Spintax: {Olá|Oi|E aí}
  const processSpintax = (text: string): string => {
    let processed = text;
    // Regex para encontrar o padrão {a|b|c} mais interno
    const spintaxRegex = /\{([^{}]+)\}/g;

    // Enquanto houver padrões Spintax, resolva-os
    while (spintaxRegex.test(processed)) {
      processed = processed.replace(spintaxRegex, (match, content) => {
        const options = content.split('|');
        const randomOption = options[Math.floor(Math.random() * options.length)];
        return randomOption;
      });
    }
    return processed;
  };

  return contacts.map(contact => {
    let message = settings.baseMessage;

    // 1. Processar Spintax (Variações) PRIMEIRO
    // Isso permite variações que contêm variáveis, ex: {Olá {nome}|Oi {nome}}
    message = processSpintax(message);

    // 2. Substituição de variáveis
    message = message.replace(/{nome}/gi, contact.name);
    message = message.replace(/{empresa}/gi, contact.company || '');
    message = message.replace(/{telefone}/gi, contact.phone);
    message = message.replace(/{info}/gi, contact.customData || '');

    // Limpeza de espaços duplos que podem surgir se alguma variável estiver vazia
    message = message.replace(/\s+/g, ' ').trim();

    return {
      ...contact,
      personalizedMessage: message,
      status: 'ready'
    } as Contact;
  });
};
