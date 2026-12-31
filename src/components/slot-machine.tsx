import { randomNumberInRange } from "@/utils/random-digit";
import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { Card } from "./ui/card";
import { cn } from "@/lib/utils";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import {
  useActions,
  useConfig,
  useShuffleState,
  useWinners,
} from "@/stores/doorprize-store";
import { Apple, Banana, Cherry, Gem, Grape } from "lucide-react";
import Confetti from "react-confetti";
import { createPortal } from "react-dom";

type SlotMachineProps = {
  digits?: number;
  /** Isi jika nomor pemenang berasal dari daftar peserta atau server */
  getWinningNumber?: () => string;
  onResult?: (winningNumber: string) => void;
};

const NUMBERS = ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9"];
const IDLE_ICONS = [Apple, Banana, Gem, Grape, Cherry];
const STOP_INTERVAL_MS = 700;

export default function SlotMachine({
  digits = 5,
  getWinningNumber,
  onResult,
}: SlotMachineProps) {
  const config = useConfig();
  const winners = useWinners();
  const status = useShuffleState();
  const displayDigits = Math.max(digits, String(config.num_end).length);
  //   const [status, setStatus] = useState<ShuffleState>("idle");
  const [winner, setWinner] = useState("");
  const [stoppedCount, setStoppedCount] = useState(0);
  const [selectionError, setSelectionError] = useState("");
  const {
    setConfig,
    setWinner: saveWinner,
    setShuffleState: setStatus,
  } = useActions();

  useEffect(() => {
    if (status !== "stopping" || stoppedCount >= displayDigits) return;
    const timer = setTimeout(
      () => setStoppedCount((count) => count + 1),
      stoppedCount === 0 ? 200 : STOP_INTERVAL_MS,
    );
    return () => clearTimeout(timer);
  }, [status, stoppedCount, displayDigits]);

  function start() {
    setWinner("");
    setStoppedCount(0);
    setSelectionError("");
    setStatus("spinning");
  }

  function stop() {
    try {
      const number =
        getWinningNumber?.() ??
        String(
          randomNumberInRange(
            config.num_start,
            config.num_end,
            winners.map(({ num_selected }) => num_selected),
          ),
        );
      setWinner(number.padStart(displayDigits, "0"));
      setStatus("stopping");
    } catch (error) {
      setSelectionError(
        error instanceof Error
          ? error.message
          : "Nomor pemenang gagal dipilih.",
      );
      setStatus("idle");
    }
  }

  function handleLanded(index: number) {
    if (status !== "stopping" || index !== displayDigits - 1) return;
    setStatus("result");
    // saveWinner({
    //   num_selected: Number(winner),
    //   prize: config.current_prize,
    //   is_claimed: false,
    //   selected_at: new Date(),
    // });
    onResult?.(winner);
  }

  function handleSubmit(is_claimed: boolean) {
    if (status !== "result") return;
    saveWinner({
      num_selected: Number(winner),
      prize: config.current_prize,
      is_claimed,
      selected_at: new Date(),
    });
    onResult?.(winner);
    setStatus("idle");
  }

  return (
    <div className="flex w-full flex-col items-center gap-[3vh]">
      <Input
        aria-label="Prize"
        value={config.current_prize}
        onChange={(event) =>
          setConfig({ ...config, current_prize: event.currentTarget.value })
        }
        disabled={status !== "idle"}
        className="h-auto w-full cursor-text rounded-none border-0! bg-transparent px-0 py-0 text-[0.7em] leading-tight uppercase shadow-none! [text-align:inherit] focus-visible:outline-none! focus-visible:ring-0 md:text-[0.7em] dark:bg-transparent disabled:cursor-default disabled:bg-transparent disabled:opacity-100 disabled:[-webkit-text-fill-color:currentColor] dark:disabled:bg-transparent"
      />

      {status === "result" && <ResultConfetti />}

      {/* Slot machine */}
      <div aria-hidden className="flex justify-center gap-[0.15em]">
        {status === "idle" && displayDigits !== 5 ? (
          <ReelFrame className="w-auto px-[0.4em]">
            <Cell>START</Cell>
          </ReelFrame>
        ) : (
          Array.from({ length: displayDigits }, (_, index) => (
            <ReelFrame
              key={index}
              className={cn(
                status === "result" && "bg-accent-2 text-accent-foreground",
              )}
            >
              {status === "idle" ? (
                <Cell>
                  <IdleCell index={index} />
                </Cell>
              ) : status === "spinning" ||
                (status === "stopping" && index >= stoppedCount) ? (
                <SpinningStrip offset={index * 3} />
              ) : (
                <LandingStrip
                  target={winner[index]}
                  onLanded={() => handleLanded(index)}
                />
              )}
            </ReelFrame>
          ))
        )}
      </div>

      <p className="sr-only" aria-live="polite">
        {status === "result" ? `Nomor pemenang ${winner}` : ""}
      </p>
      {selectionError && (
        <p role="alert" className="text-sm font-medium text-destructive">
          {selectionError}
        </p>
      )}

      {/* Button */}
      {status === "result" ? (
        <div className="flex flex-row gap-3">
          <Button variant={"outline"} onClick={start}>
            Undi Lagi
          </Button>
          <Button variant={"destructive"} onClick={() => handleSubmit(false)}>
            Hangus
          </Button>
          <Button onClick={() => handleSubmit(true)}>Diterima</Button>
        </div>
      ) : (
        <Button
          onClick={status === "spinning" ? stop : start}
          disabled={
            status === "stopping" ||
            (status === "idle" && !config.current_prize?.trim())
          }
          className={cn(
            "h-auto min-w-[6.5em] px-[1em] py-[0.4em] text-[0.4em]",
            status === "spinning" &&
              "bg-accent text-accent-foreground hover:bg-accent/90",
          )}
        >
          {status === "idle" && "Shuffle Now"}
          {status === "spinning" && "Stop"}
          {status === "stopping" && "Picking Winner…"}
          {/* {status === "result" && "Undi lagi"} */}
        </Button>
      )}
    </div>
  );
}

function ReelFrame({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return (
    // Ukuran font ada di pembungkus agar satuan em pada Card konsisten
    <div className="text-[1.5em] leading-none">
      <Card
        className={cn(
          "block h-[calc(1.3em+4px)] w-[0.95em] gap-0 overflow-hidden rounded-lg bg-background p-0 text-[1em] ring-0",
          className,
        )}
      >
        {children}
      </Card>
    </div>
  );
}

function IdleCell({ index }: { index: number }) {
  const Fruit = IDLE_ICONS[index % IDLE_ICONS.length];
  return <Fruit aria-hidden className="size-[1em]" strokeWidth={2.5} />;
}

function Cell({ children }: { children: React.ReactNode }) {
  return (
    <span className="flex h-[1.3em] items-center justify-center tabular-nums">
      {children}
    </span>
  );
}

function SpinningStrip({ offset }: { offset: number }) {
  const reduceMotion = useReducedMotion();
  if (reduceMotion) return <Cell>?</Cell>;

  // Angka pertama diulang di akhir supaya putarannya mulus
  const strip = [...NUMBERS, NUMBERS[0]].map(
    (_, i) => NUMBERS[(i + offset) % 10],
  );

  return (
    <motion.div
      className="blur-[1px]"
      initial={{ y: `-${(10 / 11) * 100}%` }}
      animate={{ y: "0%" }}
      transition={{ duration: 0.5, ease: "linear", repeat: Infinity }}
    >
      {strip.map((n, i) => (
        <Cell key={i}>{n}</Cell>
      ))}
    </motion.div>
  );
}

function LandingStrip({
  target,
  onLanded,
}: {
  target: string;
  onLanded: () => void;
}) {
  const reduceMotion = useReducedMotion();
  // [angka di atas target, target, ...angka yang dilewati]
  const strip = [String((Number(target) + 1) % 10), target, ...NUMBERS];
  const step = 100 / strip.length;

  return (
    <motion.div
      initial={{ y: `-${(strip.length - 1) * step}%` }}
      animate={{ y: `-${step}%` }}
      transition={{
        duration: reduceMotion ? 0 : 0.9,
        ease: [0.2, 0.8, 0.3, 1.08], // melambat lalu sedikit memantul
      }}
      onAnimationComplete={onLanded}
    >
      {strip.map((n, i) => (
        <Cell key={i}>{n}</Cell>
      ))}
    </motion.div>
  );
}

function ResultConfetti() {
  return createPortal(
    <Confetti
      width={window.innerWidth}
      height={window.innerHeight}
      recycle={false}
      numberOfPieces={750}
      //   colors={CONFETTI_COLORS}
      style={{ position: "fixed", inset: 0, zIndex: 50, pointerEvents: "none" }}
    />,
    document.body,
  );
}
