import { Card } from "antd";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Area,
} from "recharts";

import { ChartNoAxesColumnIncreasing } from "lucide-react";

// Temporary monthly booking data
const chartData = [
  { month: "Jun", bookings: 20 },
  { month: "Jul", bookings: 30 },
  { month: "Aug", bookings: 26 },
  { month: "Sep", bookings: 40 },
  { month: "Oct", bookings: 44 },
  { month: "Nov", bookings: 55 },
];

function BookingOverviewChart() {
  return (
    <Card className="!rounded-xl !shadow-sm !border-gray-100">

      {/* Chart Header */}
      <div className="flex items-center gap-3 mb-6">
        <ChartNoAxesColumnIncreasing
          size={24}
          className="text-[#6338D8]"
        />

        <h2 className="text-lg font-semibold text-gray-900">
          Booking Overview
        </h2>
      </div>

      {/* Monthly Booking Chart */}
      <div className="w-full h-[280px]">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart
            data={chartData}
            margin={{ top: 10, right: 10, left: -15, bottom: 0 }}
          >
            <defs>
              <linearGradient
                id="bookingGradient"
                x1="0"
                y1="0"
                x2="0"
                y2="1"
              >
                <stop
                  offset="0%"
                  stopColor="#6338D8"
                  stopOpacity={0.2}
                />

                <stop
                  offset="100%"
                  stopColor="#6338D8"
                  stopOpacity={0}
                />
              </linearGradient>
            </defs>

            {/* Horizontal Grid Lines */}
            <CartesianGrid
              strokeDasharray="3 3"
              vertical={false}
              stroke="#E5E7EB"
            />

            {/* X Axis */}
            <XAxis
              dataKey="month"
              axisLine={false}
              tickLine={false}
              tick={{ fill: "#6B7280", fontSize: 13 }}
              dy={10}
            />

            {/* Y Axis */}
            <YAxis
              axisLine={false}
              tickLine={false}
              tick={{ fill: "#6B7280", fontSize: 13 }}
            />

            {/* Tooltip */}
            <Tooltip
              formatter={(value) => [
                `${value} bookings`,
                "Total Bookings Created",
              ]}
              contentStyle={{
                borderRadius: "10px",
                border: "1px solid #E5E7EB",
              }}
            />

            {/* Gradient Area */}
            <Area
              type="monotone"
              dataKey="bookings"
              stroke="none"
              fill="url(#bookingGradient)"
            />

            {/* Booking Line */}
            <Line
              type="monotone"
              dataKey="bookings"
              stroke="#6338D8"
              strokeWidth={2.5}
              dot={{
                r: 4,
                fill: "#6338D8",
                strokeWidth: 0,
              }}
              activeDot={{ r: 7 }}
            />

          </LineChart>
        </ResponsiveContainer>
      </div>

    </Card>
  );
}

export default BookingOverviewChart;



