import React from 'react';
import { cn } from '~/lib/utils';

interface TablePageLayoutProps {
  children: React.ReactNode;
  className?: string;
}

export const TablePageLayout: React.FC<TablePageLayoutProps> = ({ children, className }) => {
  return (
    <div className="flex w-full min-h-screen bg-background">
      {/* Main content */}
      <main className={cn('flex-1 p-8', className)}>
        <div className="max-w-[1400px] mx-auto">
          {/* Content */}
          <div className="space-y-6">{children}</div>
        </div>
      </main>
    </div>
  );
};
