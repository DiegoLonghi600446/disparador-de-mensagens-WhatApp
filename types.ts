
export interface Contact {
  id: string;
  name: string;
  phone: string;
  company?: string;
  lastInteraction?: string;
  customData?: string;
  personalizedMessage?: string;
  status: 'pending' | 'generating' | 'ready' | 'sent';
}

export interface CampaignSettings {
  templates: string[];
}
