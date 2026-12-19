import React, { useState } from 'react';
import { ArrowLeft, X } from 'lucide-react-native';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  View,
  ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle } from 'react-native-svg';
import { avatarPalette, colors, radius, shadow } from '../constants/theme';
import { getInitials } from '../utils/membership';

/* ── Screen Header ───────────────────────────────────────── */
interface ScreenHeaderProps {
  title: string;
  subtitle?: string;
  onBack?: () => void;
  right?: React.ReactNode;
}

export function ScreenHeader({ title, subtitle, onBack, right }: ScreenHeaderProps) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
      <View style={styles.headerLeft}>
        {onBack ? (
          <Pressable
            onPress={onBack}
            style={({ pressed }) => [styles.iconBtn, pressed && styles.pressed]}
            hitSlop={8}
          >
            <ArrowLeft size={20} color={colors.text} />
          </Pressable>
        ) : (
          <View style={styles.headerSpacer} />
        )}
      </View>
      <View style={styles.headerCenter}>
        <Text style={styles.headerTitle} numberOfLines={1}>{title}</Text>
        {subtitle ? <Text style={styles.headerSubtitle} numberOfLines={1}>{subtitle}</Text> : null}
      </View>
      <View style={styles.headerRight}>{right || <View style={styles.headerSpacer} />}</View>
    </View>
  );
}

/* ── Header Action Icon Button ───────────────────────────── */
export function HeaderIconButton({
  onPress,
  children,
  tone = 'default',
}: {
  onPress: () => void;
  children: React.ReactNode;
  tone?: 'default' | 'primary' | 'danger';
}) {
  return (
    <Pressable
      onPress={onPress}
      hitSlop={8}
      style={({ pressed }) => [
        styles.iconBtn,
        tone === 'primary' && { backgroundColor: colors.primary, borderColor: colors.primary },
        tone === 'danger' && { backgroundColor: colors.dangerSoft, borderColor: 'rgba(239,68,68,0.28)' },
        pressed && styles.pressed,
      ]}
    >
      {children}
    </Pressable>
  );
}

/* ── Section Header ──────────────────────────────────────── */
export function SectionHeader({
  title,
  meta,
  actionLabel,
  onAction,
  style,
}: {
  title: string;
  meta?: string;
  actionLabel?: string;
  onAction?: () => void;
  style?: ViewStyle;
}) {
  return (
    <View style={[styles.sectionHeader, style]}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {actionLabel && onAction ? (
        <Pressable onPress={onAction} hitSlop={8}>
          <Text style={styles.sectionAction}>{actionLabel}</Text>
        </Pressable>
      ) : meta ? (
        <Text style={styles.sectionMeta}>{meta}</Text>
      ) : null}
    </View>
  );
}

/* ── Status Badge ────────────────────────────────────────── */
type BadgeTone = 'active' | 'expiring' | 'expired' | 'frozen' | 'cancelled' | 'inactive' | 'info' | 'primary' | 'neutral';

const badgeStyles: Record<BadgeTone, { bg: string; fg: string; dot: string }> = {
  active: { bg: colors.successSoft, fg: colors.success, dot: colors.success },
  expiring: { bg: colors.warningSoft, fg: colors.warning, dot: colors.warning },
  expired: { bg: colors.dangerSoft, fg: colors.danger, dot: colors.danger },
  frozen: { bg: colors.infoSoft, fg: colors.info, dot: colors.info },
  cancelled: { bg: colors.dangerSoft, fg: colors.danger, dot: colors.danger },
  inactive: { bg: 'rgba(126,126,147,0.16)', fg: colors.muted, dot: colors.muted },
  info: { bg: colors.infoSoft, fg: colors.info, dot: colors.info },
  primary: { bg: colors.primarySoft, fg: colors.primary, dot: colors.primary },
  neutral: { bg: colors.surfaceAlt, fg: colors.textSecondary, dot: colors.muted },
};

export function StatusBadge({ label, tone = 'neutral', showDot = true }: { label: string; tone?: BadgeTone; showDot?: boolean }) {
  const palette = badgeStyles[tone] || badgeStyles.neutral;
  return (
    <View style={[styles.badge, { backgroundColor: palette.bg }]}>
      {showDot ? <View style={[styles.badgeDot, { backgroundColor: palette.dot }]} /> : null}
      <Text style={[styles.badgeText, { color: palette.fg }]}>{label}</Text>
    </View>
  );
}

/* ── Avatar ──────────────────────────────────────────────── */
export function Avatar({ name, size = 44 }: { name: string; size?: number }) {
  const hash = name.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  const tone = avatarPalette[Math.abs(hash) % avatarPalette.length];
  return (
    <View
      style={[
        styles.avatar,
        {
          width: size,
          height: size,
          borderRadius: size * 0.34,
          backgroundColor: tone.bg,
          borderColor: tone.border,
        },
      ]}
    >
      <Text style={[styles.avatarText, { color: tone.fg, fontSize: Math.max(12, Math.round(size * 0.34)) }]}>
        {getInitials(name)}
      </Text>
    </View>
  );
}

/* ── Empty State ─────────────────────────────────────────── */
export function EmptyState({
  icon,
  title,
  subtitle,
  actionLabel,
  onAction,
}: {
  icon: React.ReactNode;
  title: string;
  subtitle?: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <View style={styles.empty}>
      <View style={styles.emptyIcon}>{icon}</View>
      <Text style={styles.emptyTitle}>{title}</Text>
      {subtitle ? <Text style={styles.emptySubtitle}>{subtitle}</Text> : null}
      {actionLabel && onAction ? (
        <Pressable
          onPress={onAction}
          style={({ pressed }) => [styles.emptyBtn, pressed && styles.pressed]}
        >
          <Text style={styles.emptyBtnText}>{actionLabel}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

/* ── Primary & Secondary Buttons ─────────────────────────── */
export function PrimaryButton({
  label,
  onPress,
  icon,
  style,
}: {
  label: string;
  onPress: () => void;
  icon?: React.ReactNode;
  style?: ViewStyle;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.primaryBtn, pressed && styles.primaryBtnPressed, style]}
    >
      {icon}
      <Text style={styles.primaryBtnText}>{label}</Text>
    </Pressable>
  );
}

export function SecondaryButton({
  label,
  onPress,
  icon,
  style,
}: {
  label: string;
  onPress: () => void;
  icon?: React.ReactNode;
  style?: ViewStyle;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.secondaryBtn, pressed && styles.pressed, style]}
    >
      {icon}
      <Text style={styles.secondaryBtnText}>{label}</Text>
    </Pressable>
  );
}

/* ── Form Input ──────────────────────────────────────────── */
interface FormInputProps extends TextInputProps {
  label?: string;
  containerStyle?: ViewStyle;
}

export function FormInput({ label, containerStyle, style, onFocus, onBlur, ...props }: FormInputProps) {
  const [focused, setFocused] = useState(false);
  return (
    <View style={containerStyle}>
      {label ? <Text style={styles.inputLabel}>{label}</Text> : null}
      <TextInput
        placeholderTextColor={colors.dim}
        selectionColor={colors.primary}
        style={[
          styles.input,
          props.multiline && styles.textArea,
          focused && styles.inputFocused,
          style,
        ]}
        onFocus={(e) => {
          setFocused(true);
          onFocus?.(e);
        }}
        onBlur={(e) => {
          setFocused(false);
          onBlur?.(e);
        }}
        {...props}
      />
    </View>
  );
}

/* ── Chip Button ─────────────────────────────────────────── */
export function ChipButton({
  label,
  active,
  onPress,
  size = 'md',
}: {
  label: string;
  active: boolean;
  onPress: () => void;
  size?: 'sm' | 'md';
}) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.chip,
        size === 'sm' && styles.chipSm,
        active && styles.chipActive,
        pressed && styles.pressed,
      ]}
    >
      <Text style={[styles.chipText, size === 'sm' && styles.chipTextSm, active && styles.chipTextActive]}>
        {label}
      </Text>
    </Pressable>
  );
}

/* ── Radial Progress Ring ────────────────────────────────── */
export function RadialProgress({
  size = 64,
  strokeWidth = 6,
  progress,
  color = colors.primary,
  trackColor = 'rgba(255,255,255,0.08)',
  label,
}: {
  size?: number;
  strokeWidth?: number;
  progress: number;
  color?: string;
  trackColor?: string;
  label?: string;
}) {
  const clamped = Math.max(0, Math.min(1, progress));
  const r = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * r;
  const offset = circumference * (1 - clamped);
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={size} height={size} style={{ transform: [{ rotate: '-90deg' }] }}>
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke={trackColor}
          strokeWidth={strokeWidth}
          fill="none"
        />
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke={color}
          strokeWidth={strokeWidth}
          strokeDasharray={`${circumference} ${circumference}`}
          strokeDashoffset={offset}
          strokeLinecap="round"
          fill="none"
        />
      </Svg>
      {label ? (
        <View style={StyleSheet.absoluteFill}>
          <View style={styles.radialCenter}>
            <Text style={styles.radialLabel}>{label}</Text>
          </View>
        </View>
      ) : null}
    </View>
  );
}

/* ── Bottom Sheet Modal ──────────────────────────────────── */
export function BottomSheetModal({
  visible,
  title,
  subtitle,
  onClose,
  children,
}: {
  visible: boolean;
  title: string;
  subtitle?: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  const insets = useSafeAreaInsets();
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <KeyboardAvoidingView
        style={styles.modalRoot}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <Pressable style={styles.modalBackdrop} onPress={onClose} />
        <View style={[styles.sheet, { paddingBottom: Math.max(insets.bottom + 14, 22) }]}>
          <View style={styles.sheetHandle} />
          <View style={styles.sheetHeader}>
            <View style={{ flex: 1 }}>
              <Text style={styles.sheetTitle}>{title}</Text>
              {subtitle ? <Text style={styles.sheetSubtitle}>{subtitle}</Text> : null}
            </View>
            <Pressable onPress={onClose} style={styles.sheetClose} hitSlop={8}>
              <X size={18} color={colors.textSecondary} />
            </Pressable>
          </View>
          <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
            {children}
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: 16,
    paddingBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.bg,
  },
  headerLeft: { width: 44, alignItems: 'flex-start' },
  headerCenter: { flex: 1, alignItems: 'center', paddingHorizontal: 8 },
  headerRight: { width: 44, alignItems: 'flex-end' },
  headerSpacer: { width: 40, height: 40 },
  headerTitle: { color: colors.text, fontSize: 17, fontWeight: '700', letterSpacing: -0.2 },
  headerSubtitle: { color: colors.muted, fontSize: 11, marginTop: 2 },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: 13,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: { opacity: 0.78, transform: [{ scale: 0.97 }] },

  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 24,
    marginBottom: 12,
  },
  sectionTitle: { color: colors.text, fontSize: 16, fontWeight: '700', letterSpacing: -0.2 },
  sectionMeta: { color: colors.muted, fontSize: 12, fontWeight: '500' },
  sectionAction: { color: colors.primary, fontSize: 12, fontWeight: '700' },

  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    borderRadius: radius.pill,
    paddingHorizontal: 9,
    paddingVertical: 4,
    gap: 5,
  },
  badgeDot: { width: 5, height: 5, borderRadius: 3 },
  badgeText: { fontSize: 10, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.4 },

  avatar: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  avatarText: { fontWeight: '800', letterSpacing: 0.3 },

  empty: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.border,
    paddingVertical: 36,
    paddingHorizontal: 24,
  },
  emptyIcon: {
    width: 60,
    height: 60,
    borderRadius: 20,
    backgroundColor: colors.primarySoft,
    borderWidth: 1,
    borderColor: colors.primaryBorder,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  emptyTitle: { color: colors.text, fontSize: 17, fontWeight: '700' },
  emptySubtitle: { color: colors.muted, fontSize: 13, marginTop: 6, textAlign: 'center', lineHeight: 19 },
  emptyBtn: {
    marginTop: 18,
    height: 44,
    borderRadius: radius.pill,
    backgroundColor: colors.primary,
    paddingHorizontal: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyBtnText: { color: colors.primaryText, fontSize: 13, fontWeight: '800' },

  primaryBtn: {
    height: 54,
    borderRadius: radius.md,
    backgroundColor: colors.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    ...shadow.glow,
  },
  primaryBtnPressed: { backgroundColor: colors.primaryDark, transform: [{ scale: 0.985 }] },
  primaryBtnText: { color: colors.primaryText, fontSize: 15, fontWeight: '800', letterSpacing: -0.1 },

  secondaryBtn: {
    height: 50,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceAlt,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  secondaryBtnText: { color: colors.text, fontSize: 14, fontWeight: '700' },

  inputLabel: {
    color: colors.muted,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1,
    marginTop: 14,
    marginBottom: 7,
    textTransform: 'uppercase',
  },
  input: {
    height: 50,
    borderRadius: radius.sm + 2,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surfaceAlt,
    color: colors.text,
    paddingHorizontal: 14,
    fontSize: 14,
    fontWeight: '500',
  },
  inputFocused: {
    borderColor: colors.primary,
    backgroundColor: '#1E1E26',
  },
  textArea: {
    height: 92,
    paddingTop: 13,
    textAlignVertical: 'top',
  },

  chip: {
    height: 38,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipSm: {
    height: 33,
    paddingHorizontal: 12,
  },
  chipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  chipText: {
    color: colors.textSecondary,
    fontSize: 12,
    fontWeight: '600',
  },
  chipTextSm: { fontSize: 11 },
  chipTextActive: {
    color: colors.primaryText,
    fontWeight: '800',
  },

  radialCenter: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  radialLabel: { color: colors.text, fontSize: 12, fontWeight: '800' },

  modalRoot: { flex: 1, justifyContent: 'flex-end' },
  modalBackdrop: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: colors.overlay,
  },
  sheet: {
    maxHeight: '88%',
    backgroundColor: colors.surface,
    borderTopLeftRadius: radius.xxl,
    borderTopRightRadius: radius.xxl,
    borderTopWidth: 1,
    borderColor: colors.borderStrong,
    paddingHorizontal: 20,
    paddingTop: 10,
  },
  sheetHandle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.borderStrong,
    alignSelf: 'center',
    marginBottom: 14,
  },
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  sheetTitle: { color: colors.text, fontSize: 20, fontWeight: '800', letterSpacing: -0.3 },
  sheetSubtitle: { color: colors.muted, fontSize: 12, marginTop: 3 },
  sheetClose: {
    width: 34,
    height: 34,
    borderRadius: 11,
    backgroundColor: colors.surfaceAlt,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
