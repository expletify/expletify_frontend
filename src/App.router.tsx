import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import {
  Dashboard,
  EmailVerificationPage,
  ForgotPasswordPage,
  HomePage,
  LoginPage,
  LogoutPage,
  NotFoundPage,
  RegisterPage,
  RequestaDemoPage,
  ResetPasswordPage,
  Support,
  SubscriptionSelectionPage,
  BillingPage,
  UsagePage,
  SettingsPage,
} from '@components/pages';
import { Layout, UserProfile } from '@components/templates';
import { Home } from './website/pages/home';
import { SchoolFormPage } from './website/pages/school-form/student-id-card';
import { StudentAdmissionPage } from './website/pages/school-form/student-admission';
import { StudentAdmissionBilingualPage } from './website/pages/school-form/student-admission-bilingual';
import { SchoolAdminLoginPage } from './website/pages/school-form/school-admin-login';
import { SchoolAdminDashboardPage } from './website/pages/school-form/school-admin-dashboard';
import { SuperAdminLoginPage } from './website/pages/super-admin/super-admin-login';
import { SuperAdminDashboardPage } from './website/pages/super-admin/super-admin-dashboard';
import { TermsAndConditionsPage } from './website/pages/terms-and-conditions';
import { PrivacyPolicyPage } from './website/pages/privacy-policy';
import BulkUserUpload from '@components/organisms/bulk-user-upload/bulk-user-upload.organism';
//import { SubscriptionPlan } from '@components/organisms/subscription-plan/subscription-plan.organism';
import OCRPage from '@components/pages/ocr-demo';
import {
  ConfigurationLayout,
  DomainList,
  DocumentTypeList,
  DocumentTypeDetail,
  FormList,
  FormDetail
} from '@components/organisms/configuration';
import { Navigate } from 'react-router-dom';

function AppRouter() {
  return (
    <div className="w-full h-screen">
      <Router>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/home" element={<HomePage />} />
          <Route path="/school/:schoolId" element={<SchoolFormPage />} />
          <Route path="/school/:schoolId/admission" element={<StudentAdmissionPage />} />
          <Route path="/school/:schoolId/admission-marathi" element={<StudentAdmissionBilingualPage />} />
          <Route path="/school/admin/sign-in" element={<SchoolAdminLoginPage />} />
          <Route path="/school/:schoolId/admin/dashboard" element={<SchoolAdminDashboardPage />} />
          <Route path="/super-admin/sign-in" element={<SuperAdminLoginPage />} />
          <Route path="/super-admin/dashboard" element={<SuperAdminDashboardPage />} />
          <Route path="/terms-and-conditions" element={<TermsAndConditionsPage />} />
          <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
          <Route path="/sign-in" element={<LoginPage />} />
          <Route path="/sign-up" element={<RegisterPage />} />
          <Route path="/sign-out" element={<LogoutPage />} />
          <Route path="/verify-email" element={<EmailVerificationPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/reset-password" element={<ResetPasswordPage />} />
          <Route path="/request-demo" element={<RequestaDemoPage />} />

          <Route path="/subscription" element={<Navigate to="/billing" replace />} />

          {/* feature routes */}
          <Route path="/" element={<Layout />}>
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="ocr" element={<OCRPage />} />
            <Route path="user/profile" element={<UserProfile />} />
            <Route path="support" element={<Support />} />
            <Route path="usage" element={<UsagePage />} />
            <Route path="settings" element={<SettingsPage />} />
            <Route path="billing" element={<BillingPage />} />
            <Route path="subscription" element={<Navigate to="/billing" replace />} />

            {/* Configuration Routes */}
            <Route path="configuration" element={<ConfigurationLayout />}>
              <Route index element={<Navigate to="domains" replace />} />
              <Route path="domains" element={<DomainList />} />
              <Route path="document-types" element={<DocumentTypeList />} />
              <Route path="document-types/:id" element={<DocumentTypeDetail />} />
              <Route path="forms" element={<FormList />} />
              <Route path="forms/:id" element={<FormDetail />} />
            </Route>
          </Route>

          {/* not found when no match */}
          <Route path="*" element={<NotFoundPage />} />

          {/* bulk user upload */}
          <Route path="/uploadbulkusers" element={<BulkUserUpload />} />
        </Routes>
      </Router>
    </div>
  );
}

export default AppRouter;
