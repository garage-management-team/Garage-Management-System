import { Card } from "antd";

import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
} from "recharts";

import { ChartPie } from "lucide-react";

// Temporary booking status data
const statusData = [
  { name: "Confirmed", value: 145, color: "#10B981" },
  { name: "Pending", value: 18, color: "#F59E0B" },
  { name: "Rejected", value: 27, color: "#F43F5E" },
  { name: "Completed", value: 60, color: "#8B5CF6" },
];

const totalBookings = statusData.reduce(
  (total, item) => total + item.value,
  0
);

function BookingStatusChart() {
  return (
    <Card className="!rounded-xl !shadow-sm !border-gray-100 h-full">

      {/* Chart Header */}
      <div className="flex items-center gap-3 mb-6">
        <ChartPie
          size={24}
          className="text-[#6338D8]"
        />

        <h2 className="text-lg font-semibold text-gray-900">
          Booking Status Distribution
        </h2>
      </div>

      {/* Chart and Status Details */}
      <div className="flex flex-col md:flex-row items-center gap-6">

        {/* Donut Chart */}
        <div className="relative w-full md:w-1/2 h-[230px]">

          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={statusData}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                innerRadius={65}
                outerRadius={100}
                paddingAngle={2}
                stroke="none"
              >
                {statusData.map((item) => (
                  <Cell
                    key={item.name}
                    fill={item.color}
                  />
                ))}
              </Pie>

              <Tooltip
                formatter={(value, name) => [
                  `${value} bookings`,
                  name,
                ]}
              />
            </PieChart>
          </ResponsiveContainer>

          {/* Centre Content */}
          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
            <h2 className="text-3xl font-bold text-gray-900">
              {totalBookings}
            </h2>

            <p className="text-sm text-gray-500">
              Bookings
            </p>
          </div>
        </div>

        {/* Status Details */}
        <div className="w-full md:w-1/2 space-y-5">

          {statusData.map((item) => {
            const percentage = (
              (item.value / totalBookings) * 100
            ).toFixed(1);

            return (
              <div
                key={item.name}
                className="flex items-center justify-between gap-2"
              >
                {/* Status Name */}
                <div className="flex items-center gap-2">
                  <span
                    className="w-3 h-3 rounded-full shrink-0"
                    style={{ backgroundColor: item.color }}
                  />

                  <span className="text-sm font-medium text-gray-800">
                    {item.name}
                  </span>
                </div>

                {/* Count and Percentage */}
                <span className="text-sm text-gray-600 whitespace-nowrap">
                  {item.value} ({percentage}%)
                </span>
              </div>
            );
          })}

        </div>
      </div>
    </Card>
  );
}

export default BookingStatusChart;