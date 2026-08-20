import React, { useState } from 'react';
import { useAuth, AuthProvider } from './context/AuthContext';
import { Layout } from './components/layout/Layout';
import { LoginPage } from './pages/LoginPage';
import { DashboardPage } from './pages/DashboardPage';
import { RecoveryCenterPage } from './pages/RecoveryCenterPage';
import { RecoveryCaseDetailPage } from './pages/RecoveryCaseDetailPage';
import { AIAgentPage } from './pages/AIAgentPage';
import { SimulationPage } from './pages/SimulationPage';
import { TransactionsPage } from './pages/TransactionsPage';
import { PaymentLinksPage } from './pages/PaymentLinksPage';
import { CustomersPage } from './pages/CustomersPage';
import { CustomerDetailPage } from './pages/CustomerDetailPage';
import { MLPredictionsPage } from './pages/MLPredictionsPage';
import { RiskAnalysisPage } from './pages/RiskAnalysisPage';
import { AgentLogsPage } from './pages/AgentLogsPage';
import { WebhooksPage } from './pages/WebhooksPage';
import { AuditLogsPage } from './pages/AuditLogsPage';
import { SettingsPage } from './pages/SettingsPage';

function AppContent() {
  const { isAuthenticated, loading } = useAuth();
  const [currentTab, setCurrentTab] = useState<string>('dashboard');
  const [selectedCaseId, setSelectedCaseId] = useState<string | null>(null);
  const [selectedCustomerId, setSelectedCustomerId] = useState<string | null>(null);

  if (loading) {
    return (
      <div className="min-h-screen w-screen bg-[#0B0F19] flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="h-10 w-10 animate-spin rounded-full border-2 border-indigo-500 border-t-transparent" />
          <p className="text-xs font-semibold text-slate-400">Loading RecoverAI Autonomous Platform...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <LoginPage />;
  }

  const handleSelectCase = (caseId: string) => {
    setSelectedCaseId(caseId);
    setCurrentTab('recovery_detail');
  };

  const handleSelectCustomer = (customerId: string) => {
    setSelectedCustomerId(customerId);
    setCurrentTab('customer_detail');
  };

  const renderActiveView = () => {
    switch (currentTab) {
      case 'dashboard':
        return (
          <DashboardPage
            onNavigateTab={(tab) => setCurrentTab(tab)}
            onOpenSimulation={() => setCurrentTab('simulation')}
          />
        );
      case 'recovery_center':
        return <RecoveryCenterPage onSelectCase={handleSelectCase} />;
      case 'recovery_detail':
        return selectedCaseId ? (
          <RecoveryCaseDetailPage
            caseId={selectedCaseId}
            onBack={() => setCurrentTab('recovery_center')}
            onSelectCustomer={handleSelectCustomer}
          />
        ) : (
          <RecoveryCenterPage onSelectCase={handleSelectCase} />
        );
      case 'ai_agent':
        return <AIAgentPage onSelectCase={handleSelectCase} />;
      case 'analytics':
        return (
          <DashboardPage
            onNavigateTab={(tab) => setCurrentTab(tab)}
            onOpenSimulation={() => setCurrentTab('simulation')}
          />
        );
      case 'transactions':
        return <TransactionsPage />;
      case 'payment_links':
        return <PaymentLinksPage />;
      case 'customers':
        return <CustomersPage onSelectCustomer={handleSelectCustomer} />;
      case 'customer_detail':
        return selectedCustomerId ? (
          <CustomerDetailPage
            customerId={selectedCustomerId}
            onBack={() => setCurrentTab('customers')}
          />
        ) : (
          <CustomersPage onSelectCustomer={handleSelectCustomer} />
        );
      case 'ml_predictions':
        return <MLPredictionsPage />;
      case 'risk_analysis':
        return <RiskAnalysisPage />;
      case 'agent_logs':
        return <AgentLogsPage />;
      case 'simulation':
        return (
          <SimulationPage
            onSelectCase={handleSelectCase}
            onNavigateTab={(tab) => setCurrentTab(tab)}
          />
        );
      case 'webhooks':
        return <WebhooksPage />;
      case 'audit_logs':
        return <AuditLogsPage />;
      case 'settings':
        return <SettingsPage />;
      default:
        return (
          <DashboardPage
            onNavigateTab={(tab) => setCurrentTab(tab)}
            onOpenSimulation={() => setCurrentTab('simulation')}
          />
        );
    }
  };

  return (
    <Layout
      currentTab={currentTab}
      setCurrentTab={setCurrentTab}
      onOpenSimulation={() => setCurrentTab('simulation')}
    >
      {renderActiveView()}
    </Layout>
  );
}

export function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;
