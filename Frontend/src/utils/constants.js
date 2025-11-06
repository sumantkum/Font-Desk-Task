export const API_ENDPOINTS = {
  INCOMING_CALL: '/ai/incoming-call',
  SUPERVISOR_RESPONSE: '/ai/supervisor-response',
  PENDING_REQUESTS: '/ai/pending-requests',
  KNOWLEDGE_BASE: '/ai/knowledge-base',
  STATS: '/ai/stats',
  HEALTH: '/health'
};

export const REQUEST_STATUS = {
  PENDING: 'pending',
  RESOLVED: 'resolved',
  UNRESOLVED: 'unresolved',
  TIMED_OUT: 'timed_out'
};

export const STATUS_COLORS = {
  pending: 'bg-yellow-100 text-yellow-800 border-yellow-200',
  resolved: 'bg-green-100 text-green-800 border-green-200',
  unresolved: 'bg-red-100 text-red-800 border-red-200',
  timed_out: 'bg-gray-100 text-gray-800 border-gray-200'
};

export const STATUS_LABELS = {
  pending: 'Pending',
  resolved: 'Resolved',
  unresolved: 'Unresolved',
  timed_out: 'Timed Out'
};

export const KNOWLEDGE_SOURCES = {
  INITIAL: 'initial',
  LEARNED: 'learned'
};

export const SOURCE_COLORS = {
  initial: 'bg-green-100 text-green-800',
  learned: 'bg-blue-100 text-blue-800'
};

export const SOURCE_LABELS = {
  initial: 'Initial',
  learned: 'Learned'
};

export const REFRESH_INTERVALS = {
  REQUESTS: 10000,
  KNOWLEDGE: 30000
};

export const DEFAULT_AI_RESPONSE = "Let me check with my supervisor and get back to you.";

export const TIMEOUT_MESSAGE = "We were unable to get an answer for your question in time. Please call back or try again later.";