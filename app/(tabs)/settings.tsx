import React, { useState, useMemo } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  TextInput,
  ActivityIndicator,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useRouter } from 'expo-router';
import { useApp } from '@/contexts/AppContext';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { Colors } from '@/constants/theme';
import { APP_NAME, APP_VERSION, APP_DESCRIPTION, APP_THEME } from '@/constants/app';
import { DailyGoals } from '@/types';
import { SystemCard } from '@/components/ui/SystemCard';
import { SystemProgressBar } from '@/components/ui/SystemProgressBar';
import { SystemText } from '@/components/ui/SystemText';
import { SystemButton } from '@/components/ui/SystemButton';

export default function SettingsScreen() {
  const router = useRouter();
  const colorScheme = useColorScheme();
  const insets = useSafeAreaInsets();
  const { user, goals, tasks, loading, updateGoals, questHistory, fineHistory } = useApp();
  const colors = Colors[colorScheme ?? 'dark'];

  const [xpTarget, setXpTarget] = useState(goals.xpTarget.toString());
  const [taskTarget, setTaskTarget] = useState(goals.taskTarget.toString());
  const [saving, setSaving] = useState(false);

  const handleSaveGoals = async () => {
    const newGoals: DailyGoals = {
      xpTarget: parseInt(xpTarget) || 100,
      taskTarget: parseInt(taskTarget) || 5,
    };
    setSaving(true);
    await updateGoals(newGoals);
    setSaving(false);
  };

  const completedTasksToday = useMemo(() => {
    const today = new Date().toISOString().split('T')[0];
    return tasks.filter(
      (task) => task.completed && task.completedAt?.split('T')[0] === today
    ).length;
  }, [tasks]);

  const xpToday = user.xp;
  const xpProgress = (xpToday / goals.xpTarget) * 100;
  const taskProgress = (completedTasksToday / goals.taskTarget) * 100;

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
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={[
        styles.scrollContent,
        { paddingTop: insets.top + 16, paddingBottom: insets.bottom + 20 },
      ]}
      showsVerticalScrollIndicator={false}
    >
      {/* Profile Stats */}
      <Animated.View entering={FadeInDown.duration(600).delay(100)}>
        <SystemCard variant="highlight">
          <SystemText variant="heading" color="primary" style={{ marginBottom: 20 }}>
            PLAYER STATUS
          </SystemText>
          <View style={styles.statsGrid}>
            <View style={styles.statBox}>
              <SystemText variant="title" color="primary" style={{ fontSize: 36 }}>
                LEVEL {user.level}
              </SystemText>
              <SystemText variant="caption" style={{ marginTop: 4 }}>
                Current Level
              </SystemText>
            </View>
            <View style={[styles.statDivider, { backgroundColor: colors.tint + '30' }]} />
            <View style={styles.statBox}>
              <SystemText variant="title" color="xp" style={{ fontSize: 36 }}>
                {user.totalXp.toLocaleString()}
              </SystemText>
              <SystemText variant="caption" style={{ marginTop: 4 }}>
                Total XP
              </SystemText>
            </View>
          </View>
          {user.totalFines > 0 && (
            <View style={[styles.fineWarning, { backgroundColor: '#FF444420', borderColor: '#FF4444' }]}>
              <SystemText variant="body" style={{ color: '#FF4444', fontWeight: '700' }}>
                Total Fines: -{user.totalFines} XP
              </SystemText>
            </View>
          )}
        </SystemCard>
      </Animated.View>

      {/* Daily Goals Progress */}
      <Animated.View entering={FadeInDown.duration(600).delay(200)}>
        <SystemCard>
          <SystemText variant="heading" color="primary" style={{ marginBottom: 20 }}>
            DAILY OBJECTIVES
          </SystemText>

          <View style={styles.goalSection}>
            <SystemProgressBar
              progress={xpProgress}
              current={xpToday}
              total={goals.xpTarget}
              label="XP Target"
              color={colors.xp}
            />
          </View>

          <View style={styles.goalSection}>
            <SystemProgressBar
              progress={taskProgress}
              current={completedTasksToday}
              total={goals.taskTarget}
              label="Task Target"
              color={colors.tint}
            />
          </View>
        </SystemCard>
      </Animated.View>

      {/* Edit Goals */}
      <Animated.View entering={FadeInDown.duration(600).delay(300)}>
        <SystemCard>
          <SystemText variant="heading" color="primary" style={{ marginBottom: 20 }}>
            CONFIGURE OBJECTIVES
          </SystemText>

          <View style={styles.inputGroup}>
            <SystemText variant="body" style={{ marginBottom: 8 }}>
              Daily XP Target
            </SystemText>
            <TextInput
              style={[
                styles.input,
                {
                  backgroundColor: colors.background,
                  color: colors.text,
                  borderColor: colors.tint + '40',
                },
              ]}
              value={xpTarget}
              onChangeText={setXpTarget}
              keyboardType="numeric"
              placeholder="100"
              placeholderTextColor={colors.icon}
            />
          </View>

          <View style={styles.inputGroup}>
            <SystemText variant="body" style={{ marginBottom: 8 }}>
              Daily Task Target
            </SystemText>
            <TextInput
              style={[
                styles.input,
                {
                  backgroundColor: colors.background,
                  color: colors.text,
                  borderColor: colors.tint + '40',
                },
              ]}
              value={taskTarget}
              onChangeText={setTaskTarget}
              keyboardType="numeric"
              placeholder="5"
              placeholderTextColor={colors.icon}
            />
          </View>

          <SystemButton
            title="Save Configuration"
            onPress={handleSaveGoals}
            loading={saving}
            style={{ marginTop: 8 }}
          />
        </SystemCard>
      </Animated.View>

      {/* View Complete History */}
      <Animated.View entering={FadeInDown.duration(600).delay(400)}>
        <SystemCard>
          <SystemText variant="heading" color="primary" style={{ marginBottom: 16 }}>
            HISTORY
          </SystemText>
          <View style={styles.historySummary}>
            <View style={styles.summaryItem}>
              <SystemText variant="title" color="xp" style={{ fontSize: 28 }}>
                {questHistory.length}
              </SystemText>
              <SystemText variant="caption" color="secondary" style={{ marginTop: 4 }}>
                Quests Completed
              </SystemText>
            </View>
            {fineHistory.length > 0 && (
              <View style={styles.summaryItem}>
                <SystemText variant="title" style={{ fontSize: 28, color: '#FF4444' }}>
                  {fineHistory.length}
                </SystemText>
                <SystemText variant="caption" color="secondary" style={{ marginTop: 4 }}>
                  Fines Applied
                </SystemText>
              </View>
            )}
          </View>
          <SystemButton
            title="View Complete History"
            onPress={() => router.push('/history')}
            variant="outline"
            style={{ marginTop: 16 }}
          />
        </SystemCard>
      </Animated.View>

      {/* App Info */}
      <Animated.View entering={FadeInDown.duration(600).delay(600)}>
        <SystemCard variant="subtle">
          <SystemText variant="heading" color="primary" style={{ marginBottom: 12 }}>
            SYSTEM INFO
          </SystemText>
          <SystemText variant="caption" color="secondary">
            {APP_NAME} - {APP_DESCRIPTION}
          </SystemText>
          <SystemText variant="caption" color="secondary" style={{ marginTop: 4 }}>
            Version {APP_VERSION} | {APP_THEME}
          </SystemText>
        </SystemCard>
      </Animated.View>
    </ScrollView>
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
  scrollContent: {
    paddingHorizontal: 20,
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
  goalSection: {
    marginBottom: 24,
  },
  inputGroup: {
    marginBottom: 20,
  },
  input: {
    borderWidth: 1.5,
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    fontWeight: '600',
    letterSpacing: 0.5,
  },
  fineWarning: {
    marginTop: 16,
    padding: 12,
    borderRadius: 8,
    borderWidth: 1.5,
    alignItems: 'center',
  },
  historySummary: {
    flexDirection: 'row',
    gap: 20,
    justifyContent: 'center',
  },
  summaryItem: {
    alignItems: 'center',
    flex: 1,
  },
});
