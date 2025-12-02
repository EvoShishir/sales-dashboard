"use client";

import { useState } from "react";
import { DateRange } from "react-day-picker";
import { format } from "date-fns";
import { LogOut } from "lucide-react";
import { useSales } from "@/lib/hooks/useSales";
import { SalesFilters } from "@/components/sales-filters";
import { SalesChart } from "@/components/sales-chart";
import { SalesTable } from "@/components/sales-table";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/components/auth-provider";

export default function DashboardPage() {
  const { logout } = useAuth();

  // Filter states
  const [dateRange, setDateRange] = useState<DateRange | undefined>();
  const [priceMin, setPriceMin] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");

  // Sorting and pagination states
  const [sortBy, setSortBy] = useState<"date" | "price">("date");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");
  const [paginationToken, setPaginationToken] = useState<{
    before?: string;
    after?: string;
  }>({});

  // Build filters object
  const filters = {
    startDate: dateRange?.from
      ? format(dateRange.from, "yyyy-MM-dd")
      : undefined,
    endDate: dateRange?.to ? format(dateRange.to, "yyyy-MM-dd") : undefined,
    priceMin: priceMin || undefined,
    email: email || undefined,
    phone: phone || undefined,
    sortBy,
    sortOrder,
    ...paginationToken,
  };

  // Fetch sales data
  const { data, isLoading, error } = useSales(filters);

  // Handle sorting
  const handleSort = (field: "date" | "price") => {
    if (sortBy === field) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortBy(field);
      setSortOrder("asc");
    }
    // Reset pagination when sorting changes
    setPaginationToken({});
  };

  // Handle pagination
  const handleNext = () => {
    if (data?.pagination.after) {
      setPaginationToken({ after: data.pagination.after });
    }
  };

  const handlePrevious = () => {
    if (data?.pagination.before) {
      setPaginationToken({ before: data.pagination.before });
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="p-4 container mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div className="space-y-2">
            <h1 className="text-4xl font-bold tracking-tight">
              Sales Dashboard
            </h1>
            <p className="text-muted-foreground">
              Track and analyze your sales performance
            </p>
          </div>
          <Button variant="destructive" onClick={logout}>
            <LogOut className="mr-2 h-4 w-4" />
            Logout
          </Button>
        </div>

        {/* Filters */}
        <SalesFilters
          dateRange={dateRange}
          onDateRangeChange={(range) => {
            setDateRange(range);
            setPaginationToken({});
          }}
          priceMin={priceMin}
          onPriceMinChange={(value) => {
            setPriceMin(value);
            setPaginationToken({});
          }}
          email={email}
          onEmailChange={(value) => {
            setEmail(value);
            setPaginationToken({});
          }}
          phone={phone}
          onPhoneChange={(value) => {
            setPhone(value);
            setPaginationToken({});
          }}
        />

        {/* Loading and Error States */}
        {isLoading && (
          <Card>
            <CardContent className="py-12">
              <div className="text-center text-muted-foreground">
                Loading sales data...
              </div>
            </CardContent>
          </Card>
        )}

        {error && (
          <Card>
            <CardContent className="py-12">
              <div className="text-center text-destructive">
                Error loading sales data. Please try again.
              </div>
            </CardContent>
          </Card>
        )}

        {/* Chart */}
        {!isLoading && !error && data && (
          <>
            <SalesChart data={data.results.TotalSales} />

            {/* Table */}
            <SalesTable
              data={data.results.Sales}
              sortBy={sortBy}
              sortOrder={sortOrder}
              onSort={handleSort}
              onPrevious={handlePrevious}
              onNext={handleNext}
              hasPrevious={!!data.pagination.before}
              hasNext={!!data.pagination.after}
            />
          </>
        )}
      </div>
    </div>
  );
}
