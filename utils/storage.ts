import AsyncStorage from '@react-native-async-storage/async-storage';
import { AppData, Task, User, DailyGoals, QuestHistory, FineRecord } from '@/types';

const STORAGE_KEYS = {
  APP_DATA: '@levelup_app_data',
  TASKS: '@levelup_tasks',
  USER: '@levelup_user',
  GOALS: '@levelup_goals',
  LAST_RESET: '@levelup_last_reset',
};

// XP calculation: Every 100 XP = 1 Level (linear progression, no limit)
// Level = floor(totalXP / 100)
export const calculateLevel = (totalXp: number): number => {
  return Math.floor(totalXp / 100);
};

export const getXpForNextLevel = (totalXp: number): number => {
  const currentLevel = calculateLevel(totalXp);
  const nextLevelXp = (currentLevel + 1) * 100;
  return nextLevelXp - totalXp;
};

export const getXpProgress = (totalXp: number): { current: number; needed: number; percentage: number } => {
  const currentLevel = calculateLevel(totalXp);
  const currentLevelXp = currentLevel * 100;
  const nextLevelXp = (currentLevel + 1) * 100;
  const current = totalXp - currentLevelXp;
  const needed = nextLevelXp - currentLevelXp; // Always 100 XP needed
  const percentage = (current / needed) * 100;
  
  return { current, needed, percentage };
};

// Storage functions
export const getStoredData = async (): Promise<AppData | null> => {
  try {
    const data = await AsyncStorage.getItem(STORAGE_KEYS.APP_DATA);
    if (data) {
      return JSON.parse(data);
    }
    return null;
  } catch (error) {
    console.error('Error getting stored data:', error);
    return null;
  }
};

export const saveStoredData = async (data: AppData): Promise<void> => {
  try {
    await AsyncStorage.setItem(STORAGE_KEYS.APP_DATA, JSON.stringify(data));
  } catch (error) {
    console.error('Error saving data:', error);
  }
};

export const getTasks = async (): Promise<Task[]> => {
  try {
    const data = await getStoredData();
    return data?.tasks || [];
  } catch (error) {
    console.error('Error getting tasks:', error);
    return [];
  }
};

export const saveTasks = async (tasks: Task[]): Promise<void> => {
  try {
    const data = await getStoredData();
    const updatedData: AppData = {
      ...(data || getDefaultAppData()),
      tasks,
    };
    await saveStoredData(updatedData);
  } catch (error) {
    console.error('Error saving tasks:', error);
  }
};

export const getUser = async (): Promise<User> => {
  try {
    const data = await getStoredData();
    return data?.user || getDefaultUser();
  } catch (error) {
    console.error('Error getting user:', error);
    return getDefaultUser();
  }
};

export const saveUser = async (user: User): Promise<void> => {
  try {
    const data = await getStoredData();
    const updatedData: AppData = {
      ...(data || getDefaultAppData()),
      user,
    };
    await saveStoredData(updatedData);
  } catch (error) {
    console.error('Error saving user:', error);
  }
};

export const getGoals = async (): Promise<DailyGoals> => {
  try {
    const data = await getStoredData();
    return data?.goals || getDefaultGoals();
  } catch (error) {
    console.error('Error getting goals:', error);
    return getDefaultGoals();
  }
};

export const saveGoals = async (goals: DailyGoals): Promise<void> => {
  try {
    const data = await getStoredData();
    const updatedData: AppData = {
      ...(data || getDefaultAppData()),
      goals,
    };
    await saveStoredData(updatedData);
  } catch (error) {
    console.error('Error saving goals:', error);
  }
};

export const getDefaultUser = (): User => ({
  xp: 0,
  level: 0,
  totalXp: 0,
  totalFines: 0,
});

export const getDefaultGoals = (): DailyGoals => ({
  xpTarget: 100,
  taskTarget: 5,
});

export const getDefaultAppData = (): AppData => ({
  user: getDefaultUser(),
  tasks: [],
  goals: getDefaultGoals(),
  lastResetDate: new Date().toISOString(),
  questHistory: [],
  fineHistory: [],
});

export const initializeAppData = async (): Promise<AppData> => {
  try {
    const existing = await getStoredData();
    if (existing) {
      return existing;
    }
    const defaultData = getDefaultAppData();
    await saveStoredData(defaultData);
    return defaultData;
  } catch (error) {
    console.error('Error initializing app data:', error);
    return getDefaultAppData();
  }
};

// History functions
export const addQuestHistory = async (history: QuestHistory): Promise<void> => {
  try {
    const data = await getStoredData();
    const updatedData: AppData = {
      ...(data || getDefaultAppData()),
      questHistory: [...(data?.questHistory || []), history],
    };
    await saveStoredData(updatedData);
  } catch (error) {
    console.error('Error adding quest history:', error);
  }
};

export const addFineRecord = async (fine: FineRecord): Promise<void> => {
  try {
    const data = await getStoredData();
    const updatedData: AppData = {
      ...(data || getDefaultAppData()),
      fineHistory: [...(data?.fineHistory || []), fine],
    };
    await saveStoredData(updatedData);
  } catch (error) {
    console.error('Error adding fine record:', error);
  }
};

export const getQuestHistory = async (): Promise<QuestHistory[]> => {
  try {
    const data = await getStoredData();
    return data?.questHistory || [];
  } catch (error) {
    console.error('Error getting quest history:', error);
    return [];
  }
};

export const getFineHistory = async (): Promise<FineRecord[]> => {
  try {
    const data = await getStoredData();
    return data?.fineHistory || [];
  } catch (error) {
    console.error('Error getting fine history:', error);
    return [];
  }
};

// Check if we need to reset daily goals and check for missed tasks
export const checkDailyReset = async (): Promise<boolean> => {
  try {
    const data = await getStoredData();
    if (!data) return false;
    
    const lastReset = new Date(data.lastResetDate);
    const today = new Date();
    const isNewDay = 
      today.getDate() !== lastReset.getDate() ||
      today.getMonth() !== lastReset.getMonth() ||
      today.getFullYear() !== lastReset.getFullYear();
    
    if (isNewDay) {
      // Check for missed tasks with due times from yesterday
      const yesterday = new Date(today);
      yesterday.setDate(yesterday.getDate() - 1);
      const yesterdayStr = yesterday.toISOString().split('T')[0];
      
      const missedTasks = data.tasks.filter((task) => {
        if (task.completed) return false;
        if (!task.dueTime) return false;
        const dueDate = new Date(task.dueTime);
        const dueDateStr = dueDate.toISOString().split('T')[0];
        return dueDateStr === yesterdayStr;
      });

      // Apply fines for missed tasks
      let totalFineAmount = 0;
      const fineRecords: FineRecord[] = [];
      
      for (const task of missedTasks) {
        // Fine is 50% of the XP value (minimum 5 XP)
        const fineAmount = Math.max(5, Math.floor(task.xp * 0.5));
        totalFineAmount += fineAmount;
        
        const fineRecord: FineRecord = {
          id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
          taskId: task.id,
          taskName: task.name,
          fineAmount,
          dueTime: task.dueTime,
          missedAt: new Date().toISOString(),
          date: yesterdayStr,
        };
        fineRecords.push(fineRecord);
      }

      // Update user with fines
      const updatedUser: User = {
        ...data.user,
        xp: 0, // Reset daily XP
        totalFines: data.user.totalFines + totalFineAmount,
        totalXp: Math.max(0, data.user.totalXp - totalFineAmount), // Deduct fines from total XP
      };
      
      // Recalculate level after fine deduction
      updatedUser.level = calculateLevel(updatedUser.totalXp);

      // Reset daily XP (but keep total XP, level, and tasks)
      const updatedData: AppData = {
        ...data,
        user: updatedUser,
        lastResetDate: today.toISOString(),
        fineHistory: [...(data.fineHistory || []), ...fineRecords],
      };
      await saveStoredData(updatedData);
      return true;
    }
    return false;
  } catch (error) {
    console.error('Error checking daily reset:', error);
    return false;
  }
};

