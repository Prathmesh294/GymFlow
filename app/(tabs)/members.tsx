import { router } from 'expo-router';
import { ChevronRight, Plus, Search, UserRound, X } from 'lucide-react-native';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Avatar, EmptyState, StatusBadge } from '../../components/ui';
import { colors, radius, shadow } from '../../constants/theme';
import { useGym } from '../../hooks/useGym';
import { calculateMemberStatus, daysUntil, formatCurrency, formatDateTiny } from '../../utils/membership';

type Filter = 'All' | 'Active' | 'Expiring Soon' | 'Expired' | 'Pending' | 'Frozen';
const FILTERS: Filter[] = ['All', 'Active', 'Expiring Soon', 'Expired', 'Pending', 'Frozen'];

export default function MembersScreen() {
  const { data } = useGym();
  const insets = useSafeAreaInsets();
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<Filter>('All');

  const membersWithStatus = useMemo(
    () => data.members.map((m) => ({ ...m, status: calculateMemberStatus(m) })),
    [data.members]
  );

  const countFor = (f: Filter) => {
    if (f === 'All') return membersWithStatus.length;
    if (f === 'Active') return membersWithStatus.filter((m) => m.status === 'active').length;
    if (f === 'Expiring Soon') return membersWithStatus.filter((m) => m.status === 'expiring').length;
    if (f === 'Expired') return membersWithStatus.filter((m) => m.status === 'expired').length;
    if (f === 'Pending') return membersWithStatus.filter((m) => m.remainingAmount > 0).length;
    return membersWithStatus.filter((m) => m.status === 'frozen').length;
  };

  const visible = useMemo(
    () =>
      membersWithStatus.filter((member) => {
        const matchesSearch = `${member.name} ${member.phone} ${member.planName}`
          .toLowerCase()
          .includes(search.toLowerCase());
        const matchesFilter =
          filter === 'All'
            ? true
            : filter === 'Active'
              ? member.status === 'active'
              : filter === 'Expiring Soon'
                ? member.status === 'expiring'
                : filter === 'Expired'
                  ? member.status === 'expired'
                  : filter === 'Pending'
                    ? member.remainingAmount > 0
                    : member.status === 'frozen';
        return matchesSearch && matchesFilter;
      }),
    [membersWithStatus, search, filter]
  );

  return (
    <View style={styles.page}>
      <View style={[styles.header, { paddingTop: insets.top + 12 }]}>
        <View style={styles.titleRow}>
          <View>
            <Text style={styles.overline}>DIRECTORY</Text>
            <Text style={styles.title}>Members</Text>
          </View>
          <View style={styles.countPill}>
            <Text style={styles.countPillText}>{data.members.length} total</Text>
          </View>
        </View>

        <View style={styles.search}>
          <Search size={17} color={colors.muted} />
          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder="Search name, mobile or plan"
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

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filters}
        >
          {FILTERS.map((item) => {
            const active = filter === item;
            const count = countFor(item);
            return (
              <Pressable
                key={item}
                onPress={() => setFilter(item)}
                style={({ pressed }) => [
                  styles.filter,
                  active && styles.filterActive,
                  pressed && styles.pressed,
                ]}
              >
                <Text style={[styles.filterText, active && styles.filterTextActive]}>{item}</Text>
                <View style={[styles.filterCount, active && styles.filterCountActive]}>
                  <Text style={[styles.filterCountText, active && styles.filterCountTextActive]}>
                    {count}
                  </Text>
                </View>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      <ScrollView
        contentContainerStyle={[styles.list, { paddingBottom: Math.max(insets.bottom, 10) + 150 }]}
        showsVerticalScrollIndicator={false}
      >
        {visible.length === 0 ? (
          <EmptyState
            icon={<UserRound size={26} color={colors.primary} />}
            title={data.members.length === 0 ? 'No members yet' : 'No matching members'}
            subtitle={
              data.members.length === 0
                ? 'Add your first gym member to start tracking plans, dues, and check-ins.'
                : 'Try adjusting your search or filter criteria.'
            }
            actionLabel={data.members.length === 0 ? 'Add First Member' : 'Reset Filters'}
            onAction={() => {
              if (data.members.length === 0) {
                router.push('/members/add');
              } else {
                setSearch('');
                setFilter('All');
              }
            }}
          />
        ) : (
          visible.map((member) => {
            const left = daysUntil(member.endDate);
            const expiryText =
              member.status === 'expired'
                ? `Expired ${formatDateTiny(member.endDate)}`
                : left === 0
                  ? 'Expires today'
                  : `${left}d left · ${formatDateTiny(member.endDate)}`;
            return (
              <Pressable
                key={member.id}
                onPress={() => router.push({ pathname: '/members/[id]', params: { id: member.id } })}
                style={({ pressed }) => [styles.row, pressed && styles.rowPressed]}
              >
                <Avatar name={member.name} size={48} />
                <View style={styles.memberText}>
                  <View style={styles.nameLine}>
                    <Text style={styles.memberName} numberOfLines={1}>{member.name}</Text>
                    {member.remainingAmount > 0 ? (
                      <Text style={styles.due}>Due {formatCurrency(member.remainingAmount)}</Text>
                    ) : null}
                  </View>
                  <Text style={styles.memberMeta} numberOfLines={1}>
                    {member.phone} · {member.planName}
                  </Text>
                  <View style={styles.statusLine}>
                    <StatusBadge label={member.status} tone={member.status} />
                    <Text
                      style={[
                        styles.expiryText,
                        member.status === 'expiring' && { color: colors.warning },
                        member.status === 'expired' && { color: colors.danger },
                      ]}
                    >
                      {expiryText}
                    </Text>
                  </View>
                </View>
                <ChevronRight size={17} color={colors.dim} />
              </Pressable>
            );
          })
        )}
      </ScrollView>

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
  header: { paddingHorizontal: 18, paddingBottom: 10 },
  titleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 14 },
  overline: { color: colors.muted, fontSize: 10, fontWeight: '700', letterSpacing: 1.2 },
  title: { color: colors.text, fontSize: 28, fontWeight: '900', letterSpacing: -0.6, marginTop: 2 },
  countPill: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  countPillText: { color: colors.textSecondary, fontSize: 11, fontWeight: '700' },

  search: {
    height: 48,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
  },
  searchInput: { flex: 1, marginLeft: 10, color: colors.text, fontSize: 14 },

  filters: { gap: 8, paddingTop: 12, paddingBottom: 4 },
  filter: {
    height: 36,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    paddingLeft: 13,
    paddingRight: 7,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  filterActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  filterText: { color: colors.textSecondary, fontWeight: '600', fontSize: 12 },
  filterTextActive: { color: colors.primaryText, fontWeight: '800' },
  filterCount: {
    minWidth: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: colors.surfaceAlt,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 5,
  },
  filterCountActive: { backgroundColor: 'rgba(10,10,13,0.16)' },
  filterCountText: { color: colors.muted, fontSize: 10, fontWeight: '700' },
  filterCountTextActive: { color: colors.primaryText },
  pressed: { opacity: 0.78 },

  list: { paddingHorizontal: 18, paddingTop: 6 },
  row: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 13,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  rowPressed: { backgroundColor: colors.surfaceBright, transform: [{ scale: 0.988 }] },
  memberText: { flex: 1, marginHorizontal: 12 },
  nameLine: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  memberName: { color: colors.text, fontSize: 15, fontWeight: '700', flex: 1 },
  due: { color: colors.danger, fontSize: 11, fontWeight: '800' },
  memberMeta: { color: colors.muted, fontSize: 12, marginTop: 2 },
  statusLine: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 8 },
  expiryText: { color: colors.muted, fontSize: 10, fontWeight: '600' },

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
