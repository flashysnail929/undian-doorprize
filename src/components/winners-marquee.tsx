import type { CSSProperties } from "react";
import { Marquee } from "./animations/marquee";
import type { DoorprizeWinner } from "@/models/doorprize";
import { Card } from "./ui/card";
import { useWinners } from "@/stores/doorprize-store";

const timeFormat = new Intl.DateTimeFormat("id-ID", {
  hour: "2-digit",
  minute: "2-digit",
});

function WinnerTile({ winner }: { winner: DoorprizeWinner }) {
  const date = new Date(winner.selected_at);

  return (
    <Card className="flex-row items-center gap-[0.4em] overflow-visible rounded-lg py-[0.15em] pr-[0.5em] pl-[0.15em] text-[length:1em] leading-tight ring-0">
      <span className="min-w-[2.4em] rounded-md border-2 border-border bg-primary px-[0.3em] text-center tabular-nums text-primary-foreground">
        {winner.num_selected}
      </span>

      <div className="flex flex-col items-start">
        <span className="text-[0.65em]">{winner.prize ?? "Doorprize"}</span>
        <time
          dateTime={date.toISOString()}
          className="text-[0.45em] font-medium text-muted-foreground"
        >
          {timeFormat.format(date)}
        </time>
      </div>

      {/* <Badge
        className={cn(
          "h-auto border-2 border-border px-[0.6em] py-[0.15em] text-[0.45em] font-bold",
          winner.is_claimed
            ? "bg-muted text-muted-foreground"
            : "bg-accent text-accent-foreground",
        )}
      >
        {winner.is_claimed ? "Sudah diambil" : "Belum diambil"}
      </Badge> */}
    </Card>
  );
}

export default function WinnersMarquee() {
  const winners = useWinners();
  const claimed = winners.filter((item) => item.is_claimed);

  if (claimed.length === 0) {
    return <p className="w-full text-center">Belum ada pemenang</p>;
  }

  return (
    <div className="relative flex min-w-0 flex-1 items-center self-stretch overflow-hidden">
      <Marquee
        // pauseOnHover
        className="w-full"
        style={{ "--duration": "36s" } as CSSProperties}
      >
        {claimed.map((item) => (
          <WinnerTile key={item.num_selected} winner={item} />
        ))}
      </Marquee>

      <div className="pointer-events-none absolute inset-y-0 left-0 w-1/12 bg-linear-to-r from-secondary" />
      <div className="pointer-events-none absolute inset-y-0 right-0 w-1/12 bg-linear-to-l from-secondary" />
    </div>
  );
}
