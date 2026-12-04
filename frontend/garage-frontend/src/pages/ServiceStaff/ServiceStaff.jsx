import { useEffect, useState } from "react";
import { Button, Select, message } from "antd";
import { Plus } from "lucide-react";

import ServiceStaffStats from "../../components/serviceStaff/ServiceStaffStats";
import ServiceStaffTable from "../../components/serviceStaff/ServiceStaffTable";
import StaffFormModal from "../../components/serviceStaff/StaffFormModal";
import SearchBar from "../../components/common/SearchBar";

import {
  getAllStaff,
  createStaff,
} from "../../services/garageStaffService";

function ServiceStaff() {
  const [staff, setStaff] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const [searchText, setSearchText] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [specializationFilter, setSpecializationFilter] = useState("ALL");

  const [isModalOpen, setIsModalOpen] = useState(false);

  // Fetch staff from backend
  const fetchStaff = async () => {
    try {
      setIsLoading(true);

      const data = await getAllStaff();

      setStaff(data);
    } catch (error) {
      console.error("Error fetching staff:", error);

      message.error(
        error.response?.data?.message || "Failed to load service staff"
      );
    } finally {
      setIsLoading(false);
    }
  };

  // Load staff when page opens
  useEffect(() => {
    fetchStaff();
  }, []);

  // Search and filter staff
  const filteredStaff = staff.filter((member) => {
    const matchesSearch =
      member.fullName?.toLowerCase().includes(searchText.toLowerCase()) ||
      member.email?.toLowerCase().includes(searchText.toLowerCase()) ||
      member.phoneNumber?.includes(searchText);

    const matchesStatus =
      statusFilter === "ALL" ||
      (statusFilter === "ACTIVE" && member.active) ||
      (statusFilter === "INACTIVE" && !member.active);

    const matchesSpecialization =
      specializationFilter === "ALL" ||
      member.specialization === specializationFilter;

    return matchesSearch && matchesStatus && matchesSpecialization;
  });

  // Get available specializations
  const specializations = [
    ...new Set(staff.map((member) => member.specialization).filter(Boolean)),
  ];

  // Create staff
  const handleSave = async (values) => {
    try {
      await createStaff(values);

      message.success("Service staff added successfully");

      setIsModalOpen(false);

      await fetchStaff();
    } catch (error) {
      console.error("Error creating staff:", error);

      message.error(
        error.response?.data?.message || "Failed to create service staff"
      );
    }
  };

  const totalStaff = staff.length;
  const activeStaff = staff.filter((member) => member.active).length;

  // Temporary values until backend provides assignment information
  const assignedStaff = 0;
  const availableStaff = activeStaff;

  return (
    <div className="p-6">
      {/* Statistics Cards */}
      <ServiceStaffStats
        totalStaff={totalStaff}
        activeStaff={activeStaff}
        assignedStaff={assignedStaff}
        availableStaff={availableStaff}
      />

      {/* Add Staff Button */}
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
          onClick={() => setIsModalOpen(true)}
          className="!rounded-lg !bg-violet-600 hover:!bg-violet-700"
        >
          Add Service Staff
        </Button>
      </div>

      {/* Staff List Card */}
      <div className="overflow-hidden rounded-2xl border border-violet-100 bg-white shadow-sm">
        {/* Table Toolbar */}
        <div className="flex flex-col gap-4 border-b border-violet-100 bg-violet-50/40 p-5 lg:flex-row lg:items-center lg:justify-between">
          <h2 className="flex items-center gap-2 text-lg font-semibold text-violet-700">
            <span className="h-5 w-1 rounded-full bg-violet-600"></span>
            Service Staff List
          </h2>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <SearchBar
              placeholder="Search staff..."
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              onSearch={(value) => setSearchText(value)}
            />

            <Select
              size="large"
              value={specializationFilter}
              onChange={setSpecializationFilter}
              className="w-full sm:w-48"
              options={[
                { label: "All Specializations", value: "ALL" },
                ...specializations.map((specialization) => ({
                  label: specialization,
                  value: specialization,
                })),
              ]}
            />

            <Select
              size="large"
              value={statusFilter}
              onChange={setStatusFilter}
              className="w-full sm:w-40"
              options={[
                { label: "All Statuses", value: "ALL" },
                { label: "Active", value: "ACTIVE" },
                { label: "Inactive", value: "INACTIVE" },
              ]}
            />
          </div>
        </div>

        {/* Staff Table */}
        {isLoading ? (
          <div className="py-12 text-center text-gray-500">
            Loading service staff...
          </div>
        ) : (
          <ServiceStaffTable
            staff={filteredStaff}
            loading={isLoading}
          />
        )}
      </div>

      {/* Add Staff Modal */}
      <StaffFormModal
        open={isModalOpen}
        onCancel={() => setIsModalOpen(false)}
        onSubmit={handleSave}
        loading={false}
      />
    </div>
  );
}

export default ServiceStaff;