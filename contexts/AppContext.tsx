import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { AppData, Task, User, DailyGoals, QuestHistory, FineRecord } from '@/types';
import {
  initializeAppData,
  getStoredData,
  saveTasks,
  saveUser,
  saveGoals,
  checkDailyReset,
  calculateLevel,
  getXpProgress,
  addQuestHistory,
} from '@/utils/storage';
import Toast from 'react-native-toast-message';

interface AppContextType {
  appData: AppData | null;
  tasks: Task[];
  user: User;
  goals: DailyGoals;
  questHistory: QuestHistory[];
  fineHistory: FineRecord[];
  loading: boolean;
  addTask: (task: Task) => Promise<void>;
  updateTask: (task: Task) => Promise<void>;
  deleteTask: (taskId: string) => Promise<void>;
  completeTask: (taskId: string) => Promise<void>;
  updateGoals: (goals: DailyGoals) => Promise<void>;
  refreshData: () => Promise<void>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider = ({ children }: { children: ReactNode }) => {
  const [appData, setAppData] = useState<AppData | null>(null);
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    try {
      setLoading(true);
      await checkDailyReset();
      const data = await initializeAppData();
      setAppData(data);
    } catch (error) {
      console.error('Error loading app data:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const refreshData = async () => {
    await loadData();
  };

  const addTask = async (task: Task) => {
    try {
      const currentTasks = appData?.tasks || [];
      const updatedTasks = [...currentTasks, task];
      await saveTasks(updatedTasks);
      await refreshData();
    } catch (error) {
      console.error('Error adding task:', error);
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: 'Failed to add task',
      });
    }
  };

  const updateTask = async (task: Task) => {
    try {
      const currentTasks = appData?.tasks || [];
      const updatedTasks = currentTasks.map((t) => (t.id === task.id ? task : t));
      await saveTasks(updatedTasks);
      await refreshData();
    } catch (error) {
      console.error('Error updating task:', error);
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: 'Failed to update task',
      });
    }
  };

  const deleteTask = async (taskId: string) => {
    try {
      const currentTasks = appData?.tasks || [];
      const updatedTasks = currentTasks.filter((t) => t.id !== taskId);
      await saveTasks(updatedTasks);
      await refreshData();
      Toast.show({
        type: 'success',
        text1: 'Task deleted',
      });
    } catch (error) {
      console.error('Error deleting task:', error);
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: 'Failed to delete task',
      });
    }
  };

  const completeTask = async (taskId: string) => {
    try {
      const currentTasks = appData?.tasks || [];
      const task = currentTasks.find((t) => t.id === taskId);
      if (!task || task.completed) return;

      const updatedTask: Task = {
        ...task,
        completed: true,
        completedAt: new Date().toISOString(),
      };

      const updatedTasks = currentTasks.map((t) => (t.id === taskId ? updatedTask : t));
      await saveTasks(updatedTasks);

      // Award XP
      const currentUser = appData?.user || { xp: 0, level: 0, totalXp: 0, totalFines: 0 };
      const newTotalXp = currentUser.totalXp + task.xp;
      const newLevel = calculateLevel(newTotalXp);
      const oldLevel = currentUser.level;

      const updatedUser: User = {
        xp: currentUser.xp + task.xp,
        level: newLevel,
        totalXp: newTotalXp,
        totalFines: currentUser.totalFines || 0,
      };

      // Record quest history
      const now = new Date();
      const historyEntry: QuestHistory = {
        id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
        taskId: task.id,
        taskName: task.name,
        xpEarned: task.xp,
        completedAt: now.toISOString(),
        date: now.toISOString().split('T')[0],
      };
      await addQuestHistory(historyEntry);

      await saveUser(updatedUser);
      await refreshData();

      // Show feedback
      Toast.show({
        type: 'success',
        text1: `+${task.xp} XP!`,
        text2: task.name,
      });

      if (newLevel > oldLevel) {
        setTimeout(() => {
          Toast.show({
            type: 'success',
            text1: 'Level Up!',
            text2: `You reached level ${newLevel}!`,
            visibilityTime: 3000,
          });
        }, 500);
      }
    } catch (error) {
      console.error('Error completing task:', error);
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: 'Failed to complete task',
      });
    }
  };

  const updateGoals = async (newGoals: DailyGoals) => {
    try {
      await saveGoals(newGoals);
      await refreshData();
      Toast.show({
        type: 'success',
        text1: 'Goals updated',
      });
    } catch (error) {
      console.error('Error updating goals:', error);
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: 'Failed to update goals',
      });
    }
  };

  const value: AppContextType = {
    appData,
    tasks: appData?.tasks || [],
    user: appData?.user || { xp: 0, level: 0, totalXp: 0, totalFines: 0 },
    goals: appData?.goals || { xpTarget: 100, taskTarget: 5 },
    questHistory: appData?.questHistory || [],
    fineHistory: appData?.fineHistory || [],
    loading,
    addTask,
    updateTask,
    deleteTask,
    completeTask,
    updateGoals,
    refreshData,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};

