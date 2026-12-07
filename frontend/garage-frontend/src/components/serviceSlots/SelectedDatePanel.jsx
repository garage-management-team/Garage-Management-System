
import { Card, Button, Tag, Empty, Switch } from "antd";

import {
  CalendarDays,
  Check,
  Eye,
  Pencil,
  Plus,
  Wrench,
} from "lucide-react";

import dayjs from "dayjs";

function SelectedDatePanel({
  selectedDate,
  serviceSlots = [],
  onAdd,
  onView,
  onEdit,
  onActivate,
  onDeactivate,
}) {
  // Active slots only
  const activeSlots = serviceSlots.filter((slot) => slot.active);

  // Capacity Summary
  const totalCapacity = activeSlots.reduce(
    (total, slot) => total + (slot.vehicleCapacity || 0),
    0
  );

  const bookedVehicles = activeSlots.reduce(
    (total, slot) => total + (slot.bookedVehicles || 0),
    0
  );

  const availableSpaces = activeSlots.reduce(
    (total, slot) => total + (slot.availableSpaces || 0),
    0
  );

  // Status Styles
  const getStatusStyle = (status) => {
    switch (status) {
      case "AVAILABLE":
        return "bg-green-100 text-green-700";

      case "PARTIALLY_BOOKED":
        return "bg-orange-100 text-orange-700";

      case "FULLY_BOOKED":
        return "bg-red-100 text-red-700";

      case "INACTIVE":
        return "bg-gray-100 text-gray-600";

      default:
        return "bg-gray-100 text-gray-600";
    }
  };

  // Slot Actions
  const renderActions = (slot) => {
    // Fully booked slots can only be viewed
    if (
      slot.active &&
      slot.availabilityStatus === "FULLY_BOOKED"
    ) {
      return (
        <Button
          size="small"
          icon={<Eye size={14} />}
          onClick={() => onView?.(slot)}
          className="!flex !items-center !justify-center !border-violet-300 !text-violet-600"
        />
      );
    }

    return (
      <div className="flex shrink-0 items-center gap-2">
        {/* Edit Button */}
        <Button
          size="small"
          icon={<Pencil size={14} />}
          onClick={() => onEdit?.(slot)}
          className="!flex !items-center !justify-center !border-violet-300 !text-violet-600"
        />

        {/* Active / Inactive Toggle */}
        <Switch
          size="small"
          checked={Boolean(slot.active)}
          onChange={(checked) => {
            if (checked) {
              onActivate?.(slot);
            } else {
              onDeactivate?.(slot);
            }
          }}
        />
      </div>
    );
  };

  return (
    <Card className="h-full !rounded-2xl !border-violet-100 !shadow-sm">
      {/* Date Header */}
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <CalendarDays size={21} className="text-violet-600" />

          <h2 className="text-base font-semibold text-gray-900">
            {selectedDate
              ? dayjs(selectedDate).format("ddd, MMM D, YYYY")
              : "Select a Date"}
          </h2>
        </div>

        <Tag color="purple" className="!m-0 !rounded-full !px-2.5">
          {serviceSlots.length} Service Slots
        </Tag>
      </div>

      {/* Capacity Summary */}
      <div
        style={{ marginBottom: "28px" }}
        className="grid grid-cols-3 overflow-hidden rounded-xl border border-violet-100 bg-white"
      >
        {/* Total Capacity */}
        <div className="border-r border-violet-100 px-2.5 py-2">
          <div className="mb-1 flex items-center gap-1.5">
            <span className="text-[11px] text-gray-600">
              Total Capacity
            </span>
          </div>

          <p className="text-lg font-semibold text-gray-900">
            {totalCapacity}
          </p>
        </div>

        {/* Booked */}
        <div className="border-r border-violet-100 px-2.5 py-2">
          <div className="mb-1 flex items-center gap-1.5">
            <Check size={16} className="text-green-600" />

            <span className="text-[11px] text-gray-600">
              Booked
            </span>
          </div>

          <p className="text-lg font-semibold text-gray-900">
            {bookedVehicles}
          </p>
        </div>

        {/* Available */}
        <div className="px-2.5 py-2">
          <div className="mb-1 flex items-center gap-1.5">
            <span className="text-[11px] text-gray-600">
              Available
            </span>
          </div>

          <p className="text-lg font-semibold text-gray-900">
            {availableSpaces}
          </p>
        </div>
      </div>

      {/* Service Slots Heading */}
      <div className="mb-4 flex items-center gap-2">
        <h3 className="text-lg font-bold text-violet-600">
          Service Slots
        </h3>
      </div>

      {/* Service Slot List */}
      <div className="space-y-3">
        {serviceSlots.length === 0 ? (
          <div className="py-4">
            <Empty
              description="No service slots for this date"
              image={Empty.PRESENTED_IMAGE_SIMPLE}
            />
          </div>
        ) : (
          serviceSlots.map((slot) => (
            <div
              key={slot.slotId}
              className="flex items-center justify-between gap-2 border-b border-violet-100 py-3"
            >
              {/* Slot Information */}
              <div className="flex min-w-0 flex-1 items-center gap-2">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-violet-50">
                  <Wrench size={19} className="text-violet-600" />
                </div>

                <div className="flex min-w-0 flex-col gap-1">
                  <p className="text-sm font-semibold text-gray-900">
                    {slot.startTime} - {slot.endTime}
                  </p>

                  <p className="truncate text-sm text-gray-600">
                    {slot.serviceTypeName}
                  </p>
                </div>
              </div>

              {/* Capacity */}
              <Tag className="!m-0 !rounded-full !px-2 !text-xs">
                {slot.bookedVehicles ?? 0} / {slot.vehicleCapacity ?? 0}
              </Tag>

              {/* Actions */}
              <div className="flex shrink-0 items-center gap-1">
                {renderActions(slot)}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Add Slot Button */}
      <div className="mt-4">
        <Button
          block
          size="large"
          icon={<Plus size={16} />}
          onClick={onAdd}
          className="!h-10 !rounded-xl !border-violet-500 !text-sm !font-semibold !text-violet-600 hover:!bg-violet-50"
        >
          Add Slot for{" "}
          {selectedDate ? dayjs(selectedDate).format("MMM D") : "Selected Date"}
        </Button>
      </div>
    </Card>
  );
}

export default SelectedDatePanel;
