import { Modal, Form, Input } from "antd";

function StaffFormModal({ open, onCancel, onSubmit, loading }) {
  const [form] = Form.useForm();

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      await onSubmit(values);
      form.resetFields();
    } catch (error) {
      // Validation errors are handled by Ant Design.
    }
  };

  return (
    <Modal
      title="Add Service Staff"
      open={open}
      onCancel={() => {
        form.resetFields();
        onCancel();
      }}
      onOk={handleSubmit}
      confirmLoading={loading}
      okText="Add Staff"
      cancelText="Cancel"
      destroyOnHidden
    >
      <Form form={form} layout="vertical">
        <Form.Item
          label="Full Name"
          name="fullName"
          rules={[
            { required: true, message: "Please enter the staff name" },
          ]}
        >
          <Input placeholder="Enter full name" />
        </Form.Item>

        <Form.Item
          label="Email"
          name="email"
          rules={[
            { required: true, message: "Please enter the email" },
            { type: "email", message: "Please enter a valid email" },
          ]}
        >
          <Input placeholder="Enter email address" />
        </Form.Item>

        <Form.Item label="Phone Number" name="phoneNumber">
          <Input placeholder="Enter phone number" />
        </Form.Item>

        <Form.Item label="Specialization" name="specialization">
          <Input placeholder="e.g. Engine Repair, Brake Service" />
        </Form.Item>
      </Form>
    </Modal>
  );
}

export default StaffFormModal;