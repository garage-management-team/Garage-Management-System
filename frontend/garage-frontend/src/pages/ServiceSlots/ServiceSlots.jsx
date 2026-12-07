
import { useEffect, useState } from "react";
import { Button, Card, message } from "antd";
import { Plus } from "lucide-react";
import dayjs from "dayjs";

import ServiceSlotStats from "../../components/serviceSlots/ServiceSlotStats";
import ServiceSlotCalendar from "../../components/serviceSlots/ServiceSlotCalendar";
import ServiceSlotFormModal from "../../components/serviceSlots/ServiceSlotFormModal";
import SelectedDatePanel from "../../components/serviceSlots/SelectedDatePanel";

import {
  getAllServiceSlots,
  createServiceSlot,
  updateServiceSlot,
  deactivateServiceSlot,
  activateServiceSlot,
} from "../../services/serviceSlotService";

import { getAllServiceTypes } from "../../services/serviceTypeService";

function ServiceSlots() {
  const [serviceSlots, setServiceSlots] = useState([]);
  const [serviceTypes, setServiceTypes] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const [selectedDate, setSelectedDate] = useState(
    dayjs().format("YYYY-MM-DD")
  );

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSlot, setEditingSlot] = useState(null);

  // Fetch service slots and service types
  const fetchData = async () => {
    try {
      setIsLoading(true);

      const [slotsData, serviceTypesData] = await Promise.all([
        getAllServiceSlots(),
        getAllServiceTypes(),
      ]);

      setServiceSlots(slotsData);
      setServiceTypes(serviceTypesData);
    } catch (error) {
      console.error("Failed to load service slots:", error);

      message.error(
        error.response?.data?.message || "Failed to load service slots"
      );
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Active slots only for statistics
  const activeServiceSlots = serviceSlots.filter((slot) => slot.active);

  // Statistics
  const totalSlots = activeServiceSlots.length;

  const totalVehicleCapacity = activeServiceSlots.reduce(
    (total, slot) => total + (slot.vehicleCapacity || 0),
    0
  );

  const bookedVehicles = activeServiceSlots.reduce(
    (total, slot) => total + (slot.bookedVehicles || 0),
    0
  );

  const availableVehicleSpaces = activeServiceSlots.reduce(
    (total, slot) => total + (slot.availableSpaces || 0),
    0
  );

  // Include active and inactive slots for the selected date
  const selectedDateSlots = serviceSlots.filter(
    (slot) => slot.slotDate === selectedDate
  );

  // Select date from calendar
  const handleDateSelect = (date) => {
    setSelectedDate(date);
  };

  // Open create slot modal
  const handleAdd = () => {
    setEditingSlot(null);
    setIsModalOpen(true);
  };

  // Open edit slot modal
  const handleEdit = (slot) => {
    setEditingSlot(slot);
    setIsModalOpen(true);
  };

  // Create or update service slot
  const handleSave = async (values) => {
    try {
      if (editingSlot) {
        await updateServiceSlot(editingSlot.slotId, values);

        message.success("Service slot updated successfully");
      } else {
        await createServiceSlot(values);

        message.success("Service slot created successfully");
      }

      setIsModalOpen(false);
      setEditingSlot(null);

      await fetchData();
    } catch (error) {
      console.error("Failed to save service slot:", error);

      message.error(
        error.response?.data?.message ||
          (editingSlot
            ? "Failed to update service slot"
            : "Failed to create service slot")
      );
    }
  };

  // Activate service slot
  const handleActivate = async (slot) => {
    try {
      await activateServiceSlot(slot.slotId);

      message.success("Service slot activated successfully");

      await fetchData();
    } catch (error) {
      console.error("Failed to activate service slot:", error);

      message.error(
        error.response?.data?.message ||
          "Failed to activate service slot"
      );
    }
  };

  // Deactivate service slot
  const handleDeactivate = async (slot) => {
    try {
      await deactivateServiceSlot(slot.slotId);

      message.success("Service slot deactivated successfully");

      await fetchData();
    } catch (error) {
      console.error("Failed to deactivate service slot:", error);

      message.error(
        error.response?.data?.message ||
          "Failed to deactivate service slot"
      );
    }
  };

  // View slot details
  const handleView = (slot) => {
    message.info(
      `${slot.serviceTypeName} | ${slot.startTime} - ${slot.endTime} | Capacity: ${slot.vehicleCapacity}`
    );
  };

  // Close modal
  const handleCancel = () => {
    setIsModalOpen(false);
    setEditingSlot(null);
  };

  return (
    <div className="p-6">
      {/* Statistics */}
      <ServiceSlotStats
        totalSlots={totalSlots}
        totalVehicleCapacity={totalVehicleCapacity}
        bookedVehicles={bookedVehicles}
        availableVehicleSpaces={availableVehicleSpaces}
      />

      {/* Add Slot Button */}
      <div
        className="flex justify-end"
        style={{
          marginTop: "24px",
          marginBottom: "32px",
        }}
      >
        <Button
          type="primary"
          icon={<Plus size={16} />}
          onClick={handleAdd}
          className="!h-10 !rounded-lg"
        >
          Add Slot
        </Button>
      </div>

      {/* Calendar and Selected Date Panel */}
      <div className="grid grid-cols-1 xl:grid-cols-6 gap-6">
        {/* Calendar - Wider */}
        <div className="xl:col-span-4">
          <Card
            className="!rounded-xl !shadow-sm !border-gray-100"
            loading={isLoading}
          >
            <ServiceSlotCalendar
              serviceSlots={serviceSlots}
              selectedDate={selectedDate}
              onDateSelect={handleDateSelect}
            />
          </Card>
        </div>

        {/* Selected Date Panel - Narrower */}
        <div className="xl:col-span-2">
          <SelectedDatePanel
            selectedDate={selectedDate}
            serviceSlots={selectedDateSlots}
            onAdd={handleAdd}
            onView={handleView}
            onEdit={handleEdit}
            onActivate={handleActivate}
            onDeactivate={handleDeactivate}
          />
        </div>
      </div>

      {/* Add / Edit Service Slot Modal */}
      <ServiceSlotFormModal
        open={isModalOpen}
        onCancel={handleCancel}
        onSave={handleSave}
        serviceTypes={serviceTypes}
        editingSlot={editingSlot}
      />
    </div>
  );
}

export default ServiceSlots;
