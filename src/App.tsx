import { useState, useEffect } from 'react';
import { Plus } from 'lucide-react';
import type { TodoItem, WYDLog, MoodRating } from './types';
import { 
  loadTodosFromStorage, 
  saveTodosToStorage, 
  loadWYDLogsFromStorage, 
  saveWYDLogsToStorage,
  loadActiveWYDFromStorage,
  saveActiveWYDToStorage 
} from './utils/storage';
import { 
  processScheduledTodos, 
  playNotificationSound, 
  sendBrowserNotification,
  calculateNextOccurrence 
} from './utils/scheduler';
import { Header } from './components/Header';
import type { ActiveTab } from './components/Header';
import { TodoArea } from './components/TodoArea';
import { AddTodoModal } from './components/AddTodoModal';
import { WydLogger } from './components/WydLogger';
import { HistoryAnalytics } from './components/HistoryAnalytics';
import { ExportModal } from './components/ExportModal';
import { UpcomingModal } from './components/UpcomingModal';
import { differenceInSeconds, parseISO } from 'date-fns';

export function App() {
  const [todos, setTodos] = useState<TodoItem[]>(() => loadTodosFromStorage());
  const [wydLogs, setWydLogs] = useState<WYDLog[]>(() => loadWYDLogsFromStorage());
  const [activeWyd, setActiveWyd] = useState<WYDLog | null>(() => loadActiveWYDFromStorage());

  const [activeTab, setActiveTab] = useState<ActiveTab>('todos');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isUpcomingModalOpen, setIsUpcomingModalOpen] = useState(false);
  const [notificationPermission, setNotificationPermission] = useState<NotificationPermission>(
    typeof window !== 'undefined' && 'Notification' in window ? Notification.permission : 'default'
  );

  // Sync state to storage
  useEffect(() => {
    saveTodosToStorage(todos);
  }, [todos]);

  useEffect(() => {
    saveWYDLogsToStorage(wydLogs);
  }, [wydLogs]);

  useEffect(() => {
    saveActiveWYDToStorage(activeWyd);
  }, [activeWyd]);

  // Background Task Scheduler Tick (Checks every 10 seconds)
  useEffect(() => {
    const checkSchedule = () => {
      const { updatedTodos, newlyActivated } = processScheduledTodos(todos);
      if (newlyActivated.length > 0) {
        setTodos(updatedTodos);
        playNotificationSound();
        newlyActivated.forEach(t => sendBrowserNotification(t));
      }
    };

    checkSchedule(); // Immediate check on mount
    const interval = setInterval(checkSchedule, 10000);
    return () => clearInterval(interval);
  }, [todos]);

  // Request Notifications Permission
  const requestNotificationPermission = async () => {
    if (!('Notification' in window)) {
      alert('This browser does not support desktop notifications.');
      return;
    }
    const perm = await Notification.requestPermission();
    setNotificationPermission(perm);
  };

  // Add new todo
  const handleAddTodo = (newTodo: TodoItem) => {
    setTodos(prev => [...prev, newTodo]);
  };

  // Delete todo
  const handleDeleteTodo = (todoId: string) => {
    setTodos(prev => prev.filter(t => t.id !== todoId));
  };

  // Import todos handler
  const handleImportTodos = (newTodos: TodoItem[], mode: 'append' | 'replace') => {
    setTodos(prev => {
      if (mode === 'replace') {
        return newTodos;
      }
      return [...prev, ...newTodos];
    });
  };

  // Complete active todo & handle recurring rescheduling
  const handleCompleteTodo = (todoId: string) => {
    const nowIso = new Date().toISOString();
    
    setTodos(prev => {
      const target = prev.find(t => t.id === todoId);
      if (!target) return prev;

      const updatedList = prev.map(t => {
        if (t.id === todoId) {
          return {
            ...t,
            status: 'completed' as const,
            completedTime: nowIso
          };
        }
        return t;
      });

      // If repeating task, automatically schedule its next occurrence!
      if (target.scheduleType === 'repeating' && target.recurrence) {
        const nextDate = calculateNextOccurrence(target.recurrence, new Date());
        const nextTask: TodoItem = {
          id: 'todo-' + Date.now(),
          title: target.title,
          description: target.description,
          scheduleType: 'repeating',
          recurrence: target.recurrence,
          nextScheduledTime: nextDate.toISOString(),
          status: 'scheduled',
          createdAt: nowIso
        };
        updatedList.push(nextTask);
      }

      return updatedList;
    });
  };

  // Start WYD session
  const handleStartWyd = (title: string) => {
    const newLog: WYDLog = {
      id: 'wyd-' + Date.now(),
      title,
      startTime: new Date().toISOString(),
      status: 'in-progress'
    };
    setActiveWyd(newLog);
  };

  // End / Switch WYD session
  const handleEndWyd = (log: WYDLog, mood: MoodRating, comment: string) => {
    const endIso = new Date().toISOString();
    const duration = differenceInSeconds(parseISO(endIso), parseISO(log.startTime));

    const completedLog: WYDLog = {
      ...log,
      endTime: endIso,
      durationSeconds: Math.max(0, duration),
      mood,
      comment: comment.trim() || undefined,
      status: 'completed'
    };

    setWydLogs(prev => [completedLog, ...prev]);
    setActiveWyd(null);
  };

  // Clear History
  const handleClearHistory = () => {
    if (window.confirm('Are you sure you want to clear completed tasks and past WYD logs?')) {
      setTodos(prev => prev.filter(t => t.status !== 'completed'));
      setWydLogs([]);
    }
  };

  const activeTodosCount = todos.filter(t => t.status === 'active').length;

  return (
    <div className="app-container">
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        activeTodosCount={activeTodosCount}
        isWydActive={!!activeWyd}
        notificationPermission={notificationPermission}
        requestNotificationPermission={requestNotificationPermission}
        onOpenUpcomingModal={() => setIsUpcomingModalOpen(true)}
      />

      <main>
        {activeTab === 'todos' && (
          <TodoArea
            todos={todos}
            onCompleteTodo={handleCompleteTodo}
            onDeleteTodo={handleDeleteTodo}
            onOpenAddModal={() => setIsAddModalOpen(true)}
          />
        )}

        {activeTab === 'wyd' && (
          <WydLogger
            activeWyd={activeWyd}
            onStartWyd={handleStartWyd}
            onEndWyd={handleEndWyd}
          />
        )}

        {activeTab === 'history' && (
          <HistoryAnalytics
            todos={todos}
            wydLogs={wydLogs}
            onClearHistory={handleClearHistory}
          />
        )}

        {activeTab === 'export' && (
          <ExportModal
            todos={todos}
            wydLogs={wydLogs}
            onImportTodos={handleImportTodos}
          />
        )}
      </main>

      {/* Floating Add Task FAB Button */}
      <button
        className="fab-button"
        onClick={() => setIsAddModalOpen(true)}
        title="Schedule New Task"
      >
        <Plus size={28} />
      </button>

      {/* Modals */}
      <AddTodoModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onAddTodo={handleAddTodo}
      />

      <UpcomingModal
        isOpen={isUpcomingModalOpen}
        onClose={() => setIsUpcomingModalOpen(false)}
        todos={todos}
        onDeleteTodo={handleDeleteTodo}
      />
    </div>
  );
}

export default App;
