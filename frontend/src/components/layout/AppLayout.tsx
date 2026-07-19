import React from 'react';

interface AppLayoutProps {
  sidebar: React.ReactNode;
  sidebarOpen: boolean;
  onCloseSidebar: () => void;
  rightPanel: React.ReactNode;
  rightPanelOpen: boolean;
  onCloseRightPanel: () => void;
  children: React.ReactNode;
}

export const AppLayout: React.FC<AppLayoutProps> = ({
  sidebar,
  sidebarOpen,
  onCloseSidebar,
  rightPanel,
  rightPanelOpen,
  onCloseRightPanel,
  children
}) => {
  return (
    <div className="flex-1 flex min-h-0 relative overflow-hidden h-full">
      {}
      <div 
        className={`fixed inset-y-0 left-0 w-[280px] z-50 transition-transform duration-300 lg:relative lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {sidebar}
      </div>

      {}
      {sidebarOpen && (
        <div 
          onClick={onCloseSidebar}
          className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs z-40 lg:hidden"
        />
      )}

      {}
      <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden relative">
        {children}
      </div>

      {}
      <div
        className={`fixed inset-y-0 right-0 w-full max-w-[420px] z-50 transition-transform duration-300 xl:relative xl:translate-x-0 ${
          rightPanelOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        {rightPanel}
      </div>

      {}
      {rightPanelOpen && (
        <div 
          onClick={onCloseRightPanel}
          className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs z-40 xl:hidden"
        />
      )}
    </div>
  );
};
