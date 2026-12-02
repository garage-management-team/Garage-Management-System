import { Card } from "antd";

function StatCard({ title, value, icon, color, description }) {
  return (
    <Card className="!rounded-xl !shadow-sm !border-gray-100">
      <div className="flex items-center justify-between">

        {/* Card Information */}
        <div>
          <p className="text-sm font-medium text-gray-600 mb-3">
            {title}
          </p>

          <h2 className="text-3xl font-semibold text-gray-900">
            {value}
          </h2>

          {description && (
            <p className="text-sm text-gray-500 mt-3">
              {description}
            </p>
          )}
        </div>

        {/* Card Icon */}
        <div
          className="w-12 h-12 rounded-xl flex items-center justify-center"
          style={{
            backgroundColor: `${color}15`,
            color: color,
          }}
        >
          {icon}
        </div>

      </div>
    </Card>
  );
}

export default StatCard;