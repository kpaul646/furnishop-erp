import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useEffect } from 'react';
import { Toaster } from 'react-hot-toast';
import { useAuthStore } from './stores/auth.store';
import AdminLayout from './layouts/AdminLayout';
import PublicLayout from './layouts/PublicLayout';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import PremiumDashboard from './pages/admin/PremiumDashboard';
import ProductsPage from './pages/admin/ProductsPage';
import OrdersPage from './pages/admin/OrdersPage';
import TransfersPage from './pages/admin/TransfersPage';
import AdvertsPage from './pages/admin/AdvertsPage';
import AnalyticsPage from './pages/admin/AnalyticsPage';
import UsersPage from './pages/admin/UsersPage';
import StoresPage from './pages/admin/StoresPage';
import SettingsPage from './pages/admin/SettingsPage';
import POSPage from './pages/admin/POSPage';
import ProfilePage from './pages/admin/ProfilePage';


import MessagesPage from './pages/admin/MessagesPage';
import ChartOfAccountsPage from './pages/admin/finance/ChartOfAccountsPage';
import GeneralLedgerPage from './pages/admin/finance/GeneralLedgerPage';
import TrialBalancePage from './pages/admin/finance/TrialBalancePage';
import FixedAssetsPage from './pages/admin/finance/FixedAssetsPage';
import BudgetingPage from './pages/admin/finance/BudgetingPage';
import AccountsPayablePage from './pages/admin/finance/AccountsPayablePage';
import AccountsReceivablePage from './pages/admin/finance/AccountsReceivablePage';
import CashManagementPage from './pages/admin/finance/CashManagementPage';
import TaxManagementPage from './pages/admin/finance/TaxManagementPage';
import EmployeesPage from './pages/admin/hr/EmployeesPage';
import PositionsPage from './pages/admin/hr/PositionsPage';
import AttendancePage from './pages/admin/hr/AttendancePage';
import LeaveManagementPage from './pages/admin/hr/LeaveManagementPage';
import PayrollPage from './pages/admin/hr/PayrollPage';
import PayslipsPage from './pages/admin/hr/PayslipsPage';
import LeadsPage from './pages/admin/sales/LeadsPage';
import OpportunitiesPage from './pages/admin/sales/OpportunitiesPage';
import PriceListsPage from './pages/admin/sales/PriceListsPage';
import CampaignsPage from './pages/admin/sales/CampaignsPage';
import CommissionsPage from './pages/admin/sales/CommissionsPage';
import CasesPage from './pages/admin/service/CasesPage';
import KnowledgeBasePage from './pages/admin/service/KnowledgeBasePage';
import WarrantyClaimsPage from './pages/admin/service/WarrantyClaimsPage';
import BOMPage from './pages/admin/manufacturing/BOMPage';
import ProductionOrdersPage from './pages/admin/manufacturing/ProductionOrdersPage';
import WorkCentersPage from './pages/admin/manufacturing/WorkCentersPage';
import WorkOrdersPage from './pages/admin/field-service/WorkOrdersPage';
import ProjectsPage from './pages/admin/projects/ProjectsPage';
import ProjectTasksPage from './pages/admin/projects/ProjectTasksPage';
import TimesheetsPage from './pages/admin/projects/TimesheetsPage';
import BIDashboardsPage from './pages/admin/bi/BIDashboardsPage';
import KPIMonitorPage from './pages/admin/bi/KPIMonitorPage';
import ScheduledReportsPage from './pages/admin/bi/ScheduledReportsPage';
import AdvancedReportsPage from './pages/admin/AdvancedReportsPage';
import ShopHomePage from './pages/public/ShopHomePage';
import ShopProductsPage from './pages/public/ShopProductsPage';
import ProductDetailPage from './pages/public/ProductDetailPage';
import AccountPage from './pages/public/AccountPage';

function AdminRoutes() {
  return (
    <Routes>
      <Route index element={<PremiumDashboard />} />
      <Route path="products" element={<ProductsPage />} />
      <Route path="orders" element={<OrdersPage />} />
      <Route path="transfers" element={<TransfersPage />} />
      <Route path="adverts" element={<AdvertsPage />} />
      <Route path="analytics" element={<AnalyticsPage />} />`n      <Route path="reports" element={<AdvancedReportsPage />} />
      <Route path="users" element={<UsersPage />} />
      <Route path="stores" element={<StoresPage />} />
      <Route path="settings" element={<SettingsPage />} />
      <Route path="pos" element={<POSPage />} />
      <Route path="profile" element={<ProfilePage />} />`n
      <Route path="messages" element={<MessagesPage />} />

      {/* Finance Module */}
      <Route path="finance/general-ledger" element={<GeneralLedgerPage />} />
      <Route path="finance/chart-of-accounts" element={<ChartOfAccountsPage />} />
      <Route path="finance/journal-entries" element={<GeneralLedgerPage />} />
      <Route path="finance/trial-balance" element={<TrialBalancePage />} />
      <Route path="finance/accounts-payable" element={<AccountsPayablePage />} />
      <Route path="finance/accounts-receivable" element={<AccountsReceivablePage />} />
      <Route path="finance/fixed-assets" element={<FixedAssetsPage />} />
      <Route path="finance/cash-management" element={<CashManagementPage />} />
      <Route path="finance/budgeting" element={<BudgetingPage />} />
      <Route path="finance/tax-management" element={<TaxManagementPage />} />

      {/* Sales & Marketing */}
      <Route path="sales/leads" element={<LeadsPage />} />
      <Route path="sales/opportunities" element={<OpportunitiesPage />} />
      <Route path="sales/customers" element={<AccountsReceivablePage />} />
      <Route path="sales/price-lists" element={<PriceListsPage />} />
      <Route path="sales/campaigns" element={<CampaignsPage />} />
      <Route path="sales/commissions" element={<CommissionsPage />} />

      {/* HR */}
      <Route path="hr/employees" element={<EmployeesPage />} />
      <Route path="hr/positions" element={<PositionsPage />} />
      <Route path="hr/attendance" element={<AttendancePage />} />
      <Route path="hr/leave-management" element={<LeaveManagementPage />} />
      <Route path="hr/payroll" element={<PayrollPage />} />
      <Route path="hr/payslips" element={<PayslipsPage />} />

      {/* Customer Service */}
      <Route path="service/cases" element={<CasesPage />} />
      <Route path="service/knowledge-base" element={<KnowledgeBasePage />} />
      <Route path="service/warranty-claims" element={<WarrantyClaimsPage />} />

      {/* Manufacturing */}
      <Route path="manufacturing/bom" element={<BOMPage />} />
      <Route path="manufacturing/production-orders" element={<ProductionOrdersPage />} />
      <Route path="manufacturing/work-centers" element={<WorkCentersPage />} />

      {/* Field Service */}
      <Route path="field-service/work-orders" element={<WorkOrdersPage />} />
      <Route path="field-service/scheduling" element={<WorkOrdersPage />} />
      <Route path="field-service/technicians" element={<EmployeesPage />} />

      {/* Projects */}
      <Route path="projects/all-projects" element={<ProjectsPage />} />
      <Route path="projects/tasks" element={<ProjectTasksPage />} />
      <Route path="projects/timesheets" element={<TimesheetsPage />} />

      {/* BI */}
      <Route path="bi/dashboards" element={<BIDashboardsPage />} />
      <Route path="bi/kpi-monitor" element={<KPIMonitorPage />} />
      <Route path="bi/scheduled-reports" element={<ScheduledReportsPage />} />
    </Routes>
  );
}

export default function App() {
  const { fetchUser, isAuthenticated, isLoading, isAdmin } = useAuthStore();

  useEffect(() => { fetchUser(); }, []);

  if (isLoading) {
    return <div className="min-h-screen flex items-center justify-center bg-[#F8FAFC]"><div className="w-10 h-10 border-4 border-[#DBEAFE] border-t-[#2563EB] rounded-full animate-spin" /></div>;
  }

  return (
    <BrowserRouter>
      <Toaster position="top-right" />
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        <Route path="/shop/*" element={
          isAuthenticated && isAdmin ? <Navigate to="/admin" replace /> : (
            <PublicLayout>
              <Routes>
                <Route index element={<ShopHomePage />} />
                <Route path="products" element={<ShopProductsPage />} />
                <Route path="products/:slug" element={<ProductDetailPage />} />
                <Route path="account" element={<AccountPage />} />
              </Routes>
            </PublicLayout>
          )
        } />

        <Route path="/admin/*" element={
          isAuthenticated ? <AdminLayout><AdminRoutes /></AdminLayout> : <Navigate to="/login" replace />
        } />

        <Route path="*" element={<Navigate to="/shop" replace />} />
      </Routes>
    </BrowserRouter>
  );
}



