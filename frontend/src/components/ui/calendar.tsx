"use client";

import * as React from "react";
import { DayPicker } from "react-day-picker";
import { ChevronLeft, ChevronRight } from "lucide-react";

import { cn } from "@/lib/utils";

export type CalendarProps = React.ComponentProps<typeof DayPicker>;

export function Calendar({
  className,
  classNames,
  showOutsideDays = true,
  ...props
}: CalendarProps) {
  return (
    <DayPicker
      showOutsideDays={showOutsideDays}
      className={cn("rounded-2xl border border-clay/60 bg-white p-4 shadow-sm dark:border-charcoal/70 dark:bg-charcoal/80", className)}
      classNames={{
        months: "flex flex-col gap-4",
        month: "space-y-4",
        caption: "flex justify-center pt-1 relative items-center",
        caption_label: "text-sm font-semibold text-ink dark:text-sand",
        nav: "space-x-1 flex items-center",
        nav_button:
          "h-7 w-7 rounded-md border border-clay/60 bg-white text-ink transition hover:bg-clay/40 dark:border-charcoal/70 dark:bg-charcoal dark:text-sand dark:hover:bg-charcoal/60",
        nav_button_previous: "absolute left-1",
        nav_button_next: "absolute right-1",
        table: "w-full border-collapse space-y-1",
        head_row: "flex",
        head_cell:
          "text-[0.75rem] uppercase tracking-[0.2em] text-charcoal/70 dark:text-sand/60 w-9 font-normal",
        row: "flex w-full mt-2",
        cell: "h-9 w-9 text-center text-sm p-0 relative",
        day:
          "h-9 w-9 rounded-md p-0 text-sm font-medium text-ink transition hover:bg-clay/40 dark:text-sand dark:hover:bg-charcoal/60",
        day_selected:
          "bg-ink text-sand hover:bg-ink/90 dark:bg-sand dark:text-ink dark:hover:bg-sand/90",
        day_today: "bg-accent/20 text-ink dark:bg-accent/30",
        day_outside: "text-charcoal/40 opacity-50 dark:text-sand/40",
        day_disabled: "text-charcoal/30 opacity-50 dark:text-sand/30",
        day_hidden: "invisible",
        ...classNames,
      }}
      components={{
        IconLeft: () => <ChevronLeft className="h-4 w-4" />,
        IconRight: () => <ChevronRight className="h-4 w-4" />,
      }}
      {...props}
    />
  );
}
