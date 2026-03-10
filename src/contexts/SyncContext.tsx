import React, { createContext, useContext, useState, useEffect } from 'react';
import { cn } from '../lib/utils';
import { apiFetch } from '../lib/api';

interface SyncQueueItem {
  id: string;
  type: 'APR' | 'CHECKLIST' | 'DDS' | 'PGR' | 'FDS' | 'FUNCIONARIO' | 'FOTO';
  data: any;
  endpoint: string;
}

interface SyncContextType {
  isOnline: boolean;
  pendingCount: number;
  addToQueue: (item: Omit<SyncQueueItem, 'id'>) => void;
  syncNow: () => Promise<void>;
  queryLocal: <T>(type: SyncQueueItem['type'], filter?: (item: T) => boolean) => T[];
}

const SyncContext = createContext<SyncContextType | undefined>(undefined);

export function SyncProvider({ children }: { children: React.ReactNode }) {
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const addToQueue = async (item: Omit<SyncQueueItem, 'id'>) => {
    try {
      await apiFetch(item.endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(item.data),
      });
    } catch (error) {
      console.error('Failed to save item:', error);
    }
  };

  const syncNow = async () => {
    // No-op, Firestore handles sync automatically
  };

  const queryLocal = <T,>(type: SyncQueueItem['type'], filter?: (item: T) => boolean): T[] => {
    return []; // Local queue is no longer needed with Firestore offline persistence
  };

  return (
    <SyncContext.Provider value={{ isOnline: true, pendingCount: 0, addToQueue, syncNow, queryLocal }}>
      {children}
      {/* Offline Indicator */}
      <div className="fixed bottom-4 right-4 z-50 flex items-center gap-2">
        <div className={cn(
          "w-3 h-3 rounded-full",
          isOnline ? "bg-green-500" : "bg-red-500"
        )} />
        <span className="text-xs font-medium text-gray-600 dark:text-gray-400">
          {isOnline ? 'Online' : 'Offline Mode'}
        </span>
      </div>
    </SyncContext.Provider>
  );
}

export function useSync() {
  const context = useContext(SyncContext);
  if (!context) throw new Error('useSync must be used within SyncProvider');
  return context;
}
