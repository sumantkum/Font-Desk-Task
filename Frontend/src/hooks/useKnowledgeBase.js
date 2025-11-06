import { useState, useEffect, useCallback } from 'react';
import { api } from '../services/api.js';

export const useKnowledgeBase = (autoRefresh = false) => {
  const [knowledge, setKnowledge] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchKnowledge = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await api.ai.getKnowledgeBase();
      
      if (response.success) {
        setKnowledge(response.data || []);
      } else {
        throw new Error(response.error || 'Failed to fetch knowledge base');
      }
    } catch (err) {
      console.error('Error fetching knowledge base:', err);
      setError(err.message || 'Failed to load knowledge base');
      setKnowledge([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchKnowledge();

    if (autoRefresh) {
      const interval = setInterval(fetchKnowledge, 30000);
      return () => clearInterval(interval);
    }
  }, [fetchKnowledge, autoRefresh]);

  return {
    knowledge,
    loading,
    error,
    refresh: fetchKnowledge,
    count: knowledge.length
  };
};