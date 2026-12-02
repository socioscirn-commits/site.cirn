export const PT = ['NOTICIA', 'EVENTO', 'PARASHA', 'SINAGOGA', 'BROTOS', 'CHAGUIM'] as const;
export const PT_LABEL: Record<(typeof PT)[number], string> = { NOTICIA: 'Notícia', EVENTO: 'Evento', PARASHA: 'Parashá', SINAGOGA: 'Sinagoga', BROTOS: 'Brotos', CHAGUIM: 'Chaguim' };
