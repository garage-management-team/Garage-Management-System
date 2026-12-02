import { useState } from "react";
import { Button } from "antd";
import ConfirmModal from "../../components/common/ConfirmModal";

function Bookings() {
  const [modalOpen, setModalOpen] = useState(false);

  const handleConfirm = () => {
    console.log("Booking rejected!");
    setModalOpen(false);
  };

  return (
    <div>
      <Button
        danger
        onClick={() => setModalOpen(true)}
      >
        Reject Booking
      </Button>

      <ConfirmModal
        open={modalOpen}
        title="Reject Booking"
        description="Are you sure you want to reject this booking?"
        confirmText="Yes, Reject"
        cancelText="Cancel"
        onConfirm={handleConfirm}
        onCancel={() => setModalOpen(false)}
        danger
      />
    </div>
  );
}

export default Bookings;