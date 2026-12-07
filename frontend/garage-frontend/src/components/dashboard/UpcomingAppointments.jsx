import { Card, Button } from "antd";

import {
  CalendarDays,
  CarFront,
  ArrowRight,
} from "lucide-react";

import { useNavigate } from "react-router-dom";

function UpcomingAppointments({ upcomingAppointments = [] }) {
  const navigate = useNavigate();

  return (
    <Card className="!rounded-xl !shadow-sm !border-gray-100 h-full">
      {/* Section Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <CalendarDays
            size={23}
            className="text-[#6338D8]"
          />

          <h2 className="text-lg font-semibold text-gray-900">
            Upcoming Appointments
          </h2>
        </div>

        <Button
          type="link"
          onClick={() => navigate("/bookings")}
          className="!text-[#6338D8] !font-medium"
        >
          View All <ArrowRight size={16} />
        </Button>
      </div>

      {/* Appointment List */}
      <div className="divide-y divide-gray-100">
        {upcomingAppointments.length > 0 ? (
          upcomingAppointments.map((appointment) => (
            <div
              key={appointment.bookingId}
              className="flex items-center justify-between gap-3 py-4"
            >
              {/* Customer and Vehicle Details */}
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-12 h-12 shrink-0 rounded-xl bg-[#F0EBFF] flex items-center justify-center">
                  <CarFront
                    size={23}
                    className="text-[#6338D8]"
                  />
                </div>

                <div className="min-w-0">
                  <p className="text-sm font-semibold text-gray-900">
                    Customer ID: {appointment.customerId || "N/A"}
                  </p>

                  <p className="text-xs text-gray-500 mt-1 truncate">
                    Vehicle ID: {appointment.vehicleId || "N/A"}
                    {" · "}
                    {appointment.serviceName}
                  </p>
                </div>
              </div>

              {/* Appointment Date and Time */}
              <div className="flex items-center gap-2 shrink-0">
                <CalendarDays
                  size={16}
                  className="text-gray-500"
                />

                <span className="text-xs text-gray-600 whitespace-nowrap">
                  {appointment.slotDate}
                  {appointment.startTime &&
                    `, ${appointment.startTime}`}
                </span>
              </div>
            </div>
          ))
        ) : (
          <div className="py-8 text-center text-sm text-gray-500">
            No upcoming appointments available
          </div>
        )}
      </div>
    </Card>
  );
}

export default UpcomingAppointments;