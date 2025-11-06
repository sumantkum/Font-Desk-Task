import { useState, useEffect, useCallback } from 'react';
import { api } from '../services/api.js';

export const useHelpRequests = (autoRefresh = true) => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(null);

  const fetchRequests = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await api.ai.getPendingRequests();
      
      if (response.success) {
        setRequests(response.data || []);
        setLastUpdated(new Date());
      } else {
        throw new Error(response.error || 'Failed to fetch requests');
      }
    } catch (err) {
      console.error('Error fetching help requests:', err);
      setError(err.message || 'Failed to load help requests');
      setRequests([]);
    } finally {
      setLoading(false);
    }
  }, []);

  const submitResponse = async (requestId, response) => {
    if (!requestId || !response?.trim()) {
      throw new Error('Request ID and response are required');
    }

    try {
      const result = await api.ai.supervisorResponse({
        requestId,
        response: response.trim()
      });

      if (result.success) {
        setRequests(prev => prev.filter(req => req.requestId !== requestId));
        return result.data;
      } else {
        throw new Error(result.error || 'Failed to submit response');
      }
    } catch (err) {
      console.error('Error submitting response:', err);
      throw err;
    }
  };

  useEffect(() => {
    fetchRequests();

    if (autoRefresh) {
      const interval = setInterval(fetchRequests, 10000);
      return () => clearInterval(interval);
    }
  }, [fetchRequests, autoRefresh]);

  return {
    requests,
    loading,
    error,
    lastUpdated,
    refresh: fetchRequests,
    submitResponse,
    count: requests.length
  };
};