import { Modal, Input } from "antd";

const { TextArea } = Input;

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

  // Rejection reason input props
  inputVisible = false,
  inputValue = "",
  onInputChange,
  inputPlaceholder = "Enter reason",
  inputRequired = false,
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
        disabled: inputRequired && !inputValue.trim(),
      }}
      centered
    >
      <p className="text-gray-600 mb-4">
        {description}
      </p>

      {inputVisible && (
        <TextArea
          value={inputValue}
          onChange={onInputChange}
          placeholder={inputPlaceholder}
          rows={4}
          maxLength={500}
          showCount
        />
      )}
    </Modal>
  );
}

export default ConfirmModal;