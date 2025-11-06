import React from 'react';
import { useKnowledgeBase } from '../../hooks/useKnowledgeBase.js';
import { LoadingSpinner } from '../common/LoadingSpinner.jsx';
import { SourceBadge } from '../common/StatusBadge.jsx';

const KnowledgeItem = ({ item }) => {
  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString();
  };

  return (
    <tr className="hover:bg-gray-50 transition-colors duration-150">
      <td className="px-6 py-4 whitespace-normal align-top">
        <div className="text-sm font-medium text-gray-900 mb-1">
          {item.question}
        </div>
        {item.tags && item.tags.length > 0 && (
          <div className="flex flex-wrap gap-1 mt-1">
            {item.tags.map((tag, index) => (
              <span
                key={index}
                className="inline-block bg-gray-100 text-gray-600 px-2 py-1 rounded text-xs"
              >
                {tag}
              </span>
            ))}
          </div>
        )}
      </td>
      
      <td className="px-6 py-4 whitespace-normal align-top">
        <div className="text-sm text-gray-900 leading-relaxed">
          {item.answer}
        </div>
      </td>
      
      <td className="px-6 py-4 whitespace-nowrap align-top">
        <SourceBadge source={item.source} />
      </td>
      
      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 align-top">
        <div className="text-center">
          <span className="font-medium text-gray-900">{item.usageCount}</span>
          <div className="text-xs text-gray-400">uses</div>
        </div>
      </td>
      
      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 align-top">
        {formatDate(item.lastUsed)}
      </td>
    </tr>
  );
};

export const KnowledgeBase = () => {
  const { knowledge, loading, error, count, refresh } = useKnowledgeBase();

  if (loading) {
    return (
      <div className="py-12">
        <LoadingSpinner 
          size="lg" 
          text="Loading knowledge base..." 
        />
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-md p-6 text-center">
        <div className="text-red-600 text-4xl mb-4">⚠️</div>
        <h3 className="text-lg font-medium text-red-800 mb-2">
          Failed to load knowledge base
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

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-xl font-semibold text-gray-900">
            Knowledge Base
          </h2>
          <p className="text-sm text-gray-600 mt-1">
            {count} entr{count !== 1 ? 'ies' : 'y'} in the AI knowledge base
          </p>
        </div>
        <button
          onClick={refresh}
          className="bg-white text-gray-700 px-4 py-2 border border-gray-300 rounded-md text-sm font-medium hover:bg-gray-50 transition-colors duration-200"
        >
          Refresh
        </button>
      </div>

      <div className="bg-white shadow-sm rounded-lg border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Question
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Answer
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Source
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Usage
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Last Used
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {knowledge.map((item) => (
                <KnowledgeItem key={item._id} item={item} />
              ))}
            </tbody>
          </table>
        </div>

        {count === 0 && (
          <div className="text-center py-12">
            <div className="text-gray-400 text-4xl mb-4">📚</div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              No knowledge entries yet
            </h3>
            <p className="text-gray-600">
              Knowledge base entries will appear here as supervisors respond to help requests.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};