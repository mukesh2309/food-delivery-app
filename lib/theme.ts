import { StyleSheet } from 'react-native';

export const Colors = {
  primary: '#F97316',
  primaryLight: '#FB923C',
  primaryDark: '#EA580C',
  primarySoft: '#FFF7ED',
  canvas: '#F8FAFC',
  card: '#FFFFFF',
  surface: '#F1F5F9',
  text: '#0F172A',
  muted: '#64748B',
  border: '#E2E8F0',
  success: '#067647',
  successSoft: '#ECFDF3',
  error: '#B42318',
  errorSoft: '#FEF3F2',
  placeholder: '#E2E8F0',
} as const;

export const Gradients = {
  brand: ['#FF8A00', '#F97316', '#EA580C'] as const,
  promo: ['#EA580C', '#F97316', '#FF8A00'] as const,
  imageScrim: ['transparent', 'rgba(15, 23, 42, 0.78)'] as const,
  softWarm: ['#FFF7ED', '#FFEDD5'] as const,
};

export const Shadows = StyleSheet.create({
  card: {
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.045,
    shadowRadius: 10,
    elevation: 2,
  },
  subtle: {
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 1,
  },
  brand: {
    shadowColor: '#F97316',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.24,
    shadowRadius: 12,
    elevation: 4,
  },
});
