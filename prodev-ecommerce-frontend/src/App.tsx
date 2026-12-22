import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import CatalogPage from "./pages/CatalogPage";
import ProductDetailPage from "./pages/ProductDetailPage";
import StaffLoginPage from "./pages/StaffLoginPage";
import StaffDashboardPage from "./pages/StaffDashboardPage";
import LegalPoliciesPage from "./pages/LegalPoliciesPage";
import CustomerAuthPage from "./pages/CustomerAuthPage";
import AccountPage from "./pages/AccountPage";
import TrackOrderPage from "./pages/TrackOrderPage";

const App: React.FC = () => {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<CatalogPage />} />
        <Route path="/products/:slug" element={<ProductDetailPage />} />
        <Route path="/staff/login" element={<StaffLoginPage />} />
        <Route path="/staff/dashboard" element={<StaffDashboardPage />} />
        <Route path="/legal" element={<LegalPoliciesPage />} />
        <Route path="/login" element={<CustomerAuthPage mode="login" />} />
        <Route path="/signup" element={<CustomerAuthPage mode="signup" />} />
        <Route path="/account" element={<AccountPage />} />
        <Route path="/track-order" element={<TrackOrderPage />} />
      </Routes>
    </BrowserRouter>
  );
};

export default App;
