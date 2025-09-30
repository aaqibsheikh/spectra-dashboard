"use client";
import { create } from 'zustand';

type ErrorState = {
  lastHttpStatus: number | null;
  setLastHttpStatus: (s: number | null) => void;
};

export const useErrorState = create<ErrorState>((set) => ({
  lastHttpStatus: null,
  setLastHttpStatus: (s) => set({ lastHttpStatus: s }),
}));

export function setLastHttpStatus(s: number | null) {
  useErrorState.getState().setLastHttpStatus(s);
}

