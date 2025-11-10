import { create } from 'zustand';

export type OptionLeg = {
  id: string;
  type: 'call' | 'put';
  strike: number;
  action: 'buy' | 'sell';
  quantity: number;
};

export type Indicator = 'RSI' | 'MACD' | 'EMA' | 'SMA';

type StoreState = {
  strategy: {
    name: string;
    legs: OptionLeg[];
    indicators: Indicator[];
  };
  backtestResults: {
    sharpe: number;
    cagr: number;
    winRate: number;
    maxDrawdown: number;
  } | null;
  addLeg: (leg: OptionLeg) => void;
  removeLeg: (id: string) => void;
  toggleIndicator: (indicator: Indicator) => void;
  setBacktestResults: (results: StoreState['backtestResults']) => void;
  resetStrategy: () => void;
};

export const useStore = create<StoreState>((set) => ({
  strategy: {
    name: 'Untitled Strategy',
    legs: [],
    indicators: ['RSI'],
  },
  backtestResults: null,
  addLeg: (leg) =>
    set((state) => ({
      strategy: {
        ...state.strategy,
        legs: [...state.strategy.legs, leg],
      },
    })),
  removeLeg: (id) =>
    set((state) => ({
      strategy: {
        ...state.strategy,
        legs: state.strategy.legs.filter((leg) => leg.id !== id),
      },
    })),
  toggleIndicator: (indicator) =>
    set((state) => ({
      strategy: {
        ...state.strategy,
        indicators: state.strategy.indicators.includes(indicator)
          ? state.strategy.indicators.filter((i) => i !== indicator)
          : [...state.strategy.indicators, indicator],
      },
    })),
  setBacktestResults: (results) => set({ backtestResults: results }),
  resetStrategy: () =>
    set({
      strategy: {
        name: 'Untitled Strategy',
        legs: [],
        indicators: ['RSI'],
      },
      backtestResults: null,
    }),
}));
