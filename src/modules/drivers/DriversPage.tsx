import { Outlet, useLocation, useNavigate } from "react-router-dom";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

const DriversPage = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const basePath = location.pathname.startsWith("/admin")
    ? "/admin/drivers"
    : "/company/drivers";
  const activeTab = location.pathname.endsWith("/assignments")
    ? "assignments"
    : location.pathname.endsWith("/reports")
      ? "reports"
      : "verifications";

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-card-foreground">Drivers</h1>
        <p className="text-muted-foreground text-sm mt-1">
          Verify driver applications and manage vehicle assignments.
        </p>
      </div>

      <Tabs
        value={activeTab}
        onValueChange={(v) => navigate(`${basePath}/${v}`)}
        className="w-full"
      >
        <TabsList
          variant="line"
          className="h-auto w-full justify-start gap-0 rounded-none bg-transparent p-0"
        >
          <TabsTrigger
            value="verifications"
            className="flex-none rounded-none px-4 pb-3 pt-2 text-foreground after:opacity-100 after:bg-border data-active:after:bg-foreground group-data-horizontal/tabs:after:bottom-0"
          >
            Verifications
          </TabsTrigger>
          <TabsTrigger
            value="assignments"
            className="flex-none rounded-none px-4 pb-3 pt-2 text-foreground after:opacity-100 after:bg-border data-active:after:bg-foreground group-data-horizontal/tabs:after:bottom-0"
          >
            Vehicle Assignments
          </TabsTrigger>
          <TabsTrigger
            value="reports"
            className="flex-none rounded-none px-4 pb-3 pt-2 text-foreground after:opacity-100 after:bg-border data-active:after:bg-foreground group-data-horizontal/tabs:after:bottom-0"
          >
            Reports
          </TabsTrigger>
        </TabsList>
      </Tabs>

      <Outlet />
    </div>
  );
};

export default DriversPage;
