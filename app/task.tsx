import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Platform,
  KeyboardAvoidingView,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import DateTimePicker from '@react-native-community/datetimepicker';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useApp } from '@/contexts/AppContext';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { Colors } from '@/constants/theme';
import { Task } from '@/types';
import { SystemCard } from '@/components/ui/SystemCard';
import { SystemText } from '@/components/ui/SystemText';
import { SystemButton } from '@/components/ui/SystemButton';
import * as Haptics from 'expo-haptics';

export default function TaskScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { taskId } = useLocalSearchParams<{ taskId?: string }>();
  const colorScheme = useColorScheme();
  const { tasks, addTask, updateTask } = useApp();
  const colors = Colors[colorScheme ?? 'dark'];

  const existingTask = taskId ? tasks.find((t) => t.id === taskId) : null;

  const [name, setName] = useState('');
  const [xp, setXp] = useState('10');
  const [estimatedTime, setEstimatedTime] = useState('');
  const [dueTime, setDueTime] = useState<Date | null>(null);
  const [scheduledDate, setScheduledDate] = useState<Date | null>(null);
  const [showDueTimePicker, setShowDueTimePicker] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [priority, setPriority] = useState<'low' | 'medium' | 'high'>('medium');
  const [recurrenceType, setRecurrenceType] = useState<'none' | 'daily' | 'weekly' | 'date'>('none');
  const [selectedDays, setSelectedDays] = useState<number[]>([]);

  useEffect(() => {
    if (existingTask) {
      setName(existingTask.name);
      setXp(existingTask.xp.toString());
      setEstimatedTime(existingTask.estimatedTime?.toString() || '');
      setDueTime(existingTask.dueTime ? new Date(existingTask.dueTime) : null);
      setScheduledDate(existingTask.scheduledDate ? new Date(existingTask.scheduledDate) : null);
      setPriority(existingTask.priority || 'medium');
      if (existingTask.recurrence) {
        setRecurrenceType(existingTask.recurrence.type === 'none' ? 'none' : existingTask.recurrence.type);
        setSelectedDays(existingTask.recurrence.daysOfWeek || []);
      } else {
        setRecurrenceType(existingTask.scheduledDate ? 'date' : 'none');
        setSelectedDays([]);
      }
    } else {
      setName('');
      setXp('10');
      setEstimatedTime('');
      setDueTime(null);
      setScheduledDate(null);
      setPriority('medium');
      setRecurrenceType('none');
      setSelectedDays([]);
    }
  }, [existingTask, taskId]);

  const handleSave = async () => {
    if (!name.trim()) {
      try {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      } catch (e) {}
      return;
    }

    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    } catch (e) {}

    const recurrence = 
      recurrenceType === 'none' 
        ? undefined 
        : recurrenceType === 'date'
        ? { type: 'none' as const, daysOfWeek: undefined }
        : recurrenceType === 'daily'
        ? { type: 'daily' as const, daysOfWeek: undefined }
        : { type: 'weekly' as const, daysOfWeek: selectedDays };

    const task: Task = {
      id: existingTask?.id || Date.now().toString(),
      name: name.trim(),
      xp: parseInt(xp) || 10,
      estimatedTime: estimatedTime ? parseInt(estimatedTime) : undefined,
      dueTime: dueTime?.toISOString(),
      scheduledDate: recurrenceType === 'date' ? scheduledDate?.toISOString() : undefined,
      completed: existingTask?.completed || false,
      createdAt: existingTask?.createdAt || new Date().toISOString(),
      priority,
      recurrence,
    };

    if (existingTask) {
      await updateTask(task);
    } else {
      await addTask(task);
    }

    router.back();
  };

  return (
    <KeyboardAvoidingView
      style={[styles.container, { backgroundColor: colors.background }]}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingTop: insets.top + 16, paddingBottom: insets.bottom + 20 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <Animated.View entering={FadeInDown.duration(400)} style={styles.header}>
          <TouchableOpacity
          onPress={() => {
            try {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            } catch (e) {}
            router.back();
          }}
            style={styles.cancelButton}
          >
            <SystemText variant="body" color="secondary">CANCEL</SystemText>
          </TouchableOpacity>
          <SystemText variant="heading" color="primary">
            {existingTask ? 'EDIT QUEST' : 'NEW QUEST'}
          </SystemText>
          <View style={{ width: 70 }} />
        </Animated.View>

        <Animated.View entering={FadeInDown.duration(400).delay(100)}>
          <SystemCard>
            {/* Task Name */}
            <View style={styles.inputGroup}>
              <SystemText variant="body" style={{ marginBottom: 12 }}>
                Quest Name *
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
                value={name}
                onChangeText={setName}
                placeholder="Enter quest name"
                placeholderTextColor={colors.icon}
                autoFocus
              />
            </View>

            {/* XP Value */}
            <View style={styles.inputGroup}>
              <SystemText variant="body" style={{ marginBottom: 12 }}>
                Experience Points Reward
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
                value={xp}
                onChangeText={setXp}
                keyboardType="numeric"
                placeholder="10"
                placeholderTextColor={colors.icon}
              />
            </View>

            {/* Estimated Time */}
            <View style={styles.inputGroup}>
              <SystemText variant="body" style={{ marginBottom: 12 }}>
                Estimated Duration (minutes)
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
                value={estimatedTime}
                onChangeText={setEstimatedTime}
                keyboardType="numeric"
                placeholder="Optional"
                placeholderTextColor={colors.icon}
              />
            </View>

            {/* Priority */}
            <View style={styles.inputGroup}>
              <SystemText variant="body" style={{ marginBottom: 12 }}>
                Priority Level
              </SystemText>
              <View style={styles.priorityContainer}>
                {(['low', 'medium', 'high'] as const).map((p) => (
                  <TouchableOpacity
                    key={p}
                    style={[
                      styles.priorityButton,
                      {
                        backgroundColor:
                          priority === p ? colors.tint : colors.background,
                        borderColor: colors.tint + (priority === p ? '' : '40'),
                      },
                    ]}
                    onPress={() => {
                      try {
                        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                      } catch (e) {}
                      setPriority(p);
                    }}
                  >
                    <SystemText
                      variant="system"
                      style={{
                        color: priority === p ? '#000' : colors.text,
                        fontSize: 12,
                      }}
                    >
                      {p.toUpperCase()}
                    </SystemText>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* Recurrence Type */}
            <View style={styles.inputGroup}>
              <SystemText variant="body" style={{ marginBottom: 12 }}>
                Recurrence
              </SystemText>
              <View style={styles.recurrenceContainer}>
                {(['none', 'daily', 'weekly', 'date'] as const).map((type) => (
                  <TouchableOpacity
                    key={type}
                    style={[
                      styles.recurrenceButton,
                      {
                        backgroundColor:
                          recurrenceType === type ? colors.tint : colors.background,
                        borderColor: colors.tint + (recurrenceType === type ? '' : '40'),
                      },
                    ]}
                    onPress={() => {
                      try {
                        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                      } catch (e) {}
                      setRecurrenceType(type);
                      if (type !== 'date') {
                        setScheduledDate(null);
                      }
                      if (type !== 'weekly') {
                        setSelectedDays([]);
                      }
                    }}
                  >
                    <SystemText
                      variant="system"
                      style={{
                        color: recurrenceType === type ? '#000' : colors.text,
                        fontSize: 12,
                      }}
                    >
                      {type === 'none' ? 'ONE TIME' : type === 'date' ? 'SPECIFIC DATE' : type.toUpperCase()}
                    </SystemText>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* Days of Week Selection (for weekly) */}
            {recurrenceType === 'weekly' && (
              <View style={styles.inputGroup}>
                <SystemText variant="body" style={{ marginBottom: 12 }}>
                  Select Days of Week
                </SystemText>
                <View style={styles.daysContainer}>
                  {[
                    { short: 'SUN', full: 'Sunday', value: 0 },
                    { short: 'MON', full: 'Monday', value: 1 },
                    { short: 'TUE', full: 'Tuesday', value: 2 },
                    { short: 'WED', full: 'Wednesday', value: 3 },
                    { short: 'THU', full: 'Thursday', value: 4 },
                    { short: 'FRI', full: 'Friday', value: 5 },
                    { short: 'SAT', full: 'Saturday', value: 6 },
                  ].map((day) => {
                    const isSelected = selectedDays.includes(day.value);
                    return (
                      <TouchableOpacity
                        key={day.value}
                        style={[
                          styles.dayButton,
                          {
                            backgroundColor: isSelected ? colors.tint : colors.background,
                            borderColor: colors.tint + (isSelected ? '' : '40'),
                            borderWidth: isSelected ? 2 : 1.5,
                          },
                        ]}
                        onPress={() => {
                          try {
                            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                          } catch (e) {}
                          if (isSelected) {
                            setSelectedDays(selectedDays.filter((d) => d !== day.value));
                          } else {
                            setSelectedDays([...selectedDays, day.value].sort());
                          }
                        }}
                        activeOpacity={0.7}
                      >
                        <SystemText
                          variant="system"
                          style={{
                            color: isSelected ? '#000' : colors.text,
                            fontSize: 11,
                            fontWeight: '800',
                            letterSpacing: 0.5,
                          }}
                        >
                          {day.short}
                        </SystemText>
                      </TouchableOpacity>
                    );
                  })}
                </View>
                {selectedDays.length > 0 && (
                  <View style={styles.selectedDaysInfo}>
                    <SystemText variant="caption" color="secondary" style={{ marginTop: 12 }}>
                      Selected: {selectedDays
                        .map((d) => {
                          const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
                          return dayNames[d];
                        })
                        .join(', ')}
                    </SystemText>
                  </View>
                )}
              </View>
            )}

            {/* Scheduled Date (for specific date) */}
            {recurrenceType === 'date' && (
              <View style={styles.inputGroup}>
                <SystemText variant="body" style={{ marginBottom: 12 }}>
                  Select Date
                </SystemText>
                <TouchableOpacity
                  style={[
                    styles.dateButton,
                    {
                      backgroundColor: colors.background,
                      borderColor: colors.tint + '40',
                    },
                  ]}
                  onPress={() => {
                    try {
                      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    } catch (e) {}
                    setShowDatePicker(true);
                  }}
                >
                  <SystemText variant="body">
                    {scheduledDate
                      ? scheduledDate.toLocaleDateString()
                      : 'Select a date'}
                  </SystemText>
                </TouchableOpacity>
                {scheduledDate && (
                  <TouchableOpacity
                    onPress={() => setScheduledDate(null)}
                    style={styles.clearButton}
                  >
                    <SystemText variant="caption" color="secondary">Clear</SystemText>
                  </TouchableOpacity>
                )}
              </View>
            )}

            {/* Due Time */}
            <View style={styles.inputGroup}>
              <SystemText variant="body" style={{ marginBottom: 12 }}>
                Due Time
              </SystemText>
              <TouchableOpacity
                style={[
                  styles.dateButton,
                  {
                    backgroundColor: colors.background,
                    borderColor: colors.tint + '40',
                  },
                ]}
                onPress={() => {
                  try {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  } catch (e) {}
                  setShowDueTimePicker(true);
                }}
              >
                <SystemText variant="body">
                  {dueTime
                    ? dueTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                    : 'No time set'}
                </SystemText>
              </TouchableOpacity>
              {dueTime && (
                <TouchableOpacity
                  onPress={() => setDueTime(null)}
                  style={styles.clearButton}
                >
                  <SystemText variant="caption" color="secondary">Clear</SystemText>
                </TouchableOpacity>
              )}
            </View>

            <SystemButton
              title="Save Quest"
              onPress={handleSave}
              disabled={!name.trim()}
              style={{ marginTop: 8 }}
            />
          </SystemCard>
        </Animated.View>
      </ScrollView>

      {showDatePicker && (
        <DateTimePicker
          value={scheduledDate || new Date()}
          mode="date"
          display={Platform.OS === 'ios' ? 'spinner' : 'default'}
          onChange={(event, selectedDate) => {
            if (Platform.OS === 'android') {
              setShowDatePicker(false);
            }
            if (event.type !== 'dismissed' && selectedDate) {
              setScheduledDate(selectedDate);
              if (Platform.OS === 'ios') {
                setShowDatePicker(false);
              }
            }
          }}
        />
      )}

      {showDueTimePicker && (
        <DateTimePicker
          value={dueTime || new Date()}
          mode="time"
          display={Platform.OS === 'ios' ? 'spinner' : 'default'}
          onChange={(event, selectedTime) => {
            if (Platform.OS === 'android') {
              setShowDueTimePicker(false);
            }
            if (event.type !== 'dismissed' && selectedTime) {
              setDueTime(selectedTime);
              if (Platform.OS === 'ios') {
                setShowDueTimePicker(false);
              }
            }
          }}
        />
      )}
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  cancelButton: {
    padding: 8,
    minWidth: 70,
  },
  inputGroup: {
    marginBottom: 24,
  },
  input: {
    borderWidth: 1.5,
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    fontWeight: '600',
    letterSpacing: 0.3,
  },
  priorityContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  priorityButton: {
    flex: 1,
    padding: 14,
    borderRadius: 12,
    borderWidth: 1.5,
    alignItems: 'center',
  },
  recurrenceContainer: {
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap',
  },
  recurrenceButton: {
    flex: 1,
    minWidth: '45%',
    padding: 14,
    borderRadius: 12,
    borderWidth: 1.5,
    alignItems: 'center',
  },
  daysContainer: {
    flexDirection: 'row',
    gap: 6,
    justifyContent: 'space-between',
    flexWrap: 'wrap',
  },
  dayButton: {
    flex: 1,
    minWidth: 50,
    maxWidth: 60,
    height: 50,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  selectedDaysInfo: {
    marginTop: 8,
  },
  dateButton: {
    borderWidth: 1.5,
    borderRadius: 12,
    padding: 16,
  },
  clearButton: {
    marginTop: 8,
    alignSelf: 'flex-start',
  },
});
