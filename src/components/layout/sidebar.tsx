"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { 
  LayoutDashboard, 
  Search, 
  Bot, 
  MapPin, 
  Star, 
  Share2, 
  Megaphone, 
  MessageSquareWarning, 
  Activity, 
  ShieldAlert,
  Settings
} from "lucide-react";
import { cn } from "@/lib/utils";

const navigation = [
  { name: 'Overview', href: '/overview', icon: LayoutDashboard },
  { name: 'SEO Intelligence', href: '/seo', icon: Search },
  { name: 'AI Visibility', href: '/ai-visibility', icon: Bot },
  { name: 'GEO / AEO', href: '/geo', icon: MapPin },
  { name: 'Review Intelligence', href: '/reviews', icon: Star },
  { name: 'Social Intelligence', href: '/social', icon: Share2 },
  { name: 'Local SEO', href: '/local', icon: Activity },
  { name: 'Brand Mentions', href: '/mentions', icon: MessageSquareWarning },
  { name: 'PR Intelligence', href: '/pr', icon: Megaphone },
  { name: 'Competitor Intelligence', href: '/competitors', icon: ShieldAlert },
  { name: 'Risk Detection', href: '/risk', icon: ShieldAlert },
];

export function Sidebar() {
  const pathname = usePathname();
  
  return (
    <div className="flex h-full w-64 flex-col border-r bg-card px-4 py-6">
      <div className="flex items-center gap-2 px-2 mb-8">
        <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center">
          <Activity className="h-5 w-5 text-primary-foreground" />
        </div>
        <span className="text-lg font-semibold tracking-tight">BrandScope AI</span>
      </div>
      
      <div className="flex-1 space-y-1">
        {navigation.map((item) => (
          <Link
            key={item.name}
            href={item.href}
            className={cn(
              "flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium transition-colors",
              pathname === item.href 
                ? "bg-accent/10 text-accent" 
                : "text-muted-foreground hover:bg-accent/5 hover:text-foreground"
            )}
          >
            <item.icon className="h-4 w-4" />
            {item.name}
          </Link>
        ))}
      </div>
      
      <div className="mt-auto pt-6 space-y-1 border-t">
        <Link
          href="/settings"
          className="flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium text-muted-foreground hover:bg-accent/5 hover:text-foreground transition-colors"
        >
          <Settings className="h-4 w-4" />
          Settings
        </Link>
      </div>
    </div>
  );
}
