"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { DateRangePicker } from "./date-range-picker";
import { DatePicker } from "./date-picker";
import { DateRange } from "react-day-picker";
import { Button } from "@/components/ui/button";

interface SalesFiltersProps {
  dateRange: DateRange | undefined;
  onDateRangeChange: (range: DateRange | undefined) => void;
  priceMin: string;
  onPriceMinChange: (value: string) => void;
  email: string;
  onEmailChange: (value: string) => void;
  phone: string;
  onPhoneChange: (value: string) => void;
}

export function SalesFilters({
  dateRange,
  onDateRangeChange,
  priceMin,
  onPriceMinChange,
  email,
  onEmailChange,
  phone,
  onPhoneChange,
}: SalesFiltersProps) {
  const [dateMode, setDateMode] = useState<"range" | "single">("range");
  const [singleDate, setSingleDate] = useState<Date | undefined>();

  const handleSingleDateChange = (date: Date | undefined) => {
    setSingleDate(date);
    if (date) {
      // Set both from and to to the same date
      onDateRangeChange({ from: date, to: date });
    } else {
      onDateRangeChange(undefined);
    }
  };

  const handleDateModeChange = (mode: "range" | "single") => {
    setDateMode(mode);
    // Clear dates when switching modes
    setSingleDate(undefined);
    onDateRangeChange(undefined);
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 p-4 bg-card rounded-lg border">
      <div>
        <div className="flex items-center justify-between">
          <Label>Date Filter</Label>
          <div className="flex gap-2 mb-2">
            <Button
              type="button"
              variant={dateMode === "range" ? "default" : "outline"}
              size="sm"
              onClick={() => handleDateModeChange("range")}
              className="flex-1"
            >
              Range
            </Button>
            <Button
              type="button"
              variant={dateMode === "single" ? "default" : "outline"}
              size="sm"
              onClick={() => handleDateModeChange("single")}
              className="flex-1"
            >
              Single
            </Button>
          </div>
        </div>
        {dateMode === "range" ? (
          <DateRangePicker date={dateRange} onDateChange={onDateRangeChange} />
        ) : (
          <DatePicker date={singleDate} onDateChange={handleSingleDateChange} />
        )}
      </div>

      <div className="space-y-2 flex flex-col justify-end">
        <Label htmlFor="price-min">Minimum Price</Label>
        <Input
          id="price-min"
          type="number"
          placeholder="Min price"
          value={priceMin}
          onChange={(e) => onPriceMinChange(e.target.value)}
        />
      </div>

      <div className="space-y-2 flex flex-col justify-end">
        <Label htmlFor="email">Customer Email</Label>
        <Input
          id="email"
          type="email"
          placeholder="customer@example.com"
          value={email}
          onChange={(e) => onEmailChange(e.target.value)}
        />
      </div>

      <div className="space-y-2 flex flex-col justify-end">
        <Label htmlFor="phone">Phone Number</Label>
        <Input
          id="phone"
          type="tel"
          placeholder="+1234567890"
          value={phone}
          onChange={(e) => onPhoneChange(e.target.value)}
        />
      </div>
    </div>
  );
}
