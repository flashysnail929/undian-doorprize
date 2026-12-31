import type {
  DoorprizeConfig,
  DoorprizeWinner,
  ShuffleState,
} from "@/models/doorprize";
import { create } from "zustand";
import { persist } from "zustand/middleware";

interface DoorprizeState {
  shuffleState: ShuffleState;
  config: DoorprizeConfig;
  winners: DoorprizeWinner[];

  actions: DoorprizeActions;
}

interface DoorprizeActions {
  setShuffleState: (state: ShuffleState) => void;
  setConfig: (config: DoorprizeConfig) => void;
  setWinner: (winner: DoorprizeWinner) => void;
  removeWinner: (numSelected: number) => void;
  reset: () => void;
}

export const useDoorprizeStore = create<DoorprizeState>()(
  persist(
    (set) => ({
      shuffleState: "idle",
      config: {
        num_start: 0,
        num_end: 100,
        current_prize: "doorprize",
        show_history: true,
      },
      winners: [],

      actions: {
        setShuffleState(shuffleState) {
          set({ shuffleState });
        },
        setConfig(config) {
          set({ config });
        },
        setWinner(winner) {
          set((state) => ({
            winners: [...state.winners, winner],
          }));
        },
        removeWinner(numSelected) {
          set((state) => ({
            winners: state.winners.filter(
              (winner) => winner.num_selected !== numSelected,
            ),
          }));
        },
        reset() {
          set({
            config: {
              num_start: 0,
              num_end: 100,
              current_prize: "doorprize",
              show_history: true,
            },
            winners: [],
          });
        },
      },
    }),
    {
      name: "doorprize-config",
      partialize: ({ config, winners }) => ({ config, winners }),
      merge: (persistedState, currentState) => {
        const persisted = persistedState as
          | Partial<DoorprizeState>
          | undefined;

        return {
          ...currentState,
          ...persisted,
          config: { ...currentState.config, ...persisted?.config },
          shuffleState: "idle",
        };
      },
    },
  ),
);

export const useShuffleState = () =>
  useDoorprizeStore((state) => state.shuffleState);
export const useConfig = () => useDoorprizeStore((state) => state.config);
export const useWinners = () => useDoorprizeStore((state) => state.winners);
export const useActions = () => useDoorprizeStore((state) => state.actions);
