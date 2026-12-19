import * as Print from 'expo-print';
import { router } from 'expo-router';
import * as Sharing from 'expo-sharing';
import { Download, TrendingDown, TrendingUp } from 'lucide-react-native';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Defs, RadialGradient, Stop } from 'react-native-svg';
import { HeaderIconButton, PrimaryButton, RadialProgress, ScreenHeader, SectionHeader } from '../components/ui';
import { colors, radius, shadow } from '../constants/theme';
import { useGym } from '../hooks/useGym';
import { formatCurrency, todayKey } from '../utils/membership';

export default function ReportsScreen() {
  const { data } = useGym();
  const insets = useSafeAreaInsets();
  const today = todayKey();
  const revenue = data.payments.reduce((sum, p) => sum + p.amount, 0);
  const expenses = data.expenses.reduce((sum, e) => sum + e.amount, 0);
  const net = revenue - expenses;
  const pending = data.members.reduce((sum, m) => sum + m.remainingAmount, 0);
  const attendanceToday = data.attendances.filter((a) => a.date === today).length;
  const profitMargin = revenue > 0 ? Math.max(0, Math.min(1, net / revenue)) : 0;
  const totalFlow = Math.max(revenue + expenses, 1);

  const exportPdf = async () => {
    const html = `
      <html><body style="font-family:sans-serif;padding:24px">
      <h1>${data.settings.gymName} – GymFlow Report</h1>
      <p>Generated: ${today}</p>
      <h2>Summary</h2>
      <p>Total members: ${data.members.length}</p>
      <p>Total revenue: ₹${revenue}</p>
      <p>Total expenses: ₹${expenses}</p>
      <p>Net income: ₹${net}</p>
      <p>Pending dues: ₹${pending}</p>
      <p>Attendance today: ${attendanceToday}</p>
      <h2>Members</h2>
      ${data.members.map((member) => `<p>${member.name} – ${member.planName} – Due ₹${member.remainingAmount}</p>`).join('')}
      </body></html>`;
    try {
      const file = await Print.printToFileAsync({ html });
      await Sharing.shareAsync(file.uri, { mimeType: 'application/pdf', dialogTitle: 'Share GymFlow report' });
    } catch {
      Alert.alert('PDF export unavailable', 'Sharing a PDF is not supported on this device.');
    }
  };

  return (
    <View style={styles.page}>
      <ScreenHeader
        title="Reports"
        subtitle="Studio profit & performance"
        onBack={() => router.back()}
        right={
          <HeaderIconButton onPress={exportPdf}>
            <Download size={18} color={colors.primary} />
          </HeaderIconButton>
        }
      />

      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 36 }]}
        showsVerticalScrollIndicator={false}
      >
        {/* Net Income Hero */}
        <View style={styles.heroCard}>
          <Svg width="100%" height="100%" style={StyleSheet.absoluteFill} pointerEvents="none">
            <Defs>
              <RadialGradient id="repGlow" cx="90%" cy="15%" rx="65%" ry="85%">
                <Stop offset="0%" stopColor={net >= 0 ? '#C8F542' : '#EF4444'} stopOpacity="0.2" />
                <Stop offset="100%" stopColor="#121216" stopOpacity="0" />
              </RadialGradient>
            </Defs>
            <Circle cx="90%" cy="15%" r="200" fill="url(#repGlow)" />
          </Svg>
          <View style={styles.heroRow}>
            <View style={{ flex: 1 }}>
              <View style={[styles.badge, { backgroundColor: net >= 0 ? colors.primarySoft : colors.dangerSoft }]}>
                {net >= 0 ? (
                  <TrendingUp size={12} color={colors.primary} />
                ) : (
                  <TrendingDown size={12} color={colors.danger} />
                )}
                <Text style={[styles.badgeText, { color: net >= 0 ? colors.primary : colors.danger }]}>
                  NET INCOME
                </Text>
              </View>
              <Text style={styles.heroValue}>{formatCurrency(net)}</Text>
              <Text style={styles.heroSub}>All-time profit after expenses</Text>
            </View>
            <View style={{ alignItems: 'center' }}>
              <RadialProgress
                size={68}
                strokeWidth={6}
                progress={profitMargin}
                color={net >= 0 ? colors.primary : colors.danger}
                trackColor="rgba(255,255,255,0.09)"
                label={`${Math.round(profitMargin * 100)}%`}
              />
              <Text style={styles.ringLabel}>Margin</Text>
            </View>
          </View>
        </View>

        {/* Visual Split Bar */}
        <SectionHeader title="Cashflow Breakdown" />
        <View style={styles.splitCard}>
          <View style={styles.splitBar}>
            <View style={[styles.splitRev, { flex: Math.max(revenue / totalFlow, revenue > 0 ? 0.08 : 0.5) }]} />
            <View style={[styles.splitExp, { flex: Math.max(expenses / totalFlow, expenses > 0 ? 0.08 : 0.001) }]} />
          </View>
          <View style={styles.splitLegend}>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: colors.success }]} />
              <Text style={styles.legendLabel}>Revenue</Text>
              <Text style={styles.legendVal}>{formatCurrency(revenue)}</Text>
            </View>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: colors.danger }]} />
              <Text style={styles.legendLabel}>Expenses</Text>
              <Text style={styles.legendVal}>{formatCurrency(expenses)}</Text>
            </View>
          </View>
        </View>

        {/* Metrics Grid */}
        <SectionHeader title="Key Metrics" />
        <View style={styles.grid}>
          <View style={styles.metric}>
            <Text style={styles.metricLabel}>Total Members</Text>
            <Text style={styles.metricValue}>{data.members.length}</Text>
          </View>
          <View style={styles.metric}>
            <Text style={styles.metricLabel}>Pending Dues</Text>
            <Text style={[styles.metricValue, pending > 0 && { color: colors.danger }]}>
              {formatCurrency(pending)}
            </Text>
          </View>
          <View style={styles.metric}>
            <Text style={styles.metricLabel}>Check-ins Today</Text>
            <Text style={[styles.metricValue, { color: colors.secondary }]}>{attendanceToday}</Text>
          </View>
          <View style={styles.metric}>
            <Text style={styles.metricLabel}>Active Plans</Text>
            <Text style={[styles.metricValue, { color: colors.primary }]}>
              {data.plans.filter((p) => p.active).length}
            </Text>
          </View>
        </View>

        <PrimaryButton
          label="Export Full PDF Report"
          onPress={exportPdf}
          icon={<Download size={18} color={colors.primaryText} strokeWidth={2.5} />}
          style={{ marginTop: 22 }}
        />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.bg },
  content: { paddingHorizontal: 18, paddingTop: 6 },
  heroCard: {
    borderRadius: radius.xxl,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    padding: 20,
    overflow: 'hidden',
    ...shadow.card,
  },
  heroRow: { flexDirection: 'row', alignItems: 'center' },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 5,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: radius.pill,
    marginBottom: 10,
  },
  badgeText: { fontSize: 9, fontWeight: '800', letterSpacing: 1 },
  heroValue: { color: colors.text, fontSize: 34, fontWeight: '900', letterSpacing: -1 },
  heroSub: { color: colors.muted, fontSize: 12, marginTop: 4 },
  ringLabel: { color: colors.muted, fontSize: 10, fontWeight: '600', marginTop: 6 },

  splitCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 16,
  },
  splitBar: {
    flexDirection: 'row',
    height: 12,
    borderRadius: 6,
    overflow: 'hidden',
    gap: 4,
  },
  splitRev: { backgroundColor: colors.success, borderRadius: 6 },
  splitExp: { backgroundColor: colors.danger, borderRadius: 6 },
  splitLegend: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 14 },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  legendDot: { width: 8, height: 8, borderRadius: 4 },
  legendLabel: { color: colors.muted, fontSize: 12 },
  legendVal: { color: colors.text, fontSize: 13, fontWeight: '800' },

  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  metric: {
    width: '48.4%',
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 15,
  },
  metricLabel: { color: colors.muted, fontSize: 11, fontWeight: '600' },
  metricValue: { color: colors.text, fontSize: 20, fontWeight: '900', marginTop: 6 },
});
