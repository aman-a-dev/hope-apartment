"use client";

import { useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  IconBuildingSkyscraper,
  IconChartBar,
  IconCreditCard,
  IconDatabase,
  IconHome,
  IconLayoutDashboard,
  IconLogout,
  IconReceipt,
  IconShieldLock,
  IconSubscript,
  IconUser,
} from "@tabler/icons-react";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarRail,
  SidebarSeparator,
  SidebarTrigger,
  useSidebar,
} from "@/components/ui/sidebar";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { authClient } from "@/lib/auth-client";

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  image?: string | null;
  role: string;
  telegramUsername?: string | null;
}

const ADMIN_NAV = [
  { label: "Overview", href: "/admin", icon: IconChartBar },
  { label: "Users", href: "/admin/users", icon: IconUser },
  { label: "Apartments", href: "/admin/apartments", icon: IconBuildingSkyscraper },
  { label: "Plans & prices", href: "/admin/plans", icon: IconCreditCard },
  { label: "Subscriptions", href: "/admin/subscriptions", icon: IconSubscript },
  { label: "Payments", href: "/admin/payments", icon: IconReceipt },
  { label: "Installments", href: "/admin/installments", icon: IconCreditCard },
  { label: "Notifications", href: "/admin/notifications", icon: IconShieldLock },
  { label: "Database", href: "/admin/database", icon: IconDatabase },
];

function initials(name: string) {
  return name
    .split(" ")
    .map((p) => p[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

/** Closes the mobile sidebar drawer whenever the route changes. */
function CloseMobileSidebarOnNavigate() {
  const pathname = usePathname();
  const { isMobile, setOpenMobile } = useSidebar();
  useEffect(() => {
    if (isMobile) setOpenMobile(false);
  }, [pathname, isMobile, setOpenMobile]);
  return null;
}

export function AdminShell({
  user,
  children,
}: {
  user: AdminUser;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();

  const signOut = async () => {
    await authClient.signOut();
    router.push("/");
    router.refresh();
  };

  return (
    <SidebarProvider>
      <CloseMobileSidebarOnNavigate />
      <Sidebar collapsible="icon">
        <SidebarHeader>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton size="lg" tooltip="Hope Apartments Admin">
                <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                  <IconShieldLock size={17} />
                </span>
                <span className="grid flex-1 text-left text-sm leading-tight">
                  <span className="truncate font-semibold">Hope Admin</span>
                  <span className="truncate text-xs text-muted-foreground">
                    Protected · Admin only
                  </span>
                </span>
                <Badge variant="secondary">ADMIN</Badge>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarHeader>

        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupLabel>Manage</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {ADMIN_NAV.map((item) => {
                  const active =
                    item.href === "/admin"
                      ? pathname === "/admin"
                      : pathname.startsWith(item.href);
                  const Icon = item.icon;
                  return (
                    <SidebarMenuItem key={item.href}>
                      <SidebarMenuButton
                        render={<Link href={item.href} />}
                        isActive={active}
                        tooltip={item.label}
                      >
                        <Icon size={17} />
                        <span>{item.label}</span>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  );
                })}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>

          <SidebarGroup>
            <SidebarGroupLabel>Go to</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                <SidebarMenuItem>
                  <SidebarMenuButton
                    render={<Link href="/dashboard" />}
                    tooltip="My dashboard"
                  >
                    <IconLayoutDashboard size={17} />
                    <span>My dashboard</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <SidebarMenuButton
                    render={<Link href="/" />}
                    tooltip="Public site"
                  >
                    <IconHome size={17} />
                    <span>Public site</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>

        <SidebarFooter>
          <SidebarSeparator />
          <SidebarMenu>
            <SidebarMenuItem>
              <div className="flex items-center gap-2 px-2 py-1.5">
                <Avatar size="sm">
                  {user.image ? <AvatarImage src={user.image} alt={user.name} /> : null}
                  <AvatarFallback>{initials(user.name)}</AvatarFallback>
                </Avatar>
                <span className="min-w-0 flex-1 leading-tight">
                  <span className="block truncate text-sm font-medium">{user.name}</span>
                  <span className="block truncate text-xs text-muted-foreground">
                    {user.telegramUsername ? `@${user.telegramUsername}` : user.email}
                  </span>
                </span>
                <button
                  type="button"
                  onClick={signOut}
                  aria-label="Sign out"
                  className="rounded-md p-1.5 text-muted-foreground transition hover:bg-accent hover:text-foreground"
                >
                  <IconLogout size={16} />
                </button>
              </div>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarFooter>
        <SidebarRail />
      </Sidebar>

      <SidebarInset>
        <header className="flex h-14 items-center gap-2 border-b border-border px-4">
          <SidebarTrigger />
          <span className="text-sm font-medium capitalize text-muted-foreground">
            {pathname === "/admin"
              ? "Overview"
              : pathname.replace("/admin", "").split("/")[1]?.replace(/-/g, " ") ?? "Admin"}
          </span>
          <Badge variant="outline" className="ml-auto hidden sm:inline-flex">
            <IconShieldLock size={12} /> Admin only
          </Badge>
        </header>
        <div className="flex-1 space-y-6 p-4 md:p-6">{children}</div>
      </SidebarInset>
    </SidebarProvider>
  );
}
