import { Wrench, CheckCircle, XCircle } from "lucide-react";
import StatCard from "../common/StatCard";

function ServiceTypeStats({ serviceTypes }) {
  const totalServices = serviceTypes.length;
  const activeServices = serviceTypes.filter((service) => service.active).length;
  const inactiveServices = serviceTypes.filter((service) => !service.active).length;

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
      <StatCard
        title="Total Services"
        value={totalServices}
        icon={
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-100">
            <Wrench size={20} className="text-violet-600" />
          </div>
        }
      />

      <StatCard
        title="Active Services"
        value={activeServices}
        icon={
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-100">
            <CheckCircle size={20} className="text-emerald-500" />
          </div>
        }
      />

      <StatCard
        title="Inactive Services"
        value={inactiveServices}
        icon={
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-100">
            <XCircle size={20} className="text-rose-500" />
          </div>
        }
      />
    </div>
  );
}

export default ServiceTypeStats;