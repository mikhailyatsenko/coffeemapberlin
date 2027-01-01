import { create } from 'zustand';
import { type PendingDeletionsState } from '../types';

export const usePendingDeletionsStore = create<PendingDeletionsState>(() => ({ deletions: [] }));
