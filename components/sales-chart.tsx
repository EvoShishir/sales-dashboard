"use client";

import { useState, useRef, useEffect } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Brush,
  ReferenceArea,
} from "recharts";
import { TotalSale } from "@/lib/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { format } from "date-fns";
import { ZoomOut } from "lucide-react";

interface SalesChartProps {
  data: TotalSale[];
}

export function SalesChart({ data }: SalesChartProps) {
  const formattedData = data.map((item) => ({
    ...item,
    formattedDay: format(new Date(item.day), "MMM dd"),
  }));

  const [refAreaLeft, setRefAreaLeft] = useState<string>("");
  const [refAreaRight, setRefAreaRight] = useState<string>("");
  const [left, setLeft] = useState<number>(0);
  const [right, setRight] = useState<number>(formattedData.length - 1);
  const [isZooming, setIsZooming] = useState(false);

  const chartContainerRef = useRef<HTMLDivElement>(null);
  const touchStartDistance = useRef<number>(0);

  const zoom = () => {
    if (refAreaLeft === refAreaRight || refAreaRight === "") {
      setRefAreaLeft("");
      setRefAreaRight("");
      return;
    }

    // Find indices of the selected area
    const leftIndex = formattedData.findIndex(
      (item) => item.formattedDay === refAreaLeft
    );
    const rightIndex = formattedData.findIndex(
      (item) => item.formattedDay === refAreaRight
    );

    if (leftIndex !== -1 && rightIndex !== -1) {
      const newLeft = Math.min(leftIndex, rightIndex);
      const newRight = Math.max(leftIndex, rightIndex);

      setLeft(newLeft);
      setRight(newRight);
      setIsZooming(true);
    }

    setRefAreaLeft("");
    setRefAreaRight("");
  };

  const zoomOut = () => {
    setLeft(0);
    setRight(formattedData.length - 1);
    setRefAreaLeft("");
    setRefAreaRight("");
    setIsZooming(false);
  };

  // Handle scroll wheel zoom
  const handleWheel = (e: WheelEvent) => {
    e.preventDefault();

    const zoomFactor = 0.1;
    const currentRange = right - left;
    const zoomAmount = Math.ceil(currentRange * zoomFactor);

    if (e.deltaY < 0) {
      // Zoom in (scroll up)
      const newLeft = Math.max(0, left + zoomAmount);
      const newRight = Math.min(formattedData.length - 1, right - zoomAmount);

      if (newRight > newLeft) {
        setLeft(newLeft);
        setRight(newRight);
        setIsZooming(true);
      }
    } else {
      // Zoom out (scroll down)
      const newLeft = Math.max(0, left - zoomAmount);
      const newRight = Math.min(formattedData.length - 1, right + zoomAmount);

      setLeft(newLeft);
      setRight(newRight);
      setIsZooming(newLeft !== 0 || newRight !== formattedData.length - 1);
    }
  };

  // Calculate distance between two touch points
  const getTouchDistance = (touches: TouchList) => {
    const touch1 = touches[0];
    const touch2 = touches[1];
    const dx = touch1.clientX - touch2.clientX;
    const dy = touch1.clientY - touch2.clientY;
    return Math.sqrt(dx * dx + dy * dy);
  };

  // Handle pinch zoom
  const handleTouchStart = (e: TouchEvent) => {
    if (e.touches.length === 2) {
      touchStartDistance.current = getTouchDistance(e.touches);
    }
  };

  const handleTouchMove = (e: TouchEvent) => {
    if (e.touches.length === 2) {
      e.preventDefault();

      const currentDistance = getTouchDistance(e.touches);
      const distanceDiff = currentDistance - touchStartDistance.current;

      const zoomFactor = 0.01;
      const currentRange = right - left;
      const zoomAmount = Math.ceil(
        currentRange * Math.abs(distanceDiff) * zoomFactor
      );

      if (distanceDiff > 5) {
        // Pinch out (zoom in)
        const newLeft = Math.max(0, left + zoomAmount);
        const newRight = Math.min(formattedData.length - 1, right - zoomAmount);

        if (newRight > newLeft) {
          setLeft(newLeft);
          setRight(newRight);
          setIsZooming(true);
          touchStartDistance.current = currentDistance;
        }
      } else if (distanceDiff < -5) {
        // Pinch in (zoom out)
        const newLeft = Math.max(0, left - zoomAmount);
        const newRight = Math.min(formattedData.length - 1, right + zoomAmount);

        setLeft(newLeft);
        setRight(newRight);
        setIsZooming(newLeft !== 0 || newRight !== formattedData.length - 1);
        touchStartDistance.current = currentDistance;
      }
    }
  };

  // Add event listeners
  useEffect(() => {
    const container = chartContainerRef.current;
    if (!container) return;

    container.addEventListener("wheel", handleWheel, { passive: false });
    container.addEventListener("touchstart", handleTouchStart, {
      passive: false,
    });
    container.addEventListener("touchmove", handleTouchMove, {
      passive: false,
    });

    return () => {
      container.removeEventListener("wheel", handleWheel);
      container.removeEventListener("touchstart", handleTouchStart);
      container.removeEventListener("touchmove", handleTouchMove);
    };
  }, [left, right, formattedData.length]);

  const displayData = formattedData.slice(left, right + 1);

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
        <CardTitle>
          Total Sales Over Time
          <span className="text-xs text-muted-foreground ml-1">
            (Scroll or pinch to zoom)
          </span>
        </CardTitle>
        {isZooming && (
          <Button variant="outline" size="sm" onClick={zoomOut}>
            <ZoomOut className="h-4 w-4 mr-2" />
            Reset Zoom
          </Button>
        )}
      </CardHeader>
      <CardContent className="px-0">
        <div ref={chartContainerRef} className="touch-none">
          <ResponsiveContainer width="100%" height={400}>
            <LineChart
              data={displayData}
              margin={{
                top: 5,
                right: 30,
                left: 20,
                bottom: 5,
              }}
              onMouseDown={(e) => {
                if (e && e.activeLabel) {
                  setRefAreaLeft(e.activeLabel);
                }
              }}
              onMouseMove={(e) => {
                if (refAreaLeft && e && e.activeLabel) {
                  setRefAreaRight(e.activeLabel);
                }
              }}
              onMouseUp={zoom}
            >
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis
                dataKey="formattedDay"
                tick={{ fontSize: 12 }}
                angle={-45}
                textAnchor="end"
                height={80}
              />
              <YAxis
                tick={{ fontSize: 12 }}
                label={{
                  value: "Sales ($)",
                  angle: -90,
                  position: "insideLeft",
                }}
              />
              <Tooltip
                formatter={(value: number) => [
                  `$${value.toLocaleString()}`,
                  "Total Sales",
                ]}
                labelFormatter={(label) => `Date: ${label}`}
              />
              <Legend />
              <Line
                type="monotone"
                dataKey="totalSale"
                stroke="#8884d8"
                strokeWidth={2}
                name="Total Sales"
                dot={{ r: 3 }}
                activeDot={{ r: 5 }}
              />
              {refAreaLeft && refAreaRight && (
                <ReferenceArea
                  x1={refAreaLeft}
                  x2={refAreaRight}
                  strokeOpacity={0.3}
                  fill="#8884d8"
                  fillOpacity={0.3}
                />
              )}
            </LineChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
