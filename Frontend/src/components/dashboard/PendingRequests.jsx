import React, { useState } from 'react';
import { useHelpRequests } from '../../hooks/useHelpRequests.js';
import { LoadingSpinner } from '../common/LoadingSpinner.jsx';
import { StatusBadge } from '../common/StatusBadge.jsx';

const RequestItem = ({ request, onSubmitResponse, submitting }) => {
  const [response, setResponse] = useState('');

  const handleSubmit = async () => {
    if (!response.trim()) return;
    
    try {
      await onSubmitResponse(request.requestId, response);
      setResponse('');
    } catch (error) {
      console.error('Failed to submit response:', error);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleString();
  };

  const getTimeAgo = (dateString) => {
    const now = new Date();
    const then = new Date(dateString);
    const diffMinutes = Math.floor((now - then) / (1000 * 60));
    
    if (diffMinutes < 1) return 'Just now';
    if (diffMinutes < 60) return `${diffMinutes}m ago`;
    
    const diffHours = Math.floor(diffMinutes / 60);
    if (diffHours < 24) return `${diffHours}h ago`;
    
    const diffDays = Math.floor(diffHours / 24);
    return `${diffDays}d ago`;
  };

  return (
    <div className="bg-white shadow-sm rounded-lg border border-gray-200 p-6 hover:shadow-md transition-shadow duration-200">
      <div className="flex justify-between items-start mb-4">
        <div className="flex-1">
          <div className="flex items-center space-x-3 mb-2">
            <h3 className="text-lg font-semibold text-gray-900">
              Question from {request.callerId}
            </h3>
            <StatusBadge status={request.status} />
          </div>
          <p className="text-sm text-gray-500 font-mono">
            ID: {request.requestId}
          </p>
        </div>
        <div className="text-right text-sm text-gray-500">
          <div>{getTimeAgo(request.createdAt)}</div>
          <div className="text-xs">{formatDate(request.createdAt)}</div>
        </div>
      </div>

      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Customer Question:
        </label>
        <div className="bg-gray-50 p-4 rounded-md border">
          <p className="text-gray-900 leading-relaxed">{request.question}</p>
        </div>
      </div>

      <div className="space-y-4">
        <div>
          <label 
            htmlFor={`response-${request.requestId}`}
            className="block text-sm font-medium text-gray-700 mb-2"
          >
            Your Response:
          </label>
          <textarea
            id={`response-${request.requestId}`}
            rows={4}
            value={response}
            onChange={(e) => setResponse(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none transition-colors duration-200"
            placeholder="Type your answer here. This will be sent to the customer and added to the knowledge base..."
            disabled={submitting}
          />
        </div>
        
        <div className="flex justify-between items-center">
          <div className="text-sm text-gray-500">
            {request.timeoutAt && (
              <p>Timeout: {formatDate(request.timeoutAt)}</p>
            )}
          </div>
          <button
            onClick={handleSubmit}
            disabled={!response.trim() || submitting}
            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200"
          >
            {submitting ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                Submitting...
              </>
            ) : (
              'Submit Response'
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export const PendingRequests = () => {
  const { 
    requests, 
    loading, 
    error, 
    lastUpdated, 
    refresh, 
    submitResponse,
    count 
  } = useHelpRequests(true);
  
  const [submittingId, setSubmittingId] = useState(null);

  const handleSubmitResponse = async (requestId, response) => {
    setSubmittingId(requestId);
    try {
      await submitResponse(requestId, response);
    } finally {
      setSubmittingId(null);
    }
  };

  if (loading && requests.length === 0) {
    return (
      <div className="py-12">
        <LoadingSpinner 
          size="lg" 
          text="Loading help requests..." 
        />
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-md p-6 text-center">
        <div className="text-red-600 text-4xl mb-4">⚠️</div>
        <h3 className="text-lg font-medium text-red-800 mb-2">
          Failed to load requests
        </h3>
        <p className="text-red-600 mb-4">{error}</p>
        <button
          onClick={refresh}
          className="bg-red-600 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-red-700 transition-colors duration-200"
        >
          Try Again
        </button>
      </div>
    );
  }

  if (count === 0) {
    return (
      <div className="text-center py-16 bg-gray-50 rounded-lg border-2 border-dashed border-gray-300">
        <div className="text-6xl mb-4">🎉</div>
        <h3 className="text-xl font-semibold text-gray-900 mb-2">
          No pending requests
        </h3>
        <p className="text-gray-600 max-w-md mx-auto">
          All help requests have been handled. The AI is managing everything smoothly!
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-xl font-semibold text-gray-900">
            Pending Help Requests
          </h2>
          <p className="text-sm text-gray-600 mt-1">
            {count} request{count !== 1 ? 's' : ''} awaiting supervisor response
          </p>
        </div>
        <button
          onClick={refresh}
          disabled={loading}
          className="bg-white text-gray-700 px-4 py-2 border border-gray-300 rounded-md text-sm font-medium hover:bg-gray-50 transition-colors duration-200 disabled:opacity-50"
        >
          {loading ? 'Refreshing...' : 'Refresh'}
        </button>
      </div>

      <div className="grid gap-6">
        {requests.map((request) => (
          <RequestItem
            key={request.requestId}
            request={request}
            onSubmitResponse={handleSubmitResponse}
            submitting={submittingId === request.requestId}
          />
        ))}
      </div>
    </div>
  );
};