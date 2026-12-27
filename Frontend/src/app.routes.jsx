/* eslint-disable react-refresh/only-export-components */
import { lazy, Suspense } from "react";
import { createBrowserRouter, Navigate, Outlet, ScrollRestoration } from "react-router-dom";
import RouteError from "./components/RouteError";
import { Loading } from "./components/ui";
import GuestRoute from "./features/auth/pages/GuestRoute";
import ProtectedRoute from "./features/auth/pages/ProtectedRoute";
import Landing from "./features/landing/Landing";

const Login = lazy(() => import("./features/auth/pages/Login"));
const Register = lazy(() => import("./features/auth/pages/Register"));
const ForgotPassword = lazy(() => import("./features/auth/pages/ForgotPassword"));
const ResetPassword = lazy(() => import("./features/auth/pages/ResetPassword"));
const VerifyEmail = lazy(() => import("./features/auth/pages/VerifyEmail"));
const PrivacyPolicy = lazy(() => import("./features/privacy/PrivacyPolicy"));
const WorkspaceLayout = lazy(() => import("./features/auth/pages/WorkspaceLayout"));
const Dashboard = lazy(() => import("./features/auth/pages/Dashboard"));
const InterviewPrep = lazy(() => import("./features/auth/pages/InterviewPrep"));
const ResumeBuilderPage = lazy(() => import("./features/auth/pages/ResumeBuilderPage"));
const Roadmap = lazy(() => import("./features/auth/pages/Roadmap"));
const Applications = lazy(() => import("./features/applications/Applications"));
const Settings = lazy(() => import("./features/settings/Settings"));
const Onboarding = lazy(() => import("./features/onboarding/Onboarding"));
const ExploreRoute = lazy(() => import("./features/explore/ExploreRoute"));

function Root() {
  return (
    <Suspense fallback={<main className="screen-message"><Loading /></main>}>
      <Outlet />
      <ScrollRestoration />
    </Suspense>
  );
}

const guest = (element, signedInTo) => <GuestRoute signedInTo={signedInTo}>{element}</GuestRoute>;

export const router = createBrowserRouter([
  {
    element: <Root />,
    errorElement: <RouteError />,
    children: [
      { path: "/", element: <Landing /> },
      { path: "/explore", element: <ExploreRoute /> },
      { path: "/privacy", element: <PrivacyPolicy /> },
      { path: "/login", element: guest(<Login />) },
      { path: "/register", element: guest(<Register />) },
      { path: "/forgot-password", element: guest(<ForgotPassword />) },
      { path: "/reset-password", element: guest(<ResetPassword />) },
      { path: "/verify-email", element: guest(<VerifyEmail />, "/welcome") },
      {
        element: <ProtectedRoute />,
        children: [
          { path: "/welcome", element: <Onboarding /> },
          {
            element: <WorkspaceLayout />,
            children: [
              { path: "/dashboard", element: <Dashboard /> },
              { path: "/roadmap", element: <Roadmap /> },
              { path: "/interview-prep", element: <InterviewPrep /> },
              { path: "/resume-builder", element: <ResumeBuilderPage /> },
              { path: "/applications", element: <Applications /> },
              { path: "/settings", element: <Settings /> },
            ],
          },
        ],
      },
      { path: "*", element: <Navigate to="/" replace /> },
    ],
  },
]);
