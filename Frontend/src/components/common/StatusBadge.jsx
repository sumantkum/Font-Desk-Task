import React from 'react';

const statusConfig = {
  pending: {
    color: 'bg-yellow-100 text-yellow-800 border-yellow-200',
    text: 'Pending'
  },
  resolved: {
    color: 'bg-green-100 text-green-800 border-green-200',
    text: 'Resolved'
  },
  unresolved: {
    color: 'bg-red-100 text-red-800 border-red-200',
    text: 'Unresolved'
  },
  timed_out: {
    color: 'bg-gray-100 text-gray-800 border-gray-200',
    text: 'Timed Out'
  }
};

export const StatusBadge = ({ status, className = '' }) => {
  const config = statusConfig[status] || statusConfig.pending;
  
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${config.color} ${className}`}>
      {config.text}
    </span>
  );
};

export const SourceBadge = ({ source }) => {
  const isInitial = source === 'initial';
  const color = isInitial 
    ? 'bg-green-100 text-green-800' 
    : 'bg-blue-100 text-blue-800';
  
  const text = isInitial ? 'Initial' : 'Learned';
  
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${color}`}>
      {text}
    </span>
  );
};