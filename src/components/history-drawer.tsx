import { useActions, useWinners } from "@/stores/doorprize-store";
import { Button } from "./ui/button";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from "./ui/drawer";
import { Check, X } from "lucide-react";
import { CSVLink } from "react-csv";

type HistoryDrawerProps = {
  open: boolean;
  setOpen: React.Dispatch<React.SetStateAction<boolean>>;
};

export default function HistoryDrawer({ open, setOpen }: HistoryDrawerProps) {
  const winners = useWinners();
  const claimed = winners.filter((w) => w.is_claimed).length;

  const { removeWinner } = useActions();

  const headers = [
    { label: "Winner Number", key: "num_selected" },
    { label: "Prize", key: "prize" },
    { label: "Prize Claimed", key: "is_claimed" },
    { label: "Drawn At", key: "drawn_at" },
  ];

  const data = winners.map((winner) => ({
    num_selected: winner.num_selected,
    prize: winner.prize ? winner.prize : null,
    is_claimed: winner.is_claimed ? "Claimed" : "Not Claimed",
    drawn_at: winner.selected_at,
  }));

  return (
    <Drawer open={open} onOpenChange={setOpen} swipeDirection="right">
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>History</DrawerTitle>
          <DrawerDescription></DrawerDescription>
        </DrawerHeader>

        <div className="flex-1 scroll-fade overflow-y-auto p-4">
          {winners.length === 0 ? (
            <p className="rounded-lg border-2 border-dashed p-6 text-center text-muted-foreground">
              Belum ada pemenang.
            </p>
          ) : (
            <>
              <p className="mb-3 text-sm font-medium text-muted-foreground">
                {claimed} dari {winners.length} hadiah sudah diklaim
              </p>

              {/* pr-1 pb-1 memberi ruang untuk bayangan */}
              <ul className="space-y-3 pr-1 pb-1">
                {winners.map((winner) => (
                  <li
                    key={winner.num_selected}
                    className="flex items-center gap-3 rounded-lg border-2 bg-card p-3 text-card-foreground shadow-sm"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-bold">
                        {winner.num_selected}
                      </p>
                      {winner.prize && (
                        <p className="truncate text-sm text-muted-foreground">
                          {winner.prize}
                        </p>
                      )}
                    </div>

                    <span
                      className={`inline-flex shrink-0 items-center gap-1 rounded-md border-2 px-2 py-1 text-xs font-bold ${
                        winner.is_claimed
                          ? "bg-secondary text-secondary-foreground"
                          : "bg-destructive/20 text-destructive"
                      }`}
                    >
                      {winner.is_claimed ? (
                        <Check className="size-3.5" aria-hidden />
                      ) : (
                        <X className="size-3.5" aria-hidden />
                      )}
                      {winner.is_claimed ? "Diklaim" : "Hangus"}
                    </span>

                    <Button
                      size={"icon-xs"}
                      variant={"destructive"}
                      onClick={() => removeWinner(winner.num_selected)}
                    >
                      <X />
                    </Button>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>

        <DrawerFooter>
          {/* <Button>Export CSV</Button> */}
          <CSVLink
            data={data}
            headers={headers}
            filename="doorprize-winners.csv"
            className="inline-flex"
          >
            <Button className="w-full">Export CSV</Button>
          </CSVLink>
          <DrawerClose render={<Button variant={"outline"}>Close</Button>} />
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}
