import { useEffect, useState } from "react";
import { Button, Select, message } from "antd";
import { Plus } from "lucide-react";

import ServiceTypeStats from "../../components/serviceTypes/ServiceTypeStats";
import ServiceTypeTable from "../../components/serviceTypes/ServiceTypeTable";
import ServiceTypeFormModal from "../../components/serviceTypes/ServiceTypeFormModal";
import SearchBar from "../../components/common/SearchBar";

import {
  getAllServiceTypes,
  createServiceType,
  updateServiceType,
  updateServiceTypeStatus,
} from "../../services/serviceTypeService";

function ServiceTypes() {
  const [serviceTypes, setServiceTypes] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const [searchText, setSearchText] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingService, setEditingService] = useState(null);

  // Fetch service types from backend
  const fetchServiceTypes = async () => {
    try {
      setIsLoading(true);

      const data = await getAllServiceTypes();

      setServiceTypes(data);
    } catch (error) {
      console.error("Error fetching service types:", error);

      message.error(
        error.response?.data?.message ||
          "Failed to load service types"
      );
    } finally {
      setIsLoading(false);
    }
  };

  // Load service types when page opens
  useEffect(() => {
    fetchServiceTypes();
  }, []);

  // Search and filter
  const filteredServiceTypes = serviceTypes.filter((service) => {
    const matchesSearch =
      service.serviceName
        ?.toLowerCase()
        .includes(searchText.toLowerCase()) ||
      service.description
        ?.toLowerCase()
        .includes(searchText.toLowerCase());

    const matchesStatus =
      statusFilter === "ALL" ||
      (statusFilter === "ACTIVE" && service.active) ||
      (statusFilter === "INACTIVE" && !service.active);

    return matchesSearch && matchesStatus;
  });

  // Open Add modal
  const handleAdd = () => {
    setEditingService(null);
    setIsModalOpen(true);
  };

  // Open Edit modal
  const handleEdit = (service) => {
    setEditingService(service);
    setIsModalOpen(true);
  };

  // Create or update service type
  const handleSave = async (values) => {
    try {
      if (editingService) {
        const updatedService = await updateServiceType(
          editingService.serviceTypeId,
          values
        );

        // Backend creates a new version during update
        setServiceTypes((prev) => [
          ...prev.map((service) =>
            service.serviceTypeId === editingService.serviceTypeId
              ? { ...service, active: false }
              : service
          ),
          updatedService,
        ]);

        message.success("Service type updated successfully");
      } else {
        const newService = await createServiceType(values);

        setServiceTypes((prev) => [...prev, newService]);

        message.success("Service type added successfully");
      }

      setIsModalOpen(false);
      setEditingService(null);
    } catch (error) {
      console.error("Error saving service type:", error);

      message.error(
        error.response?.data?.message ||
          "Failed to save service type"
      );
    }
  };

  // Activate / Deactivate service type
  const handleToggleStatus = async (service) => {
    try {
      const newActiveStatus = !service.active;

      const updatedService = await updateServiceTypeStatus(
        service.serviceTypeId,
        newActiveStatus
      );

      setServiceTypes((prev) =>
        prev.map((item) =>
          item.serviceTypeId === service.serviceTypeId
            ? updatedService
            : item
        )
      );

      message.success(
        newActiveStatus
          ? "Service type activated successfully"
          : "Service type deactivated successfully"
      );
    } catch (error) {
      console.error("Error updating service type status:", error);

      message.error(
        error.response?.data?.message ||
          "Failed to update service type status"
      );
    }
  };

  // Close modal
  const handleCancel = () => {
    setIsModalOpen(false);
    setEditingService(null);
  };

  return (
    <div className="p-6">
      {/* Statistics Cards */}
      <ServiceTypeStats serviceTypes={serviceTypes} />

      {/* Add Service Type Button */}
      <div
        style={{
          marginTop: "24px",
          marginBottom: "24px",
          display: "flex",
          justifyContent: "flex-end",
        }}
      >
        <Button
          type="primary"
          size="large"
          icon={<Plus size={18} />}
          onClick={handleAdd}
          className="!rounded-lg !bg-violet-600 hover:!bg-violet-700"
        >
          Add Service Type
        </Button>
      </div>

      {/* Service List Card */}
      <div className="overflow-hidden rounded-2xl border border-violet-100 bg-white shadow-sm">
        {/* Table Toolbar */}
        <div className="flex flex-col gap-4 border-b border-violet-100 bg-violet-50/40 p-5 lg:flex-row lg:items-center lg:justify-between">
          <h2 className="flex items-center gap-2 text-lg font-semibold text-violet-700">
            <span className="h-5 w-1 rounded-full bg-violet-600"></span>
            Service List
          </h2>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <SearchBar
              placeholder="Search service..."
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              onSearch={(value) => setSearchText(value)}
            />

            <Select
              size="large"
              value={statusFilter}
              onChange={setStatusFilter}
              className="w-full sm:w-48"
              options={[
                { label: "All Statuses", value: "ALL" },
                { label: "Active", value: "ACTIVE" },
                { label: "Inactive", value: "INACTIVE" },
              ]}
            />
          </div>
        </div>

        {/* Service Types Table */}
        {isLoading ? (
          <div className="py-12 text-center text-gray-500">
            Loading service types...
          </div>
        ) : (
          <ServiceTypeTable
            serviceTypes={filteredServiceTypes}
            onEdit={handleEdit}
            onToggleStatus={handleToggleStatus}
          />
        )}
      </div>

      {/* Add / Edit Modal */}
      <ServiceTypeFormModal
        open={isModalOpen}
        editingService={editingService}
        onCancel={handleCancel}
        onSave={handleSave}
      />
    </div>
  );
}

export default ServiceTypes;