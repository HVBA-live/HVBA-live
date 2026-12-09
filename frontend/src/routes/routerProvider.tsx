import { createBrowserRouter, Outlet } from "react-router";
import LawyerPortal from "../pages/lawyer&burgerPortal";
import JudgePortal from "../pages/judgePortal";
import LandingPage from "../pages/landing-page";
import Profile from "../pages/profile";
import AppLayout from "../components/layout/AppLayout";
import AdminPortal from "../pages/adminPortal";
import PolicePortal from "../pages/policePortal";
import RequireAuth from "../auth/RequireAuth";
import NotFoundPage from "../pages/not-found";
import GriffiePortal from "../pages/griffiePortal";

const Root = () => {
  return (
    <>
      <Outlet />
    </>
  );
};

const router = createBrowserRouter([
  {
    path: "/",
    element: <Root />,
    children: [
      {
        index: true,
        element: <LandingPage />,
      },
      {
        element: (
          <RequireAuth>
            <AppLayout />
          </RequireAuth>
        ),
        children: [
          {
            path: "user",
            element: (
              <RequireAuth allowedRoles={["gebruiker"]}>
                <LawyerPortal />
              </RequireAuth>
            ),
          },
          {
            path: "judge",
            element: (
              <RequireAuth allowedRoles={["justitie"]}>
                <JudgePortal />
              </RequireAuth>
            ),
          },
          {
            path: "police",
            element: (
              <RequireAuth allowedRoles={["politie"]}>
                <PolicePortal />
              </RequireAuth>
            ),
          },
          {
            path: "griffie",
            element: (
              <RequireAuth allowedRoles={["griffie"]}>
                <GriffiePortal />
              </RequireAuth>
            ),
          },
          {
            path: "admin",
            element: (
              <RequireAuth allowedRoles={["admin"]}>
                <AdminPortal />
              </RequireAuth>
            ),
          },
          {
            path: "profile",
            element: <Profile />,
          },
          {
            path: "*",
            element: <NotFoundPage />,
          },
        ],
      },
    ],
  },
]);

export default router;
