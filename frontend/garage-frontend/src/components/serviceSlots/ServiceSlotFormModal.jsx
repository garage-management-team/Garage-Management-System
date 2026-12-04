import { useEffect } from "react";
import {
  Modal,
  Form,
  Select,
  DatePicker,
  TimePicker,
  InputNumber,
  message,
} from "antd";
import dayjs from "dayjs";

function ServiceSlotFormModal({
  open,
  onCancel,
  onSave,
  serviceTypes = [],
  editingSlot = null,
}) {
  const [form] = Form.useForm();

  const isEditing = Boolean(editingSlot);

  useEffect(() => {
    if (open) {
      form.resetFields();

      if (editingSlot) {
        form.setFieldsValue({
          serviceTypeId: editingSlot.serviceTypeId,
          slotDate: dayjs(editingSlot.slotDate),
          startTime: dayjs(
            `2000-01-01T${editingSlot.startTime}`
          ),
          vehicleCapacity: editingSlot.vehicleCapacity,
        });
      }
    }
  }, [open, editingSlot, form]);

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();

      const slotData = {
        serviceTypeId: values.serviceTypeId,
        slotDate: values.slotDate.format("YYYY-MM-DD"),
        startTime: values.startTime.format("HH:mm:ss"),
        vehicleCapacity: values.vehicleCapacity,
      };

      await onSave(slotData);
    } catch (error) {
      if (error.errorFields) {
        return;
      }

      message.error(
        isEditing
          ? "Failed to update service slot"
          : "Failed to create service slot"
      );
    }
  };

  return (
    <Modal
      title={
        <span className="text-lg font-semibold text-violet-700">
          {isEditing ? "Edit Service Slot" : "Add Service Slot"}
        </span>
      }
      open={open}
      onCancel={onCancel}
      onOk={handleSubmit}
      okText={isEditing ? "Save Changes" : "Create Slot"}
      cancelText="Cancel"
      okButtonProps={{
        className: "!bg-violet-600 hover:!bg-violet-700",
      }}
      destroyOnHidden
    >
      <Form form={form} layout="vertical" className="mt-5">
        <Form.Item
          label="Service Type"
          name="serviceTypeId"
          rules={[
            {
              required: true,
              message: "Please select a service type",
            },
          ]}
        >
          <Select
            size="large"
            placeholder="Select service type"
            options={serviceTypes
              .filter((service) => service.active)
              .map((service) => ({
                label: service.serviceName,
                value: service.serviceTypeId,
              }))}
          />
        </Form.Item>

        <Form.Item
          label="Slot Date"
          name="slotDate"
          rules={[
            {
              required: true,
              message: "Please select a date",
            },
          ]}
        >
          <DatePicker
            size="large"
            className="w-full"
            format="YYYY-MM-DD"
            disabledDate={(date) =>
              date.isBefore(dayjs().startOf("day"))
            }
          />
        </Form.Item>

        <Form.Item
          label="Start Time"
          name="startTime"
          rules={[
            {
              required: true,
              message: "Please select a start time",
            },
          ]}
        >
          <TimePicker
            size="large"
            className="w-full"
            format="HH:mm"
            minuteStep={15}
          />
        </Form.Item>

        <Form.Item
          label="Vehicle Capacity"
          name="vehicleCapacity"
          rules={[
            {
              required: true,
              message: "Please enter vehicle capacity",
            },
          ]}
        >
          <InputNumber
            size="large"
            min={1}
            max={100}
            className="w-full"
            placeholder="Enter vehicle capacity"
          />
        </Form.Item>
      </Form>
    </Modal>
  );
}

export default ServiceSlotFormModal;
