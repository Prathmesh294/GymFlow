import { Member } from '../types';

export function todayKey(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function calculateMemberStatus(member: Member): Member['status'] {
  if (member.status === 'cancelled' || member.status === 'frozen') return member.status;
  const today = new Date(`${todayKey()}T00:00:00`);
  const end = new Date(`${member.endDate}T00:00:00`);
  if (end < today) return 'expired';
  const diffDays = Math.ceil((end.getTime() - today.getTime()) / 86400000);
  if (diffDays <= 7) return 'expiring';
  return 'active';
}

export function addMonths(dateKey: string, months: number) {
  const date = new Date(`${dateKey}T12:00:00`);
  date.setMonth(date.getMonth() + months);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

export function formatCurrency(amount: number) {
  return `₹${amount.toLocaleString('en-IN')}`;
}

export function formatDateShort(dateKey: string) {
  if (!dateKey) return '—';
  const date = new Date(`${dateKey}T12:00:00`);
  if (Number.isNaN(date.getTime())) return dateKey;
  return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

export function formatDateTiny(dateKey: string) {
  if (!dateKey) return '—';
  const date = new Date(`${dateKey}T12:00:00`);
  if (Number.isNaN(date.getTime())) return dateKey;
  return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
}

export function daysUntil(dateKey: string) {
  const today = new Date(`${todayKey()}T00:00:00`);
  const end = new Date(`${dateKey}T00:00:00`);
  if (Number.isNaN(end.getTime())) return 0;
  return Math.ceil((end.getTime() - today.getTime()) / 86400000);
}

export function getInitials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'GF';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function makeId(prefix = '') {
  const id = `${Date.now()}-${Math.floor(Math.random() * 10000)}`;
  return prefix ? `${prefix}-${id}` : id;
}
