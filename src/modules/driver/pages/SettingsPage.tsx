import { useState } from "react";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import ProfileTab from "./settings/ProfileTab";
import LeaveManagement from "./settings/LeaveManagement";

const SettingsPage = () => {
  const [activeTab, setActiveTab] = useState("profile");

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Settings</h1>
        <p className="text-muted-foreground">
          Manage your account settings and preferences here.
        </p>
      </div>

      {/* Tabs */}
      <Tabs
        value={activeTab}
        onValueChange={setActiveTab}
        className="space-y-6"
      >
        <TabsList
          variant="line"
          className="h-auto w-full justify-start gap-0 rounded-none bg-transparent p-0"
        >
          <TabsTrigger
            value="profile"
            className="flex-none rounded-none px-4 pb-3 pt-2 text-foreground after:opacity-100 after:bg-border data-active:after:bg-foreground group-data-horizontal/tabs:after:bottom-0"
          >
            Profile
          </TabsTrigger>

          <TabsTrigger
            value="leave"
            className="flex-none rounded-none px-4 pb-3 pt-2 text-foreground after:opacity-100 after:bg-border data-active:after:bg-foreground group-data-horizontal/tabs:after:bottom-0"
          >
            Leave
          </TabsTrigger>
        </TabsList>

        {/* Content */}

        {/* Profile Tab */}
        <TabsContent value="profile" className="">
          <ProfileTab />
        </TabsContent>

        {/* Leave Tab */}
         <TabsContent value="leave" className="space-y-6">
          <LeaveManagement />
        </TabsContent> 
      </Tabs>
    </div>
  );
};

export default SettingsPage;