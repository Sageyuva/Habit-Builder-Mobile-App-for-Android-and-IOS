import React, { useMemo } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Dimensions,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { FadeInDown, FadeIn } from 'react-native-reanimated';
import { useApp } from '@/contexts/AppContext';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { Colors } from '@/constants/theme';
import { getXpProgress } from '@/utils/storage';
import { format } from 'date-fns';
import { Task } from '@/types';
import { SystemCard } from '@/components/ui/SystemCard';
import { SystemProgressBar } from '@/components/ui/SystemProgressBar';
import { SystemText } from '@/components/ui/SystemText';
import * as Haptics from 'expo-haptics';

const { width } = Dimensions.get('window');

export default function HomeScreen() {
  const colorScheme = useColorScheme();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { tasks, user, loading, completeTask, deleteTask } = useApp();
  const colors = Colors[colorScheme ?? 'dark'];

  const progress = useMemo(() => getXpProgress(user.totalXp), [user.totalXp]);

  const todayTasks = useMemo(() => {
    const today = new Date();
    const todayDateStr = today.toISOString().split('T')[0];
    const todayDayOfWeek = today.getDay(); // 0 = Sunday, 1 = Monday, etc.

    return tasks.filter((task) => {
      if (task.completed) return false;

      // Handle recurring tasks
      if (task.recurrence) {
        if (task.recurrence.type === 'daily') {
          return true; // Daily tasks show every day
        }
        if (task.recurrence.type === 'weekly') {
          // Check if today's day of week is in the selected days
          return task.recurrence.daysOfWeek?.includes(todayDayOfWeek) || false;
        }
        // If type is 'none', fall through to date check
      }

      // Handle specific date tasks
      if (task.scheduledDate) {
        return task.scheduledDate.split('T')[0] === todayDateStr;
      }

      // One-time tasks with no scheduled date appear in today
      return true;
    });
  }, [tasks]);

  const completedToday = useMemo(() => {
    const today = new Date().toISOString().split('T')[0];
    return tasks.filter(
      (task) => task.completed && task.completedAt?.split('T')[0] === today
    ).length;
  }, [tasks]);

  const handleCompleteTask = (taskId: string) => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    } catch (e) {
      // Haptics not available
    }
    completeTask(taskId);
  };

  const handleDeleteTask = (taskId: string) => {
    try {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    } catch (e) {
      // Haptics not available
    }
    deleteTask(taskId);
  };

  const handleEditTask = (task: Task) => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch (e) {
      // Haptics not available
    }
    router.push({
      pathname: '/task',
      params: { taskId: task.id },
    });
  };

  if (loading) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.tint} />
        <SystemText variant="caption" style={{ marginTop: 16 }}>
          Loading System...
        </SystemText>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingTop: insets.top + 16, paddingBottom: insets.bottom + 100 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Level & XP Display - Solo Leveling System Style */}
        <Animated.View entering={FadeInDown.duration(600).delay(100)}>
          <SystemCard variant="highlight">
            <View style={styles.levelHeader}>
              <View style={styles.levelInfo}>
                <SystemText variant="title" color="primary">
                  LEVEL {user.level}
                </SystemText>
                <SystemText variant="caption" style={{ marginTop: 4 }}>
                  {user.totalXp.toLocaleString()} Total Experience Points
                </SystemText>
              </View>
              <View style={[styles.xpBadge, { backgroundColor: colors.xp }]}>
                <SystemText variant="system" style={{ color: '#000', fontSize: 18 }}>
                  +{user.xp}
                </SystemText>
                <SystemText variant="caption" style={{ color: '#000', fontSize: 10 }}>
                  TODAY
                </SystemText>
              </View>
            </View>

            <View style={styles.progressSection}>
              <SystemProgressBar
                progress={progress.percentage}
                current={progress.current}
                total={progress.needed}
                label={`Progress to Level ${user.level + 1}`}
                color={colors.xp}
              />
            </View>
          </SystemCard>
        </Animated.View>

        {/* Daily Statistics */}
        <Animated.View entering={FadeInDown.duration(600).delay(200)}>
          <SystemCard>
            <View style={styles.statsGrid}>
              <View style={styles.statBox}>
                <SystemText variant="title" color="primary" style={{ fontSize: 36 }}>
                  {completedToday}
                </SystemText>
                <SystemText variant="caption" style={{ marginTop: 4 }}>
                  Tasks Completed
                </SystemText>
              </View>
              <View style={[styles.statDivider, { backgroundColor: colors.tint + '30' }]} />
              <View style={styles.statBox}>
                <SystemText variant="title" color="xp" style={{ fontSize: 36 }}>
                  {user.xp}
                </SystemText>
                <SystemText variant="caption" style={{ marginTop: 4 }}>
                  XP Earned Today
                </SystemText>
              </View>
            </View>
          </SystemCard>
        </Animated.View>

        {/* Task List Section */}
        <Animated.View entering={FadeInDown.duration(600).delay(300)}>
          <View style={styles.tasksHeader}>
            <SystemText variant="heading" color="primary">
              ACTIVE QUESTS
            </SystemText>
            <View style={[styles.taskCountBadge, { backgroundColor: colors.tint + '20' }]}>
              <SystemText variant="system" color="primary" style={{ fontSize: 12 }}>
                {todayTasks.length}
              </SystemText>
            </View>
          </View>

          {todayTasks.length === 0 ? (
            <SystemCard variant="subtle">
              <View style={styles.emptyState}>
                <SystemText variant="body" color="secondary" style={{ textAlign: 'center' }}>
                  No active quests available.{'\n'}
                  Create a new quest to begin your journey.
                </SystemText>
              </View>
            </SystemCard>
          ) : (
            todayTasks.map((task, index) => (
              <Animated.View
                key={task.id}
                entering={FadeInDown.duration(400).delay(400 + index * 100)}
              >
                <TaskCard
                  task={task}
                  colors={colors}
                  onComplete={() => handleCompleteTask(task.id)}
                  onEdit={() => handleEditTask(task)}
                  onDelete={() => handleDeleteTask(task.id)}
                />
              </Animated.View>
            ))
          )}
        </Animated.View>
      </ScrollView>

      {/* Floating Action Button - Solo Leveling Style */}
      <Animated.View
        entering={FadeIn.duration(800).delay(500)}
        style={[
          styles.fabContainer,
          { bottom: insets.bottom + 20 },
        ]}
      >
        <TouchableOpacity
          style={[
            styles.fab,
            {
              backgroundColor: colors.card,
              borderColor: colors.tint,
              shadowColor: colors.tint,
            },
          ]}
          onPress={() => {
            try {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
            } catch (e) {
              // Haptics not available
            }
            router.push('/task');
          }}
          activeOpacity={0.8}
        >
          <SystemText variant="title" color="primary" style={{ fontSize: 32, lineHeight: 32 }}>
            +
          </SystemText>
        </TouchableOpacity>
      </Animated.View>
    </View>
  );
}

interface TaskCardProps {
  task: Task;
  colors: typeof Colors.dark;
  onComplete: () => void;
  onEdit: () => void;
  onDelete: () => void;
}

function TaskCard({ task, colors, onComplete, onEdit, onDelete }: TaskCardProps) {
  const getRecurrenceLabel = () => {
    if (!task.recurrence) return null;
    if (task.recurrence.type === 'daily') return 'DAILY';
    if (task.recurrence.type === 'weekly') {
      const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
      const days = task.recurrence.daysOfWeek
        ?.sort()
        .map((d) => dayNames[d])
        .join(', ') || '';
      return days || 'WEEKLY';
    }
    return null;
  };

  return (
    <SystemCard variant="subtle" style={{ marginBottom: 12 }}>
      <TouchableOpacity
        style={styles.taskContent}
        onPress={onComplete}
        activeOpacity={0.7}
      >
        <View
          style={[
            styles.checkbox,
            {
              borderColor: colors.tint,
              backgroundColor: task.completed ? colors.tint : 'transparent',
            },
          ]}
        >
          {task.completed && (
            <SystemText variant="body" style={{ color: '#000', fontWeight: '900' }}>
              ✓
            </SystemText>
          )}
        </View>
        <View style={styles.taskInfo}>
          <View style={styles.taskHeader}>
            <SystemText variant="body" style={{ flex: 1 }}>
              {task.name}
            </SystemText>
            {getRecurrenceLabel() && (
              <View style={[styles.recurrenceBadge, { backgroundColor: colors.tint + '20' }]}>
                <SystemText variant="caption" color="primary" style={{ fontSize: 10, fontWeight: '700' }}>
                  {getRecurrenceLabel()}
                </SystemText>
              </View>
            )}
          </View>
          <View style={styles.taskMeta}>
            <View style={[styles.xpBadgeSmall, { backgroundColor: colors.xp + '25' }]}>
              <SystemText variant="caption" color="xp" style={{ fontWeight: '700' }}>
                +{task.xp} XP
              </SystemText>
            </View>
            {task.estimatedTime && (
              <SystemText variant="caption" color="secondary">
                ⏱ {task.estimatedTime}m
              </SystemText>
            )}
            {task.dueTime && (
              <SystemText variant="caption" color="primary">
                🕐 {format(new Date(task.dueTime), 'HH:mm')}
              </SystemText>
            )}
          </View>
        </View>
      </TouchableOpacity>
      <View style={[styles.taskActions, { borderTopColor: colors.tint + '20' }]}>
        <TouchableOpacity
          onPress={onEdit}
          style={styles.actionButton}
          activeOpacity={0.6}
        >
          <SystemText variant="system" color="primary" style={{ fontSize: 12 }}>
            EDIT
          </SystemText>
        </TouchableOpacity>
        <View style={[styles.actionDivider, { backgroundColor: colors.tint + '20' }]} />
        <TouchableOpacity
          onPress={onDelete}
          style={styles.actionButton}
          activeOpacity={0.6}
        >
          <SystemText variant="system" style={{ fontSize: 12, color: '#FF4444' }}>
            DELETE
          </SystemText>
        </TouchableOpacity>
      </View>
    </SystemCard>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
  },
  levelHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 20,
  },
  levelInfo: {
    flex: 1,
  },
  xpBadge: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 70,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  progressSection: {
    marginTop: 8,
  },
  statsGrid: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statBox: {
    flex: 1,
    alignItems: 'center',
  },
  statDivider: {
    width: 1,
    height: 60,
    marginHorizontal: 20,
  },
  tasksHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
    marginTop: 8,
  },
  taskCountBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  emptyState: {
    paddingVertical: 32,
  },
  taskContent: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  checkbox: {
    width: 32,
    height: 32,
    borderRadius: 8,
    borderWidth: 2,
    marginRight: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  taskInfo: {
    flex: 1,
  },
  taskHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
    gap: 8,
  },
  recurrenceBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  taskMeta: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'center',
    flexWrap: 'wrap',
    marginTop: 4,
  },
  xpBadgeSmall: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
  },
  taskActions: {
    flexDirection: 'row',
    borderTopWidth: 1,
    marginTop: 16,
    paddingTop: 12,
  },
  actionButton: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
  },
  actionDivider: {
    width: 1,
  },
  fabContainer: {
    position: 'absolute',
    right: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fab: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2.5,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.5,
    shadowRadius: 16,
    elevation: 12,
  },
});
