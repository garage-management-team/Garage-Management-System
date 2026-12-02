import { Layout } from "antd";
import { Outlet } from "react-router-dom";

import Sidebar from "./Sidebar";
import Header from "./Header";

const { Content } = Layout;

function MainLayout() {
  return (
    <Layout className="min-h-screen">

      {/* Sidebar */}
      <Sidebar />

      {/* Main Content Area */}
      <Layout>

        {/* Header */}
        <Header />

        {/* Page Content */}
        <Content className="p-6 bg-gray-50">
          <Outlet />
        </Content>

      </Layout>
    </Layout>
  );
}

export default MainLayout;