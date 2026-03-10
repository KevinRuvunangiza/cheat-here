import type { IconType } from "react-icons";

export interface NavTool {
  id: string;
  label: string;
  icon: IconType;
  path?: string;       // If set, the tool item is a navigable link
  disabled?: boolean;  // If true, renders as coming-soon (no navigation)
}

export interface FeatureCard {
  id: string;
  icon: IconType;
  status: "LIVE NOW" | "COMING SOON";
  statusColor: string;
  title: string;
  tagline: string;
  body: string;
  badge?: string;
  span?: "wide" | "normal";
  path?: string; // Route to navigate to when clicking the CTA
}