import { AppSidebar } from "@/components/app-sidebar"
import { TeamMembers } from "@/components/team-members"
import { SiteHeader } from "@/components/site-header"
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar"
import { TooltipProvider } from "@/components/ui/tooltip"

export default function TeamPage() {
  return (
    <TooltipProvider>
      <SidebarProvider
        style={
          {
            "--sidebar-width": "calc(var(--spacing) * 72)",
            "--header-height": "calc(var(--spacing) * 12)",
          } as React.CSSProperties
        }
      >
        <AppSidebar variant="inset" />
        <SidebarInset>
          <SiteHeader title="Team" />
          <div className="flex flex-1 flex-col p-6">
            <TeamMembers />
          </div>
        </SidebarInset>
      </SidebarProvider>
    </TooltipProvider>
  )
}
