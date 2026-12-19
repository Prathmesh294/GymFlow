import { router } from 'expo-router';
import {
  AlertCircle,
  ArrowUpRight,
  Bell,
  CalendarCheck,
  ChevronRight,
  Dumbbell,
  Flame,
  Plus,
  ReceiptIndianRupee,
  Settings,
  TrendingUp,
  UserPlus,
  Users,
  Wallet,
} from 'lucide-react-native';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Defs, RadialGradient, Stop } from 'react-native-svg';
import { BrandLogo } from '../../components/BrandLogo';
import { Avatar, RadialProgress, SectionHeader, StatusBadge } from '../../components/ui';
import { colors, radius, shadow } from '../../constants/theme';
import { useGym } from '../../hooks/useGym';
import { calculateMemberStatus, formatCurrency, formatDateTiny, todayKey } from '../../utils/membership';

export default function DashboardScreen() {
  const { data } = useGym();
  const insets = useSafeAreaInsets();
  const today = todayKey();

  const members = data.members.map((member) => ({
    ...member,
    status: calculateMemberStatus(member),
  }));
  const active = members.filter((m) => m.status === 'active').length;
  const expiring = members.filter((m) => m.status === 'expiring').length;
  const expired = members.filter((m) => m.status === 'expired').length;
  const activeRate = members.length > 0 ? (active + expiring) / members.length : 0;

  const todayPayments = data.payments.filter((p) => p.date === today);
  const todayCollection = todayPayments.reduce((sum, p) => sum + p.amount, 0);
  const pending = members.reduce((sum, m) => sum + m.remainingAmount, 0);
  const totalRevenue = data.payments.reduce((sum, p) => sum + p.amount, 0);
  const attendanceToday = data.attendances.filter((a) => a.date === today).length;
  const newToday = members.filter((m) => m.joiningDate === today).length;

  const dateLabel = new Date().toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  });

  // Last 6 months dynamic window ending current month
  const now = new Date();
  const months = Array.from({ length: 6 }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth() - (5 - i), 1);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    const label = d.toLocaleDateString('en-IN', { month: 'short' });
    const total = data.payments
      .filter((p) => p.date.startsWith(key))
      .reduce((sum, p) => sum + p.amount, 0);
    return { key, label, total };
  });
  const maxRevenue = Math.max(...months.map((m) => m.total), 1);
  const peakIndex = months.reduce(
    (best, cur, idx, arr) => (cur.total > arr[best].total ? idx : best),
    months.length - 1
  );

  const stats = [
    {
      label: 'Total Members',
      value: String(members.length),
      icon: Users,
      tone: colors.primary,
      bg: colors.primarySoft,
    },
    {
      label: 'Active Plans',
      value: String(active),
      icon: Flame,
      tone: colors.success,
      bg: colors.successSoft,
    },
    {
      label: 'Expiring Soon',
      value: String(expiring),
      icon: Bell,
      tone: colors.warning,
      bg: colors.warningSoft,
    },
    {
      label: 'Expired',
      value: String(expired),
      icon: AlertCircle,
      tone: colors.danger,
      bg: colors.dangerSoft,
    },
  ];

  const quickActions = [
    {
      label: 'Add Member',
      sub: 'New signup',
      icon: UserPlus,
      tint: colors.primary,
      bg: colors.primarySoft,
      onPress: () => router.push('/members/add'),
    },
    {
      label: 'Collect Fee',
      sub: 'Record pay',
      icon: ReceiptIndianRupee,
      tint: colors.success,
      bg: colors.successSoft,
      onPress: () => router.push('/payments/add'),
    },
    {
      label: 'Check-in',
      sub: `${attendanceToday} today`,
      icon: CalendarCheck,
      tint: colors.secondary,
      bg: colors.secondarySoft,
      onPress: () => router.push('/(tabs)/attendance'),
    },
    {
      label: 'Add Expense',
      sub: 'Track cost',
      icon: Wallet,
      tint: colors.violet,
      bg: colors.violetSoft,
      onPress: () => router.push('/expenses'),
    },
  ];

  return (
    <View style={styles.page}>
      <ScrollView
        contentContainerStyle={[styles.scroll, { paddingTop: insets.top + 12 }]}
        showsVerticalScrollIndicator={false}
      >
        {/* Top Brand Header */}
        <View style={styles.header}>
          <View style={styles.headerBrand}>
            <BrandLogo size={42} withFrame />
            <View style={{ marginLeft: 12 }}>
              <Text style={styles.overline}>{dateLabel.toUpperCase()} · STUDIO</Text>
              <Text style={styles.title} numberOfLines={1}>{data.settings.gymName}</Text>
            </View>
          </View>
          <Pressable
            onPress={() => router.push('/settings')}
            style={({ pressed }) => [styles.settingsBtn, pressed && styles.pressed]}
            hitSlop={8}
          >
            <Settings size={19} color={colors.textSecondary} />
          </Pressable>
        </View>

        {/* Hero Revenue Card */}
        <View style={styles.heroCard}>
          <Svg width="100%" height="100%" style={StyleSheet.absoluteFill} pointerEvents="none">
            <Defs>
              <RadialGradient id="heroGlow" cx="92%" cy="12%" rx="65%" ry="80%">
                <Stop offset="0%" stopColor="#C8F542" stopOpacity="0.22" />
                <Stop offset="55%" stopColor="#C8F542" stopOpacity="0.04" />
                <Stop offset="100%" stopColor="#121216" stopOpacity="0" />
              </RadialGradient>
            </Defs>
            <Circle cx="92%" cy="12%" r="220" fill="url(#heroGlow)" />
          </Svg>

          <View style={styles.heroTop}>
            <View style={{ flex: 1 }}>
              <View style={styles.liveChip}>
                <View style={styles.liveDot} />
                <Text style={styles.liveChipText}>TODAY&apos;S COLLECTION</Text>
              </View>
              <Text style={styles.heroValue}>{formatCurrency(todayCollection)}</Text>
              <Text style={styles.heroHint}>
                {todayPayments.length} {todayPayments.length === 1 ? 'payment' : 'payments'} received today
              </Text>
            </View>
            <View style={styles.ringWrap}>
              <RadialProgress
                size={68}
                strokeWidth={6}
                progress={activeRate}
                color={colors.primary}
                trackColor="rgba(255,255,255,0.09)"
                label={`${Math.round(activeRate * 100)}%`}
              />
              <Text style={styles.ringCaption}>Active rate</Text>
            </View>
          </View>

          <View style={styles.heroDivider} />

          <View style={styles.heroFooter}>
            <View style={styles.heroStat}>
              <Text style={styles.heroStatLabel}>PENDING DUES</Text>
              <Text style={[styles.heroStatValue, pending > 0 && { color: colors.danger }]}>
                {formatCurrency(pending)}
              </Text>
            </View>
            <View style={styles.heroVerticalDivider} />
            <View style={styles.heroStat}>
              <Text style={styles.heroStatLabel}>TOTAL REVENUE</Text>
              <Text style={styles.heroStatValue}>{formatCurrency(totalRevenue)}</Text>
            </View>
            <Pressable
              onPress={() => router.push('/reports')}
              style={({ pressed }) => [styles.heroReportBtn, pressed && styles.pressed]}
            >
              <ArrowUpRight size={17} color={colors.primaryText} strokeWidth={2.5} />
            </Pressable>
          </View>
        </View>

        {/* Bento Stats Grid */}
        <View style={styles.statsGrid}>
          {stats.map((item) => (
            <Pressable
              key={item.label}
              onPress={() => router.push('/(tabs)/members')}
              style={({ pressed }) => [styles.statCard, pressed && styles.pressedCard]}
            >
              <View style={styles.statTop}>
                <View style={[styles.statIcon, { backgroundColor: item.bg }]}>
                  <item.icon size={17} color={item.tone} />
                </View>
                <ChevronRight size={14} color={colors.dim} />
              </View>
              <Text style={styles.statValue}>{item.value}</Text>
              <Text style={styles.statLabel}>{item.label}</Text>
            </Pressable>
          ))}
        </View>

        {/* Quick Actions */}
        <SectionHeader title="Quick Actions" />
        <View style={styles.actionsGrid}>
          {quickActions.map((act) => (
            <Pressable
              key={act.label}
              onPress={act.onPress}
              style={({ pressed }) => [styles.actionCard, pressed && styles.pressedCard]}
            >
              <View style={[styles.actionIcon, { backgroundColor: act.bg }]}>
                <act.icon size={18} color={act.tint} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.actionTitle}>{act.label}</Text>
                <Text style={styles.actionSub}>{act.sub}</Text>
              </View>
            </Pressable>
          ))}
        </View>

        {/* Revenue Chart */}
        <SectionHeader
          title="Revenue Trend"
          meta="Last 6 months"
        />
        <View style={styles.chartCard}>
          <View style={styles.chartHeader}>
            <View>
              <Text style={styles.chartTotal}>{formatCurrency(totalRevenue)}</Text>
              <Text style={styles.chartSub}>Cumulative collected fees</Text>
            </View>
            <View style={styles.trendPill}>
              <TrendingUp size={13} color={colors.primary} />
              <Text style={styles.trendText}>Live</Text>
            </View>
          </View>
          <View style={styles.barsArea}>
            {months.map((m, idx) => {
              const barHeight = m.total > 0 ? Math.max(18, Math.round((m.total / maxRevenue) * 102)) : 10;
              const isPeak = idx === peakIndex && m.total > 0;
              return (
                <View key={m.key} style={styles.barColumn}>
                  <Text style={[styles.barValue, isPeak && { color: colors.primary }]}>
                    {m.total > 0 ? `${Math.round(m.total / 100) / 10}k` : '—'}
                  </Text>
                  <View style={styles.barTrack}>
                    <View
                      style={[
                        styles.barFill,
                        { height: barHeight },
                        isPeak ? styles.barFillPeak : m.total > 0 ? styles.barFillActive : styles.barFillEmpty,
                      ]}
                    />
                  </View>
                  <Text style={[styles.barLabel, isPeak && { color: colors.text, fontWeight: '700' }]}>
                    {m.label}
                  </Text>
                </View>
              );
            })}
          </View>
        </View>

        {/* Today's Pulse */}
        <SectionHeader
          title="Today's Pulse"
          actionLabel="View check-ins"
          onAction={() => router.push('/(tabs)/attendance')}
        />
        <View style={styles.pulseRow}>
          <View style={styles.pulseCard}>
            <View style={[styles.pulseDot, { backgroundColor: colors.secondary }]} />
            <Text style={styles.pulseValue}>{attendanceToday}</Text>
            <Text style={styles.pulseLabel}>Check-ins</Text>
          </View>
          <View style={styles.pulseCard}>
            <View style={[styles.pulseDot, { backgroundColor: colors.success }]} />
            <Text style={styles.pulseValue}>{todayPayments.length}</Text>
            <Text style={styles.pulseLabel}>Payments</Text>
          </View>
          <View style={styles.pulseCard}>
            <View style={[styles.pulseDot, { backgroundColor: colors.primary }]} />
            <Text style={styles.pulseValue}>{newToday}</Text>
            <Text style={styles.pulseLabel}>New Joins</Text>
          </View>
        </View>

        {/* Recent Members */}
        <SectionHeader
          title="Recent Members"
          actionLabel={members.length > 0 ? 'See all' : undefined}
          onAction={() => router.push('/(tabs)/members')}
        />
        {members.length === 0 ? (
          <View style={styles.emptyCard}>
            <Dumbbell size={22} color={colors.primary} />
            <View style={{ flex: 1, marginLeft: 12 }}>
              <Text style={styles.emptyTitle}>Welcome to GymFlow</Text>
              <Text style={styles.emptyText}>Add your first member to unlock live stats.</Text>
            </View>
            <Pressable
              onPress={() => router.push('/members/add')}
              style={styles.emptyCta}
            >
              <Text style={styles.emptyCtaText}>Add</Text>
            </Pressable>
          </View>
        ) : (
          members.slice(0, 5).map((member) => (
            <Pressable
              key={member.id}
              onPress={() => router.push({ pathname: '/members/[id]', params: { id: member.id } })}
              style={({ pressed }) => [styles.memberRow, pressed && styles.pressedCard]}
            >
              <Avatar name={member.name} size={44} />
              <View style={styles.memberInfo}>
                <Text style={styles.memberName} numberOfLines={1}>{member.name}</Text>
                <Text style={styles.memberMeta}>
                  {member.planName} · Exp {formatDateTiny(member.endDate)}
                </Text>
              </View>
              <View style={{ alignItems: 'flex-end', gap: 5 }}>
                <StatusBadge label={member.status} tone={member.status} />
                {member.remainingAmount > 0 ? (
                  <Text style={styles.memberDue}>Due {formatCurrency(member.remainingAmount)}</Text>
                ) : null}
              </View>
            </Pressable>
          ))
        )}
      </ScrollView>

      {/* Floating Action Button */}
      <Pressable
        onPress={() => router.push('/members/add')}
        style={({ pressed }) => [
          styles.fab,
          { bottom: Math.max(insets.bottom, 10) + 84 },
          pressed && styles.fabPressed,
        ]}
      >
        <Plus size={25} color={colors.primaryText} strokeWidth={2.8} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.bg },
  scroll: { paddingHorizontal: 18, paddingBottom: 170 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 18,
  },
  headerBrand: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  overline: { color: colors.muted, fontSize: 10, fontWeight: '700', letterSpacing: 1.2 },
  title: { color: colors.text, fontSize: 21, fontWeight: '800', letterSpacing: -0.4, marginTop: 2 },
  settingsBtn: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: { opacity: 0.78, transform: [{ scale: 0.96 }] },
  pressedCard: { backgroundColor: colors.surfaceBright, transform: [{ scale: 0.985 }] },

  heroCard: {
    borderRadius: radius.xxl,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    padding: 20,
    overflow: 'hidden',
    ...shadow.card,
  },
  heroTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  liveChip: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 6,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: radius.pill,
    backgroundColor: colors.primarySoft,
    marginBottom: 10,
  },
  liveDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.primary },
  liveChipText: { color: colors.primary, fontSize: 9, fontWeight: '800', letterSpacing: 1 },
  heroValue: { color: colors.text, fontSize: 34, fontWeight: '900', letterSpacing: -1 },
  heroHint: { color: colors.muted, fontSize: 12, marginTop: 4 },
  ringWrap: { alignItems: 'center', marginLeft: 12 },
  ringCaption: { color: colors.muted, fontSize: 10, fontWeight: '600', marginTop: 6 },
  heroDivider: { height: 1, backgroundColor: colors.border, marginVertical: 16 },
  heroFooter: { flexDirection: 'row', alignItems: 'center' },
  heroStat: { flex: 1 },
  heroStatLabel: { color: colors.muted, fontSize: 9, fontWeight: '700', letterSpacing: 0.9 },
  heroStatValue: { color: colors.text, fontSize: 15, fontWeight: '800', marginTop: 3 },
  heroVerticalDivider: { width: 1, height: 28, backgroundColor: colors.border, marginHorizontal: 14 },
  heroReportBtn: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },

  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginTop: 12,
  },
  statCard: {
    width: '48.4%',
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 15,
  },
  statTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  statIcon: {
    width: 34,
    height: 34,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statValue: { color: colors.text, fontSize: 26, fontWeight: '900', marginTop: 12, letterSpacing: -0.5 },
  statLabel: { color: colors.muted, fontSize: 12, fontWeight: '500', marginTop: 2 },

  actionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  actionCard: {
    width: '48.4%',
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  actionIcon: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionTitle: { color: colors.text, fontSize: 13, fontWeight: '700' },
  actionSub: { color: colors.muted, fontSize: 10, marginTop: 2 },

  chartCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 18,
  },
  chartHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  chartTotal: { color: colors.text, fontSize: 22, fontWeight: '800', letterSpacing: -0.5 },
  chartSub: { color: colors.muted, fontSize: 11, marginTop: 2 },
  trendPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radius.pill,
    backgroundColor: colors.primarySoft,
    borderWidth: 1,
    borderColor: colors.primaryBorder,
  },
  trendText: { color: colors.primary, fontSize: 11, fontWeight: '700' },
  barsArea: {
    height: 152,
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
  },
  barColumn: { flex: 1, alignItems: 'center', justifyContent: 'flex-end', height: 152 },
  barValue: { color: colors.muted, fontSize: 9, fontWeight: '700', marginBottom: 6 },
  barTrack: {
    width: 24,
    height: 104,
    borderRadius: 8,
    backgroundColor: colors.surfaceAlt,
    justifyContent: 'flex-end',
    overflow: 'hidden',
  },
  barFill: { width: '100%', borderRadius: 8 },
  barFillPeak: { backgroundColor: colors.primary },
  barFillActive: { backgroundColor: 'rgba(200, 245, 66, 0.35)' },
  barFillEmpty: { backgroundColor: colors.border },
  barLabel: { color: colors.muted, fontSize: 10, fontWeight: '500', marginTop: 8 },

  pulseRow: { flexDirection: 'row', gap: 10 },
  pulseCard: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    paddingVertical: 14,
    paddingHorizontal: 12,
    alignItems: 'flex-start',
  },
  pulseDot: { width: 8, height: 8, borderRadius: 4, marginBottom: 10 },
  pulseValue: { color: colors.text, fontSize: 22, fontWeight: '900', letterSpacing: -0.4 },
  pulseLabel: { color: colors.muted, fontSize: 11, fontWeight: '500', marginTop: 2 },

  emptyCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 16,
  },
  emptyTitle: { color: colors.text, fontSize: 14, fontWeight: '700' },
  emptyText: { color: colors.muted, fontSize: 11, marginTop: 2 },
  emptyCta: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: radius.pill,
    backgroundColor: colors.primary,
  },
  emptyCtaText: { color: colors.primaryText, fontSize: 12, fontWeight: '800' },

  memberRow: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 9,
  },
  memberInfo: { flex: 1, marginHorizontal: 12 },
  memberName: { color: colors.text, fontSize: 14, fontWeight: '700' },
  memberMeta: { color: colors.muted, fontSize: 11, marginTop: 3 },
  memberDue: { color: colors.danger, fontSize: 10, fontWeight: '700' },

  fab: {
    position: 'absolute',
    right: 20,
    width: 58,
    height: 58,
    borderRadius: 20,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadow.glow,
  },
  fabPressed: { transform: [{ scale: 0.94 }], backgroundColor: colors.primaryDark },
});
