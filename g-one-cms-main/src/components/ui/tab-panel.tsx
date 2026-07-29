import React, { createContext, useContext, useState } from 'react';
import { cn } from '~/lib/utils';

// Context để quản lý active tab
interface TabPanelContextType {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

const TabPanelContext = createContext<TabPanelContextType | undefined>(undefined);

// Hook để sử dụng context
const useTabPanel = () => {
  const context = useContext(TabPanelContext);
  if (!context) {
    throw new Error('useTabPanel must be used within a TabPanelRoot');
  }
  return context;
};

// Root component chứa toàn bộ TabPanel
interface TabPanelRootProps {
  children: React.ReactNode;
  defaultValue: string;
  className?: string;
}

export function TabPanelRoot({ children, defaultValue, className }: TabPanelRootProps) {
  const [activeTab, setActiveTab] = useState(defaultValue);

  return (
    <TabPanelContext.Provider value={{ activeTab, setActiveTab }}>
      <div className={cn('w-full', className)}>{children}</div>
    </TabPanelContext.Provider>
  );
}

// Tab List - container cho các tab buttons
interface TabPanelListProps {
  children: React.ReactNode;
  className?: string;
}

export function TabPanelList({ children, className }: TabPanelListProps) {
  return (
    <div className={cn('flex border-b border-gray-200 bg-white rounded-t-lg shadow-sm', className)}>
      {children}
    </div>
  );
}

// Tab Trigger - nút để chuyển tab
interface TabPanelTriggerProps {
  value: string;
  children: React.ReactNode;
  className?: string;
}

export function TabPanelTrigger({ value, children, className }: TabPanelTriggerProps) {
  const { activeTab, setActiveTab } = useTabPanel();
  const isActive = activeTab === value;

  return (
    <button
      onClick={() => setActiveTab(value)}
      className={cn(
        'flex-1 px-6 py-4 text-[16px] font-bold transition-all duration-200',
        'hover:bg-gray-50 hover:text-gray-900',
        'focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2',
        isActive
          ? 'text-blue-600 border-blue-600 bg-blue-500 text-white'
          : 'text-gray-600 hover:text-gray-900',
        className,
      )}
    >
      {children}
    </button>
  );
}

// Tab Content - nội dung của từng tab
interface TabPanelContentProps {
  value: string;
  children: React.ReactNode;
  className?: string;
}

export function TabPanelContent({ value, children, className }: TabPanelContentProps) {
  const { activeTab } = useTabPanel();

  if (activeTab !== value) {
    return null;
  }

  return (
    <div
      className={cn(
        'bg-white shadow-sm border border-t-0 border-gray-200',
        'p-6 min-h-[400px]',
        className,
      )}
    >
      {children}
    </div>
  );
}
