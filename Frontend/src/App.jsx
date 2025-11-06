import React, { useState } from 'react';
import { Layout } from './components/layout/Layout.jsx';
import { Header } from './components/dashboard/Header.jsx';
import { Navigation } from './components/dashboard/Navigation.jsx';
import { PendingRequests } from './components/dashboard/PendingRequests.jsx';
import { KnowledgeBase } from './components/dashboard/KnowledgeBase.jsx';
import { useHelpRequests } from './hooks/useHelpRequests.js';
import { useKnowledgeBase } from './hooks/useKnowledgeBase.js';

function App() {
  const [activeTab, setActiveTab] = useState('pending');
  
  const { 
    requests: pendingRequests, 
    loading: requestsLoading, 
    refresh: refreshRequests,
    lastUpdated 
  } = useHelpRequests(true);
  
  const { 
    knowledge: knowledgeBase,
    refresh: refreshKnowledge 
  } = useKnowledgeBase();

  const handleRefresh = () => {
    if (activeTab === 'pending') {
      refreshRequests();
    } else {
      refreshKnowledge();
    }
  };

  return (
    <Layout>
      <Header 
        lastUpdated={lastUpdated}
        onRefresh={handleRefresh}
        refreshing={requestsLoading}
      />
      
      <Navigation
        activeTab={activeTab}
        onTabChange={setActiveTab}
        pendingCount={pendingRequests.length}
        knowledgeCount={knowledgeBase.length}
      />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === 'pending' && <PendingRequests />}
        {activeTab === 'knowledge' && <KnowledgeBase />}
      </main>
    </Layout>
  );
}

export default App;