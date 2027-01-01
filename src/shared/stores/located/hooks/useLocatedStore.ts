import { create } from 'zustand';
import { type LocatedState } from '../types';

export const useLocatedStore = create<LocatedState>(() => ({ located: null }));
