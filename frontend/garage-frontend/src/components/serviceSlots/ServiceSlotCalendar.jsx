import { useState } from "react";
import { Calendar, Button } from "antd";
import { ChevronLeft, ChevronRight } from "lucide-react";
import dayjs from "dayjs";

function ServiceSlotCalendar({
  serviceSlots = [],
  selectedDate,
  onDateSelect,
}) {
  const [calendarDate, setCalendarDate] = useState(
    dayjs(selectedDate || dayjs().format("YYYY-MM-DD"))
  );

  // Select date
  const handleSelect = (date) => {
    setCalendarDate(date);

    if (onDateSelect) {
      onDateSelect(date.format("YYYY-MM-DD"));
    }
  };

  // Previous month
  const handlePreviousMonth = () => {
    setCalendarDate((prev) => prev.subtract(1, "month"));
  };

  // Next month
  const handleNextMonth = () => {
    setCalendarDate((prev) => prev.add(1, "month"));
  };

  // Render service slot details inside calendar dates
  const dateCellRender = (date) => {
    const dateString = date.format("YYYY-MM-DD");

    const activeSlots = serviceSlots.filter(
      (slot) => slot.slotDate === dateString && slot.active
    );

    if (activeSlots.length === 0) {
      return null;
    }

    const totalCapacity = activeSlots.reduce(
      (total, slot) => total + (slot.vehicleCapacity || 0),
      0
    );

    const bookedVehicles = activeSlots.reduce(
      (total, slot) => total + (slot.bookedVehicles || 0),
      0
    );

    return (
      <div className="flex flex-col items-center gap-1 mt-2">
        {/* Booked Vehicles / Capacity */}
        <span
          className={`text-s font-semibold ${
            bookedVehicles >= totalCapacity && totalCapacity > 0
              ? "text-red-500"
              : bookedVehicles > 0
              ? "text-orange-500"
              : "text-green-600"
          }`}
        >
          {bookedVehicles} / {totalCapacity}
        </span>
      </div>
    );
  };

  return (
    <div className="w-full min-h-[550px]">
      {/* Calendar Header */}
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-purple-600">
          Service Slot Calendar
        </h2>

        <div className="flex items-center gap-2">
          <Button
            size="small"
            onClick={handlePreviousMonth}
            className="!rounded-lg !flex !items-center !justify-center"
          >
            <ChevronLeft size={16} />
          </Button>

          <span className="text-base font-semibold text-gray-800 min-w-[130px] text-center">
            {calendarDate.format("MMMM YYYY")}
          </span>

          <Button
            size="small"
            onClick={handleNextMonth}
            className="!rounded-lg !flex !items-center !justify-center"
          >
            <ChevronRight size={16} />
          </Button>
        </div>
      </div>

      {/* Calendar */}
      <Calendar
        value={calendarDate}
        onSelect={handleSelect}
        fullscreen={false}
        headerRender={() => null}
        dateCellRender={dateCellRender}
        className="
          service-slot-calendar
          [&_.ant-picker-cell]:!h-[85px]
          [&_.ant-picker-cell-inner]:!h-[80px]
          [&_.ant-picker-cell-inner]:!w-full
          [&_.ant-picker-cell-inner]:!m-0
          [&_.ant-picker-calendar-date]:!h-[80px]
          [&_.ant-picker-calendar-date]:!m-[2px]
          [&_.ant-picker-calendar-date]:!p-2
          [&_.ant-picker-calendar-date-content]:!h-[80px]
          [&_.ant-picker-calendar-date-content]:!overflow-visible
          [&_.ant-picker-calendar-date-value]:!text-sm
          [&_.ant-picker-calendar-date-value]:!mb-1
          [&_.ant-picker-cell-selected_.ant-picker-cell-inner]:!bg-purple-100
          [&_.ant-picker-cell-selected_.ant-picker-cell-inner]:!text-purple-700
          [&_.ant-picker-cell-selected_.ant-picker-cell-inner]:!border
          [&_.ant-picker-cell-selected_.ant-picker-cell-inner]:!border-purple-300
          [&_.ant-picker-cell-selected_.ant-picker-cell-inner]:!rounded-lg
          [&_.ant-picker-cell-selected_.ant-picker-cell-inner]:!shadow-sm
        "
      />
    </div>
  );
}

export default ServiceSlotCalendar;