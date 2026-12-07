import { Card, Button, Space } from "antd";
import {
  CheckCircleOutlined,
  CloseCircleOutlined,
} from "@ant-design/icons";
import { useState } from "react";

import ConfirmModal from "../../common/ConfirmModal";

function BookingActions({
  onConfirm,
  onReject,
  bookingStatus,
  loading = false,
}) {
  const [modalOpen, setModalOpen] = useState(false);
  const [actionType, setActionType] = useState("");
  const [rejectionReason, setRejectionReason] = useState("");

  // Only show actions for pending bookings
  if (bookingStatus !== "PENDING") {
    return null;
  }

  const handleOpenModal = (type) => {
    setActionType(type);
    setRejectionReason("");
    setModalOpen(true);
  };

  const handleCancel = () => {
    setModalOpen(false);
    setActionType("");
    setRejectionReason("");
  };

  const handleConfirmAction = () => {
    if (actionType === "confirm") {
      onConfirm();
    } else if (actionType === "reject") {
      onReject(rejectionReason.trim());
    }

    setModalOpen(false);
    setActionType("");
    setRejectionReason("");
  };

  const isReject = actionType === "reject";

  return (
    <>
      <Card className="rounded-xl shadow-sm">
        <Space size="middle">
          <Button
            type="primary"
            icon={<CheckCircleOutlined />}
            onClick={() => handleOpenModal("confirm")}
            loading={loading}
          >
            Confirm Booking
          </Button>

          <Button
            danger
            icon={<CloseCircleOutlined />}
            onClick={() => handleOpenModal("reject")}
            loading={loading}
          >
            Reject Booking
          </Button>
        </Space>
      </Card>

      <ConfirmModal
        open={modalOpen}
        title={isReject ? "Reject Booking?" : "Confirm Booking?"}
        description={
          isReject
            ? "Please provide a reason for rejecting this booking."
            : "Are you sure you want to confirm this booking?"
        }
        confirmText={isReject ? "Reject" : "Confirm"}
        danger={isReject}
        confirmLoading={loading}
        onConfirm={handleConfirmAction}
        onCancel={handleCancel}
        inputVisible={isReject}
        inputValue={rejectionReason}
        onInputChange={(e) => setRejectionReason(e.target.value)}
        inputPlaceholder="Enter rejection reason"
        inputRequired={isReject}
      />
    </>
  );
}

export default BookingActions;
