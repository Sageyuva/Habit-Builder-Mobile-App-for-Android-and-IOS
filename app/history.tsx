import React, { useMemo } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useApp } from '@/contexts/AppContext';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { Colors } from '@/constants/theme';
import { format, parseISO, isToday, isYesterday, isThisWeek, isThisMonth } from 'date-fns';
import { SystemCard } from '@/components/ui/SystemCard';
import { SystemText } from '@/components/ui/SystemText';
import { TouchableOpacity } from 'react-native';

export default function HistoryScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const colorScheme = useColorScheme();
  const { questHistory, fineHistory, loading } = useApp();
  const colors = Colors[colorScheme ?? 'dark'];

  // Combine and sort all history by date (newest first)
  const allHistory = useMemo(() => {
    const combined = [
      ...questHistory.map((h) => ({
        ...h,
        type: 'quest' as const,
        date: parseISO(h.completedAt),
      })),
      ...fineHistory.map((f) => ({
        ...f,
        type: 'fine' as const,
        date: parseISO(f.missedAt),
      })),
    ].sort((a, b) => b.date.getTime() - a.date.getTime());

    // Group by date
    const grouped: { [key: string]: typeof combined } = {};
    combined.forEach((item) => {
      const dateKey = format(item.date, 'yyyy-MM-dd');
      if (!grouped[dateKey]) {
        grouped[dateKey] = [];
      }
      grouped[dateKey].push(item);
    });

    return grouped;
  }, [questHistory, fineHistory]);

  const formatDateHeader = (dateStr: string) => {
    const date = parseISO(dateStr);
    if (isToday(date)) return 'Today';
    if (isYesterday(date)) return 'Yesterday';
    if (isThisWeek(date)) return format(date, 'EEEE'); // Day name
    if (isThisMonth(date)) return format(date, 'MMM dd');
    return format(date, 'MMM dd, yyyy');
  };

  const getTotalXpForDate = (items: typeof allHistory[string]) => {
    return items
      .filter((item) => item.type === 'quest')
      .reduce((sum, item) => sum + (item.xpEarned || 0), 0);
  };

  const getTotalFinesForDate = (items: typeof allHistory[string]) => {
    return items
      .filter((item) => item.type === 'fine')
      .reduce((sum, item) => sum + (item.fineAmount || 0), 0);
  };

  if (loading) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.tint} />
        <SystemText variant="caption" style={{ marginTop: 16 }}>
          Loading History...
        </SystemText>
      </View>
    );
  }

  const sortedDates = Object.keys(allHistory).sort(
    (a, b) => new Date(b).getTime() - new Date(a).getTime()
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + 16 }]}>
        <TouchableOpacity
          onPress={() => router.back()}
          style={styles.backButton}
        >
          <SystemText variant="body" color="secondary">BACK</SystemText>
        </TouchableOpacity>
        <SystemText variant="heading" color="primary">
          COMPLETE HISTORY
        </SystemText>
        <View style={{ width: 60 }} />
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: insets.bottom + 20 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {sortedDates.length === 0 ? (
          <Animated.View entering={FadeInDown.duration(400)}>
            <SystemCard>
              <View style={styles.emptyState}>
                <SystemText variant="body" color="secondary" style={{ textAlign: 'center' }}>
                  No history available yet.{'\n'}
                  Complete quests to see your history here.
                </SystemText>
              </View>
            </SystemCard>
          </Animated.View>
        ) : (
          sortedDates.map((dateKey, dateIndex) => {
            const items = allHistory[dateKey];
            const totalXp = getTotalXpForDate(items);
            const totalFines = getTotalFinesForDate(items);
            const netXp = totalXp - totalFines;

            return (
              <Animated.View
                key={dateKey}
                entering={FadeInDown.duration(400).delay(dateIndex * 50)}
              >
                <SystemCard variant="highlight" style={{ marginBottom: 16 }}>
                  {/* Date Header */}
                  <View style={styles.dateHeader}>
                    <View>
                      <SystemText variant="heading" color="primary" style={{ fontSize: 18 }}>
                        {formatDateHeader(dateKey)}
                      </SystemText>
                      <SystemText variant="caption" color="secondary" style={{ marginTop: 4 }}>
                        {format(parseISO(dateKey), 'MMMM dd, yyyy')}
                      </SystemText>
                    </View>
                    <View style={styles.dateStats}>
                      {totalXp > 0 && (
                        <View style={[styles.statBadge, { backgroundColor: colors.xp + '25' }]}>
                          <SystemText variant="caption" color="xp" style={{ fontWeight: '700' }}>
                            +{totalXp} XP
                          </SystemText>
                        </View>
                      )}
                      {totalFines > 0 && (
                        <View style={[styles.statBadge, { backgroundColor: '#FF444425' }]}>
                          <SystemText variant="caption" style={{ color: '#FF4444', fontWeight: '700' }}>
                            -{totalFines} XP
                          </SystemText>
                        </View>
                      )}
                      {netXp !== 0 && (
                        <View
                          style={[
                            styles.statBadge,
                            {
                              backgroundColor:
                                netXp > 0 ? colors.tint + '25' : '#FF444425',
                            },
                          ]}
                        >
                          <SystemText
                            variant="caption"
                            style={{
                              color: netXp > 0 ? colors.tint : '#FF4444',
                              fontWeight: '700',
                            }}
                          >
                            Net: {netXp > 0 ? '+' : ''}{netXp} XP
                          </SystemText>
                        </View>
                      )}
                    </View>
                  </View>

                  {/* History Items */}
                  <View style={styles.historyList}>
                    {items.map((item, itemIndex) => (
                      <View
                        key={item.id}
                        style={[
                          styles.historyItem,
                          {
                            borderBottomColor:
                              item.type === 'quest'
                                ? colors.tint + '20'
                                : '#FF444420',
                            borderBottomWidth: itemIndex < items.length - 1 ? 1 : 0,
                          },
                        ]}
                      >
                        <View style={styles.historyItemContent}>
                          <View style={styles.historyItemLeft}>
                            <View
                              style={[
                                styles.historyIcon,
                                {
                                  backgroundColor:
                                    item.type === 'quest'
                                      ? colors.tint + '20'
                                      : '#FF444420',
                                },
                              ]}
                            >
                              <SystemText
                                variant="body"
                                style={{
                                  color: item.type === 'quest' ? colors.tint : '#FF4444',
                                  fontSize: 18,
                                }}
                              >
                                {item.type === 'quest' ? '✓' : '⚠'}
                              </SystemText>
                            </View>
                            <View style={styles.historyItemText}>
                              <SystemText
                                variant="body"
                                style={{
                                  color:
                                    item.type === 'quest' ? colors.text : '#FF4444',
                                }}
                              >
                                {item.taskName}
                              </SystemText>
                              <SystemText variant="caption" color="secondary" style={{ marginTop: 2 }}>
                                {format(item.date, 'HH:mm')}
                                {item.type === 'fine' && item.dueTime
                                  ? ` • Due: ${format(parseISO(item.dueTime), 'HH:mm')}`
                                  : ''}
                              </SystemText>
                            </View>
                          </View>
                          <View
                            style={[
                              styles.xpBadgeHistory,
                              {
                                backgroundColor:
                                  item.type === 'quest'
                                    ? colors.xp + '25'
                                    : '#FF444425',
                              },
                            ]}
                          >
                            <SystemText
                              variant="caption"
                              style={{
                                color: item.type === 'quest' ? colors.xp : '#FF4444',
                                fontWeight: '700',
                              }}
                            >
                              {item.type === 'quest'
                                ? `+${item.xpEarned} XP`
                                : `-${item.fineAmount} XP`}
                            </SystemText>
                          </View>
                        </View>
                      </View>
                    ))}
                  </View>
                </SystemCard>
              </Animated.View>
            );
          })
        )}
      </ScrollView>
    </View>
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
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#1A1A1A',
  },
  backButton: {
    padding: 8,
    minWidth: 60,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  emptyState: {
    paddingVertical: 40,
    alignItems: 'center',
  },
  dateHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  dateStats: {
    flexDirection: 'row',
    gap: 6,
    flexWrap: 'wrap',
    alignItems: 'flex-start',
    justifyContent: 'flex-end',
  },
  statBadge: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  historyList: {
    gap: 0,
  },
  historyItem: {
    paddingVertical: 14,
  },
  historyItemContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  historyItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: 12,
  },
  historyIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  historyItemText: {
    flex: 1,
  },
  xpBadgeHistory: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    minWidth: 70,
    alignItems: 'center',
  },
});

