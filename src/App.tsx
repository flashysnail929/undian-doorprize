import { useState } from "react";
import agathaLogo from "./assets/logo_Agatha.png";
import ConfigDialog from "./components/config-dialog";
import SlotMachine from "./components/slot-machine";
import {
  useConfig,
  useShuffleState,
  useWinners,
} from "./stores/doorprize-store";
import WinnersMarquee from "./components/winners-marquee";
import { Button } from "./components/ui/button";
import { FileClock } from "lucide-react";
import HistoryDrawer from "./components/history-drawer";

export default function App() {
  const state = useShuffleState();
  const config = useConfig();
  const winners = useWinners();
  const [openConfig, setOpenConfig] = useState(false);
  const [openHistory, setOpenHistory] = useState(false);

  return (
    <div className="flex h-dvh flex-col overflow-hidden">
      <main className="flex min-h-0 flex-1 bg-background text-foreground">
        <div className="mx-auto flex w-full max-w-[1800px] flex-col gap-[3vh] px-[4vw] py-[3vh]">
          <header
            className="flex shrink-0 w-fit mx-auto flex-col items-center gap-[1.5vh] text-center"
            onClick={() => {
              if (state === "idle") setOpenConfig(true);
            }}
          >
            <h1 className="rounded-xl border-4 border-border bg-primary px-[3vw] py-[1vh] font-heading text-[clamp(2.5rem,min(6vw,10vh),7rem)] font-bold leading-none text-primary-foreground shadow-lg">
              Doorprize
            </h1>
            <p className="text-[clamp(1.125rem,min(2vw,3.5vh),2.25rem)] font-medium">
              Who Will Be the Lucky Winner?
            </p>
          </header>

          {/* Last Winner - Marquee Horizontal */}
          {config.show_history && winners.length >= 3 && (
            <div>
              <div className="flex flex-row gap-3 mb-2 items-center">
                <h2 className="text-[clamp(0.875rem,min(1.5vw,2.5vh),1.5rem)] font-medium">
                  Last Winners
                </h2>
                <Button
                  size={"icon-xs"}
                  variant={"ghost"}
                  onClick={() => {
                    if (state === "idle" || state === "result") setOpenHistory(true);
                  }}
                >
                  <FileClock />
                </Button>
              </div>
              <section
                aria-label="Pemenang terakhir"
                className="flex min-h-[10vh] shrink-0 items-center overflow-hidden whitespace-nowrap rounded-lg border-4 border-border bg-secondary text-[clamp(1.5rem,min(2.5vw,4.5vh),3rem)] font-bold text-secondary-foreground shadow-md"
              >
                <WinnersMarquee />
              </section>
            </div>
          )}

          {/* Slot Machine */}
          <section
            aria-label="Slot machine"
            className="flex min-h-0 flex-1 flex-col items-center justify-center gap-[3vh] rounded-2xl border-4 border-border bg-card p-[2vw] text-center text-[clamp(2rem,min(5vw,9vh),6rem)] font-bold text-card-foreground shadow-xl"
          >
            <SlotMachine prize={config.current_prize} />
          </section>
        </div>
      </main>

      <footer className="flex flex-wrap items-center justify-center gap-x-3 gap-y-2 border-t border-brand-navy/10 bg-brand-cream px-5 py-5 text-sm text-brand-navy">
        <span className="font-medium text-brand-navy/70">Designed by</span>
        <img
          src={agathaLogo}
          alt="Agatha-kreasindo.id"
          className="h-8 w-auto max-w-36 rounded-sm object-contain"
        />
        <span
          aria-hidden="true"
          className="hidden h-4 w-px bg-brand-orange/50 sm:block"
        />
        <span className="font-bold tracking-wide text-brand-navy">© 2026</span>
      </footer>

      {openConfig && <ConfigDialog open={openConfig} setOpen={setOpenConfig} />}
      {openHistory && (
        <HistoryDrawer open={openHistory} setOpen={setOpenHistory} />
      )}
    </div>
  );
}
