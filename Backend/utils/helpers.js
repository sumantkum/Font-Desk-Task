
export const generateRequestId = () => {
  return `req_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
};

export const normalizePhoneNumber = (phone) => {
  return phone.replace(/\D/g, '').replace(/^1/, '');
};

export const calculateConfidence = (question, knowledge) => {
  const questionWords = question.toLowerCase().split(/\s+/);
  const knowledgeWords = knowledge.question.toLowerCase().split(/\s+/);
  
  const commonWords = questionWords.filter(word => 
    knowledgeWords.includes(word) && word.length > 2
  );
  
  return commonWords.length / Math.max(questionWords.length, knowledgeWords.length);
};

export const formatTimestamp = (date) => {
  return new Date(date).toISOString().replace('T', ' ').substring(0, 19);
};

export const sanitizeInput = (input) => {
  if (typeof input !== 'string') return input;
  return input.trim().replace(/[<>]/g, '');
};

export const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

export const isBusinessHours = () => {
  const now = new Date();
  const hours = now.getHours();
  const day = now.getDay();
  
  // Monday to Friday, 9 AM to 6 PM
  return day >= 1 && day <= 5 && hours >= 9 && hours < 18;
};