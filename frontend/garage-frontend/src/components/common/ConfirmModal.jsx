import { Modal } from "antd";

function ConfirmModal({
  open,
  title = "Are you sure?",
  description = "Are you sure you want to continue?",
  confirmText = "Confirm",
  cancelText = "Cancel",
  onConfirm,
  onCancel,
  confirmLoading = false,
  danger = false,
}) {
  return (
    <Modal
      open={open}
      title={title}
      onOk={onConfirm}
      onCancel={onCancel}
      okText={confirmText}
      cancelText={cancelText}
      confirmLoading={confirmLoading}
      okButtonProps={{
        danger: danger,
        className: danger ? "" : "!bg-[#6338D8]",
      }}
      centered
    >
      <p className="text-gray-600">
        {description}
      </p>
    </Modal>
  );
}

export default ConfirmModal;