import {
  TbQuote,
  TbScan,
  TbWand,
  TbLayout2,
} from "react-icons/tb";
import type { NavTool, FeatureCard } from "../types";

export const NAV_TOOLS: NavTool[] = [
  { id: "referencer", label: "Referencer", icon: TbQuote,   path: "/referencer" },
  { id: "detector",   label: "AI Detector", icon: TbScan,   path: "/detector" },
  { id: "humanizer",  label: "AI Humanizer", icon: TbWand,  disabled: true },
  { id: "editor",     label: "Unified Editor", icon: TbLayout2, disabled: true },
];

export const FEATURES: FeatureCard[] = [
  {
    id: "referencer",
    icon: TbQuote,
    status: "LIVE NOW",
    statusColor: "#4ade80",
    title: "The Referencer",
    tagline: "Instant. Flawless. Free.",
    body: "Harvard, APA, IEEE, Chicago — generated in seconds. Stop wasting hours formatting citations your lecturer will barely read.",
    badge: "100% Free",
    span: "wide",
    path: "/referencer",
  },
  {
    id: "detector",
    icon: TbScan,
    status: "WORK IN PROGRESS",
    statusColor: "#8b5cf6",
    title: "AI Detector",
    tagline: "Know what Turnitin knows before you submit.",
    body: "Run your work through the same lens the university uses. See your risk score. Fix it before it's too late.",
    path: "/detector",
  },
  {
    id: "humanizer",
    icon: TbWand,
    status: "COMING SOON",
    statusColor: "#facc15",
    title: "AI Humanizer",
    tagline: "Bypass the bots.",
    body: "Pay-as-you-go via SnapScan. No subscriptions, no bullshit. Turn AI slop into something that reads like you actually tried.",
  },
  {
    id: "editor",
    icon: TbLayout2,
    status: "COMING SOON",
    statusColor: "#facc15",
    title: "Unified Editor",
    tagline: "Everything in one macOS-style workspace.",
    body: "Write, cite, detect, humanize — all inside one clean interface. Like a war room for your degree.",
    span: "wide",
  },
];