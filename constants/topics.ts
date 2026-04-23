export const CONVERSATION_TOPICS = [
  {
    id: 'ethics-ai',
    name: 'Ética em IA',
    description: 'Discuta questões éticas relacionadas a inteligência artificial',
    difficulty: 'B2',
  },
  {
    id: 'remote-work',
    name: 'Trabalho Remoto',
    description: 'Explore os desafios e benefícios do trabalho remoto',
    difficulty: 'B2',
  },
  {
    id: 'climate-change',
    name: 'Mudanças Climáticas',
    description: 'Debata soluções para questões ambientais globais',
    difficulty: 'B2',
  },
  {
    id: 'mental-health',
    name: 'Saúde Mental',
    description: 'Converse sobre bem-estar mental na sociedade moderna',
    difficulty: 'B2',
  },
  {
    id: 'ai-jobs',
    name: 'IA e Emprego',
    description: 'Analise o impacto da IA no mercado de trabalho',
    difficulty: 'B2',
  },
  {
    id: 'cultural-differences',
    name: 'Diferenças Culturais',
    description: 'Explore como a cultura influencia negócios e comunicação',
    difficulty: 'B2',
  },
  {
    id: 'education',
    name: 'Educação Online',
    description: 'Discuta o futuro da educação digital',
    difficulty: 'B2',
  },
  {
    id: 'social-media',
    name: 'Redes Sociais',
    description: 'Analise o impacto das redes sociais na sociedade',
    difficulty: 'B2',
  },
];

export function getTopicById(id: string) {
  return CONVERSATION_TOPICS.find((topic) => topic.id === id);
}

export function getRandomTopic() {
  return CONVERSATION_TOPICS[Math.floor(Math.random() * CONVERSATION_TOPICS.length)];
}
