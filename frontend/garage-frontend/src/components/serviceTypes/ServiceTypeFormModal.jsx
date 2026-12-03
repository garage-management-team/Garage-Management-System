import { Modal, Form, Input, InputNumber, Switch } from "antd";
import { useEffect } from "react";

function ServiceTypeFormModal({
  open,
  editingService,
  onCancel,
  onSave,
}) {
  const [form] = Form.useForm();

  useEffect(() => {
    if (open) {
      if (editingService) {
        form.setFieldsValue(editingService);
      } else {
        form.resetFields();
        form.setFieldsValue({
          active: true,
          estimatedDurationMinutes: 60,
          price: 0,
        });
      }
    }
  }, [open, editingService, form]);

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      onSave(values);
    } catch (error) {
      // Ant Design displays validation errors.
    }
  };

  return (
    <Modal
      title={editingService ? "Edit Service Type" : "Add New Service Type"}
      open={open}
      onCancel={onCancel}
      onOk={handleSubmit}
      okText={editingService ? "Save Changes" : "Add Service"}
      cancelText="Cancel"
      destroyOnHidden
    >
      <Form form={form} layout="vertical" className="mt-4">
        <Form.Item
          label="Service Name"
          name="serviceName"
          rules={[
            { required: true, message: "Please enter the service name." },
            { max: 100, message: "Maximum 100 characters allowed." },
          ]}
        >
          <Input placeholder="e.g. Oil Change" />
        </Form.Item>

        <Form.Item
          label="Description"
          name="description"
          rules={[
            { required: true, message: "Please enter a description." },
          ]}
        >
          <Input.TextArea
            rows={3}
            placeholder="Describe the service..."
          />
        </Form.Item>

        <Form.Item
          label="Estimated Duration (Minutes)"
          name="estimatedDurationMinutes"
          rules={[
            { required: true, message: "Please enter the duration." },
            {
              type: "number",
              min: 1,
              message: "Duration must be greater than zero.",
            },
          ]}
        >
          <InputNumber className="w-full" min={1} />
        </Form.Item>

        <Form.Item
          label="Price (LKR)"
          name="price"
          rules={[
            { required: true, message: "Please enter the price." },
            {
              type: "number",
              min: 0,
              message: "Price cannot be negative.",
            },
          ]}
        >
          <InputNumber
            className="w-full"
            min={0}
            precision={2}
            formatter={(value) =>
              value === undefined || value === null ? "" : `LKR ${value}`
            }
            parser={(value) => value?.replace(/LKR\s?|(,*)/g, "")}
          />
        </Form.Item>

        <Form.Item
          label="Active Status"
          name="active"
          valuePropName="checked"
        >
          <Switch checkedChildren="Active" unCheckedChildren="Inactive" />
        </Form.Item>
      </Form>
    </Modal>
  );
}

export default ServiceTypeFormModal;
