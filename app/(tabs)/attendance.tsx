import { CalendarCheck, Check, Clock, Search, X } from 'lucide-react-native';
import { useMemo, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Avatar, EmptyState, RadialProgress, SectionHeader } from '../../components/ui';
import { colors, radius, shadow } from '../../constants/theme';
import { useGym } from '../../hooks/useGym';
import { calculateMemberStatus, todayKey } from '../../utils/membership';

export default function AttendanceScreen() {
  const { data, updateData } = useGym();
  const insets = useSafeAreaInsets();
  const today = todayKey();
  const [search, setSearch] = useState('');

  const allEligible = useMemo(
    () =>
      data.members.filter((member) => {
        const status = calculateMemberStatus(member);
        return status === 'active' || status === 'expiring';
      }),
    [data.members]
  );

  const eligible = useMemo(
    () =>
      allEligible.filter((member) =>
        `${member.name} ${member.phone}`.toLowerCase().includes(search.toLowerCase())
      ),
    [allEligible, search]
  );

  const todayAttendance = data.attendances.filter((item) => item.date === today);
  const attendanceRate = allEligible.length > 0 ? todayAttendance.length / allEligible.length : 0;

  const mark = async (memberId: string, memberName: string) => {
    if (todayAttendance.some((item) => item.memberId === memberId)) {
      Alert.alert('Already checked in', `${memberName} has already been marked present today.`);
      return;
    }
    const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    await updateData((current) => ({
      ...current,
      attendances: [
        { id: `${memberId}-${today}`, memberId, memberName, date: today, checkInTime: time },
        ...current.attendances,
      ],
    }));
  };

  const todayLabel = new Date().toLocaleDateString('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'short',
  });

  return (
    <View style={styles.page}>
      <View style={[styles.header, { paddingTop: insets.top + 12 }]}>
        <Text style={styles.overline}>{todayLabel.toUpperCase()}</Text>
        <Text style={styles.title}>Check-in</Text>

        {/* Live Attendance Card */}
        <View style={styles.summaryCard}>
          <View style={{ flex: 1 }}>
            <Text style={styles.summaryLabel}>TODAY&apos;S ATTENDANCE</Text>
            <View style={styles.summaryValueRow}>
              <Text style={styles.summaryValue}>{todayAttendance.length}</Text>
              <Text style={styles.summaryTotal}>/ {allEligible.length} eligible</Text>
            </View>
            <Text style={styles.summaryHint}>
              {Math.max(0, allEligible.length - todayAttendance.length)} active members yet to check in
            </Text>
          </View>
          <RadialProgress
            size={64}
            strokeWidth={6}
            progress={attendanceRate}
            color={colors.secondary}
            trackColor="rgba(255,255,255,0.09)"
            label={`${Math.round(attendanceRate * 100)}%`}
          />
        </View>

        <View style={styles.search}>
          <Search size={17} color={colors.muted} />
          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder="Search active members"
            placeholderTextColor={colors.dim}
            selectionColor={colors.primary}
            style={styles.searchInput}
          />
          {search.length > 0 ? (
            <Pressable onPress={() => setSearch('')} hitSlop={8}>
              <X size={16} color={colors.muted} />
            </Pressable>
          ) : null}
        </View>
      </View>

      <ScrollView
        contentContainerStyle={[styles.list, { paddingBottom: Math.max(insets.bottom, 10) + 110 }]}
        showsVerticalScrollIndicator={false}
      >
        <SectionHeader title="Eligible Members" meta={`${eligible.length} members`} style={{ marginTop: 10 }} />
        {eligible.length === 0 ? (
          <EmptyState
            icon={<CalendarCheck size={26} color={colors.primary} />}
            title="No active members"
            subtitle="Active and expiring members will appear here for one-tap check-in."
          />
        ) : (
          eligible.map((member) => {
            const entry = todayAttendance.find((item) => item.memberId === member.id);
            const checked = Boolean(entry);
            return (
              <View key={member.id} style={[styles.row, checked && styles.rowChecked]}>
                <Avatar name={member.name} size={44} />
                <View style={styles.memberText}>
                  <Text style={styles.memberName} numberOfLines={1}>{member.name}</Text>
                  <Text style={styles.memberMeta}>
                    {checked && entry ? `Checked in at ${entry.checkInTime}` : member.planName}
                  </Text>
                </View>
                <Pressable
                  onPress={() => mark(member.id, member.name)}
                  style={({ pressed }) => [
                    styles.markBtn,
                    checked && styles.markedBtn,
                    pressed && styles.pressed,
                  ]}
                >
                  {checked ? <Check size={14} color={colors.success} strokeWidth={3} /> : null}
                  <Text style={[styles.markText, checked && styles.markedText]}>
                    {checked ? 'Present' : 'Check in'}
                  </Text>
                </Pressable>
              </View>
            );
          })
        )}

        {todayAttendance.length > 0 ? (
          <>
            <SectionHeader title="Today's Log" meta={`${todayAttendance.length} checked`} />
            {todayAttendance.map((item) => (
              <View key={item.id} style={styles.historyRow}>
                <View style={styles.historyIcon}>
                  <Clock size={15} color={colors.success} />
                </View>
                <View style={{ flex: 1, marginLeft: 12 }}>
                  <Text style={styles.historyName}>{item.memberName}</Text>
                  <Text style={styles.historyMeta}>Checked in at {item.checkInTime}</Text>
                </View>
                <View style={styles.checkedPill}>
                  <Check size={13} color={colors.success} strokeWidth={3} />
                </View>
              </View>
            ))}
          </>
        ) : null}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.bg },
  header: { paddingHorizontal: 18, paddingBottom: 8 },
  overline: { color: colors.muted, fontSize: 10, fontWeight: '700', letterSpacing: 1.2 },
  title: { color: colors.text, fontSize: 28, fontWeight: '900', letterSpacing: -0.6, marginTop: 2 },

  summaryCard: {
    marginTop: 14,
    borderRadius: radius.xxl,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    padding: 18,
    flexDirection: 'row',
    alignItems: 'center',
    ...shadow.card,
  },
  summaryLabel: { color: colors.secondary, fontSize: 9, fontWeight: '800', letterSpacing: 1 },
  summaryValueRow: { flexDirection: 'row', alignItems: 'baseline', gap: 6, marginTop: 4 },
  summaryValue: { color: colors.text, fontSize: 32, fontWeight: '900', letterSpacing: -0.8 },
  summaryTotal: { color: colors.muted, fontSize: 13, fontWeight: '600' },
  summaryHint: { color: colors.muted, fontSize: 11, marginTop: 4 },

  search: {
    height: 48,
    marginTop: 12,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
  },
  searchInput: { flex: 1, marginLeft: 10, color: colors.text, fontSize: 14 },

  list: { paddingHorizontal: 18, paddingTop: 4 },
  row: {
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 9,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
  },
  rowChecked: {
    borderColor: 'rgba(34, 197, 94, 0.28)',
    backgroundColor: 'rgba(34, 197, 94, 0.04)',
  },
  memberText: { flex: 1, marginHorizontal: 12 },
  memberName: { color: colors.text, fontSize: 14, fontWeight: '700' },
  memberMeta: { color: colors.muted, fontSize: 11, marginTop: 3 },
  markBtn: {
    height: 36,
    borderRadius: radius.pill,
    backgroundColor: colors.primary,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 15,
    gap: 5,
  },
  markedBtn: {
    backgroundColor: colors.successSoft,
    borderWidth: 1,
    borderColor: 'rgba(34, 197, 94, 0.35)',
  },
  markText: { color: colors.primaryText, fontSize: 12, fontWeight: '800' },
  markedText: { color: colors.success },
  pressed: { opacity: 0.8, transform: [{ scale: 0.96 }] },

  historyRow: {
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 8,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
  },
  historyIcon: {
    width: 34,
    height: 34,
    borderRadius: 11,
    backgroundColor: colors.successSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  historyName: { color: colors.text, fontSize: 13, fontWeight: '700' },
  historyMeta: { color: colors.muted, fontSize: 11, marginTop: 2 },
  checkedPill: {
    width: 28,
    height: 28,
    borderRadius: 9,
    backgroundColor: colors.successSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
