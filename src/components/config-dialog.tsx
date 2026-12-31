import { ConfigSchema, type ConfigSchemaType } from "@/schemas/config-schema";
import { Button } from "./ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "./ui/dialog";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Field, FieldError, FieldGroup, FieldLabel } from "./ui/field";
import { Input } from "./ui/input";
import { useActions, useConfig } from "@/stores/doorprize-store";
import { Switch } from "./ui/switch";

type ConfigDialogProps = {
  open: boolean;
  setOpen: React.Dispatch<React.SetStateAction<boolean>>;
};

export default function ConfigDialog({ open, setOpen }: ConfigDialogProps) {
  const config = useConfig();
  const { setConfig, reset } = useActions();

  const form = useForm<ConfigSchemaType>({
    resolver: zodResolver(ConfigSchema),
    defaultValues: {
      start: config.num_start,
      end: config.num_end,
      prize: config.current_prize,
      show_history: config.show_history,
    },
  });

  const handleSubmit = (values: ConfigSchemaType) => {    
    setConfig({
      num_start: values.start,
      num_end: values.end,
      current_prize: values.prize,
      show_history: values.show_history,
    });

    setOpen(false)
  };

  const handleReset = () => {
    reset()
    setOpen(false)
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Doorprize Config</DialogTitle>
          <DialogDescription></DialogDescription>
        </DialogHeader>

        <form onSubmit={form.handleSubmit(handleSubmit)} onReset={handleReset}>
          <FieldGroup>
            <div className="grid grid-cols-2 gap-3">
              <Controller
                control={form.control}
                name="start"
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor="num-start">Start Number</FieldLabel>
                    <Input
                      id="num-start"
                      type="number"
                      step="1"
                      aria-invalid={fieldState.invalid}
                      placeholder="e.g. 0"
                      autoComplete="off"
                      {...field}
                      onChange={(event) =>
                        field.onChange(event.target.valueAsNumber)
                      }
                    />
                    {fieldState.invalid && (
                      <FieldError errors={[fieldState.error]} />
                    )}
                  </Field>
                )}
              />
              <Controller
                control={form.control}
                name="end"
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor="num-end">Last Number</FieldLabel>
                    <Input
                      id="num-end"
                      type="number"
                      step="1"
                      aria-invalid={fieldState.invalid}
                      placeholder="e.g. 100"
                      autoComplete="off"
                      {...field}
                      onChange={(event) =>
                        field.onChange(event.target.valueAsNumber)
                      }
                    />
                    {fieldState.invalid && (
                      <FieldError errors={[fieldState.error]} />
                    )}
                  </Field>
                )}
              />
            </div>
            <Controller
              control={form.control}
              name="prize"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="curr-prize">Prize</FieldLabel>
                  <Input
                    id="curr-prize"
                    aria-invalid={fieldState.invalid}
                    placeholder="e.g. Sepeda Listrik"
                    autoComplete="off"
                    {...field}
                  />
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />

            <Controller
              control={form.control}
              name="show_history"
              render={({ field, fieldState }) => (
                <Field
                  data-invalid={fieldState.invalid}
                  orientation="horizontal"
                >
                  <FieldLabel htmlFor="show-history">
                    Show Winner History
                  </FieldLabel>
                  <Switch
                    id="show-history"
                    name={field.name}
                    checked={field.value}
                    onCheckedChange={field.onChange}
                    aria-invalid={fieldState.invalid}
                  />
                </Field>
              )}
            />
          </FieldGroup>

          <DialogFooter className="mt-6 sm:justify-between">
            <Button variant="destructive" type="reset">
              Reset All
            </Button>
            <div className="flex flex-row gap-2">
              <DialogClose
                render={
                  <Button variant="outline" type="button">
                    Cancel
                  </Button>
                }
              />
              <Button type="submit">Save</Button>
            </div>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
