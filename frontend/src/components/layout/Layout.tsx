import React from 'react';
import { Sidebar } from './Sidebar';
import { Navbar } from './Navbar';

interface LayoutProps {
  currentTab: string;
  setCurrentTab: (tab: string) => void;
  pendingApprovalsCount?: number;
  onOpenSimulation: () => void;
  children: React.ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({
  currentTab,
  setCurrentTab,
  pendingApprovalsCount,
  onOpenSimulation,
  children,
}) => {
  return (
    <div className="flex h-screen w-screen overflow-hidden bg-[#0B0F19]">
      <Sidebar
        currentTab={currentTab}
        setCurrentTab={setCurrentTab}
        pendingApprovalsCount={pendingApprovalsCount}
      />
      <div className="flex flex-1 flex-col overflow-hidden">
        <Navbar onOpenSimulation={onOpenSimulation} />
        <main className="flex-1 overflow-y-auto p-6 md:p-8 scrollbar-thin">
          <div className="max-w-7xl mx-auto space-y-6">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
};
