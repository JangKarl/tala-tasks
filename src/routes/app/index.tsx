import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { AppSidebar } from "./../../components/app-sidebar";
import { SidebarProvider, SidebarTrigger } from "./../../components/ui/sidebar";
import { getCurrentUser } from "./../../lib/firebase/auth";

export const Route = createFileRoute("/app/")({
  beforeLoad: async () => {
    const user = await getCurrentUser();

    if (!user) {
      throw redirect({
        to: "/login",
      });
    }
  },
  component: AppLayout,
});

function AppLayout() {
  return (
    <SidebarProvider>
      <AppSidebar />
      <main className="w-full">
        <SidebarTrigger />
        <Outlet />
      </main>
    </SidebarProvider>
  );
}
