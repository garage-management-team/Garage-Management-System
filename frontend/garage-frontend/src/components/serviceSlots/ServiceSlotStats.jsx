
import StatCard from "../common/StatCard";
import {
  CalendarDays,
  CarFront,
  CheckCircle,
  Users,
} from "lucide-react";

function ServiceSlotStats({
  totalSlots,
  totalVehicleCapacity,
  bookedVehicles,
  availableVehicleSpaces,
}) {
  const stats = [
    {
      title: "Total Slots",
      value: totalSlots,
      icon: <CalendarDays size={20} />,
      color: "#8b5cf6",
    },
    {
      title: "Total Vehicle Capacity",
      value: totalVehicleCapacity,
      icon: <CarFront size={20} />,
      color: "#8b5cf6",
    },
    {
      title: "Booked Vehicles",
      value: bookedVehicles,
      icon: <CarFront size={20} />,
      color: "#10b981",
    },
    {
      title: "Available Vehicle Spaces",
      value: availableVehicleSpaces,
      icon: <Users size={20} />,
      color: "#3b82f6",
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {stats.map((stat) => (
        <StatCard
          key={stat.title}
          title={stat.title}
          value={stat.value}
          icon={stat.icon}
          color={stat.color}
        />
      ))}
    </div>
  );
}

export default ServiceSlotStats;
