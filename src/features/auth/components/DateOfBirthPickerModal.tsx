import { Feather } from '@expo/vector-icons';
import { useMemo, useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Colors, Spacing } from '@/constants/theme';

const MONTHS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
] as const;

export interface DateOfBirthPickerModalProps {
  visible: boolean;
  value: Date | null;
  onConfirm: (date: Date) => void;
  onCancel: () => void;
}

export function formatDateOfBirth(date: Date): string {
  const day = String(date.getDate()).padStart(2, '0');
  const month = MONTHS[date.getMonth()];
  const year = date.getFullYear();
  return `${day} ${month} ${year}`;
}

function getDaysInMonth(year: number, monthIndex: number): number {
  return new Date(year, monthIndex + 1, 0).getDate();
}

export function DateOfBirthPickerModal({
  visible,
  value,
  onConfirm,
  onCancel,
}: DateOfBirthPickerModalProps) {
  const today = useMemo(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), now.getDate());
  }, []);

  const currentYear = today.getFullYear();
  const currentMonth = today.getMonth();
  const currentDay = today.getDate();

  const initialDate = value ?? new Date(currentYear - 20, 0, 1);

  const [selectedYear, setSelectedYear] = useState(initialDate.getFullYear());
  const [selectedMonth, setSelectedMonth] = useState(initialDate.getMonth());
  const [selectedDay, setSelectedDay] = useState(initialDate.getDate());
  const [prevVisible, setPrevVisible] = useState(visible);

  if (visible !== prevVisible) {
    setPrevVisible(visible);
    if (visible) {
      const target = value ?? new Date(currentYear - 20, 0, 1);
      setSelectedYear(target.getFullYear());
      setSelectedMonth(target.getMonth());
      setSelectedDay(target.getDate());
    }
  }

  const years = useMemo(() => {
    const list: number[] = [];
    for (let y = currentYear; y >= 1920; y -= 1) {
      list.push(y);
    }
    return list;
  }, [currentYear]);

  const maxMonthIndex = selectedYear === currentYear ? currentMonth : 11;

  const maxDay = useMemo(() => {
    const daysInMonth = getDaysInMonth(selectedYear, selectedMonth);
    if (selectedYear === currentYear && selectedMonth === currentMonth) {
      return Math.min(daysInMonth, currentDay);
    }
    return daysInMonth;
  }, [selectedYear, selectedMonth, currentYear, currentMonth, currentDay]);

  const safeMonth = Math.min(selectedMonth, maxMonthIndex);
  const safeDay = Math.min(selectedDay, maxDay);

  const days = useMemo(() => {
    const list: number[] = [];
    for (let d = 1; d <= maxDay; d += 1) {
      list.push(d);
    }
    return list;
  }, [maxDay]);

  const handleSelectYear = (year: number) => {
    setSelectedYear(year);
    const nextMaxMonth = year === currentYear ? currentMonth : 11;
    const clampedMonth = Math.min(selectedMonth, nextMaxMonth);
    setSelectedMonth(clampedMonth);

    const nextDaysInMonth = getDaysInMonth(year, clampedMonth);
    const nextMaxDay =
      year === currentYear && clampedMonth === currentMonth
        ? Math.min(nextDaysInMonth, currentDay)
        : nextDaysInMonth;
    setSelectedDay((prev) => Math.min(prev, nextMaxDay));
  };

  const handleSelectMonth = (monthIndex: number) => {
    setSelectedMonth(monthIndex);
    const nextDaysInMonth = getDaysInMonth(selectedYear, monthIndex);
    const nextMaxDay =
      selectedYear === currentYear && monthIndex === currentMonth
        ? Math.min(nextDaysInMonth, currentDay)
        : nextDaysInMonth;
    setSelectedDay((prev) => Math.min(prev, nextMaxDay));
  };

  const previewDate = new Date(selectedYear, safeMonth, safeDay);

  const handleConfirm = () => {
    const chosen = new Date(selectedYear, safeMonth, safeDay);
    if (chosen > today) {
      onConfirm(today);
      return;
    }
    onConfirm(chosen);
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onCancel}
      statusBarTranslucent>
      <View style={styles.backdrop}>
        <View style={styles.sheet}>
          <View style={styles.header}>
            <View>
              <Text style={styles.headerTitle}>Select Date of Birth</Text>
              <Text style={styles.previewText}>{formatDateOfBirth(previewDate)}</Text>
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Close date picker"
              onPress={onCancel}
              style={styles.closeButton}>
              <Feather name="x" size={20} color={Colors.dark.textSecondary} />
            </Pressable>
          </View>

          <View style={styles.columnsHeader}>
            <Text style={styles.columnLabel}>Day</Text>
            <Text style={styles.columnLabel}>Month</Text>
            <Text style={styles.columnLabel}>Year</Text>
          </View>

          <View style={styles.columnsContainer}>
            <ScrollView style={styles.column} showsVerticalScrollIndicator={false}>
              {days.map((day) => {
                const active = day === safeDay;
                return (
                  <Pressable
                    key={day}
                    onPress={() => setSelectedDay(day)}
                    style={[styles.optionItem, active && styles.optionItemActive]}>
                    <Text style={[styles.optionText, active && styles.optionTextActive]}>
                      {String(day).padStart(2, '0')}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>

            <ScrollView style={styles.column} showsVerticalScrollIndicator={false}>
              {MONTHS.slice(0, maxMonthIndex + 1).map((month, index) => {
                const active = index === safeMonth;
                return (
                  <Pressable
                    key={month}
                    onPress={() => handleSelectMonth(index)}
                    style={[styles.optionItem, active && styles.optionItemActive]}>
                    <Text style={[styles.optionText, active && styles.optionTextActive]}>
                      {month}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>

            <ScrollView style={styles.column} showsVerticalScrollIndicator={false}>
              {years.map((year) => {
                const active = year === selectedYear;
                return (
                  <Pressable
                    key={year}
                    onPress={() => handleSelectYear(year)}
                    style={[styles.optionItem, active && styles.optionItemActive]}>
                    <Text style={[styles.optionText, active && styles.optionTextActive]}>
                      {year}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>
          </View>

          <View style={styles.actions}>
            <Pressable
              accessibilityRole="button"
              onPress={onCancel}
              style={({ pressed }) => [styles.cancelButton, pressed && styles.pressed]}>
              <Text style={styles.cancelText}>Cancel</Text>
            </Pressable>

            <Pressable
              accessibilityRole="button"
              onPress={handleConfirm}
              style={({ pressed }) => [styles.confirmButton, pressed && styles.pressed]}>
              <Text style={styles.confirmText}>Confirm</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(5, 2, 16, 0.78)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: Spacing.four,
  },
  sheet: {
    width: '100%',
    maxWidth: 380,
    backgroundColor: Colors.dark.surface,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: Colors.dark.border,
    padding: Spacing.three + 4,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.three,
  },
  headerTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: Colors.dark.text,
  },
  previewText: {
    marginTop: 2,
    fontSize: 14,
    fontWeight: '600',
    color: Colors.dark.accent,
  },
  closeButton: {
    minWidth: 48,
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: -Spacing.two,
  },
  columnsHeader: {
    flexDirection: 'row',
    gap: Spacing.two,
    marginBottom: Spacing.one,
  },
  columnLabel: {
    flex: 1,
    textAlign: 'center',
    fontSize: 12,
    fontWeight: '600',
    color: Colors.dark.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  columnsContainer: {
    flexDirection: 'row',
    height: 210,
    gap: Spacing.two,
    marginBottom: Spacing.three,
  },
  column: {
    flex: 1,
    backgroundColor: 'rgba(11, 5, 32, 0.6)',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.dark.border,
  },
  optionItem: {
    minHeight: 42,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 10,
    marginHorizontal: 4,
    marginVertical: 2,
  },
  optionItemActive: {
    backgroundColor: Colors.dark.primary,
  },
  optionText: {
    fontSize: 15,
    color: Colors.dark.textSecondary,
    fontWeight: '500',
  },
  optionTextActive: {
    color: Colors.dark.text,
    fontWeight: '700',
  },
  actions: {
    flexDirection: 'row',
    gap: Spacing.two,
  },
  cancelButton: {
    flex: 1,
    minHeight: 48,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Colors.dark.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelText: {
    fontSize: 15,
    fontWeight: '600',
    color: Colors.dark.textSecondary,
  },
  confirmButton: {
    flex: 1,
    minHeight: 48,
    borderRadius: 14,
    backgroundColor: Colors.dark.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  confirmText: {
    fontSize: 15,
    fontWeight: '700',
    color: Colors.dark.text,
  },
  pressed: {
    opacity: 0.8,
  },
});

