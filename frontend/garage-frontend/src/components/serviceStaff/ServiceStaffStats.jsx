import StatCard from "../common/StatCard";

function ServiceStaffStats({
  totalStaff,
  activeStaff,
  assignedStaff,
  availableStaff,
}) {
  const stats = [
    {
      title: "Total Service Staff",
      value: totalStaff,
    },
    {
      title: "Active Staff",
      value: activeStaff,
    },
    {
      title: "Assigned Now",
      value: assignedStaff,
    },
    {
      title: "Available Staff",
      value: availableStaff,
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {stats.map((stat) => (
        <StatCard
          key={stat.title}
          title={stat.title}
          value={stat.value}
        />
      ))}
    </div>
  );
}

export default ServiceStaffStats;