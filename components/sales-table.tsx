"use client";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Sale } from "@/lib/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowUpDown, ChevronLeft, ChevronRight } from "lucide-react";
import { formatInTimeZone } from "date-fns-tz";

interface SalesTableProps {
  data: Sale[];
  sortBy: "date" | "price";
  sortOrder: "asc" | "desc";
  onSort: (field: "date" | "price") => void;
  onPrevious: () => void;
  onNext: () => void;
  hasPrevious: boolean;
  hasNext: boolean;
}

export function SalesTable({
  data,
  sortBy,
  sortOrder,
  onSort,
  onPrevious,
  onNext,
  hasPrevious,
  hasNext,
}: SalesTableProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Sales Transactions</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="rounded-md border overflow-hidden">
          <Table>
            <TableHeader className="bg-gray-50">
              <TableRow>
                <TableHead>
                  <Button
                    variant="ghost"
                    onClick={() => onSort("date")}
                    className="flex items-center gap-1 p-0!"
                  >
                    Date
                    <ArrowUpDown className="h-4 w-4" />
                  </Button>
                </TableHead>
                <TableHead>
                  <Button
                    variant="ghost"
                    onClick={() => onSort("price")}
                    className="flex items-center gap-1 p-0!"
                  >
                    Price
                    <ArrowUpDown className="h-4 w-4" />
                  </Button>
                </TableHead>
                <TableHead>Customer Email</TableHead>
                <TableHead>Phone Number</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={4}
                    className="text-center py-8 text-muted-foreground"
                  >
                    No sales data found
                  </TableCell>
                </TableRow>
              ) : (
                data.map((sale) => (
                  <TableRow key={sale._id}>
                    <TableCell>
                      {formatInTimeZone(new Date(sale.date), "UTC", "MMM dd, yyyy HH:mm")}
                    </TableCell>
                    <TableCell>${sale.price.toLocaleString()}</TableCell>
                    <TableCell>{sale.customerEmail}</TableCell>
                    <TableCell>{sale.customerPhone}</TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>

        <div className="flex items-center justify-between mt-4">
          <div className="text-sm text-muted-foreground">
            Showing {data.length} transactions
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={onPrevious}
              disabled={!hasPrevious}
            >
              <ChevronLeft className="h-4 w-4 mr-1" />
              Previous
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={onNext}
              disabled={!hasNext}
            >
              Next
              <ChevronRight className="h-4 w-4 ml-1" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
