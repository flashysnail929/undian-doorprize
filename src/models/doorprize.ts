export type ShuffleState = "idle" | "spinning" | "stopping" | "result";

export interface DoorprizeConfig {
  num_start: number;
  num_end: number;
  current_prize: string;
  show_history: boolean;
}

export interface DoorprizeWinner {
  num_selected: number;
  prize?: string;
  is_claimed: boolean;
  selected_at: Date;
}
