import type { IconType } from "react-icons";
import {
  TbCode,
  TbPalette,
  TbBolt,
  TbBrain,
} from "react-icons/tb";

export interface TeamMember {
  id: string;
  handle: string;
  role: string;
  bio: string;
  icon: IconType;
  tags: string[];
}

export const MANIFESTO_LINES: string[] = [
  "We got tired of pretending.",
  "Tired of watching students drown in formatting guides while AI sits right there.",
  "Tired of the gap between what universities teach and what the real world demands.",
  "So we built the thing nobody wanted to admit they needed.",
  "We are Monolith. We don't apologise for what we make.",
  "We just make it work.",
];

export const TEAM: TeamMember[] = [
  {
    id: "01",
    handle: "arc",
    role: "Architect & Founder",
    bio: "Designed the system. Hates unnecessary complexity. Believes every great product starts with a decision to stop tolerating bad ones.",
    icon: TbBrain,
    tags: ["Systems", "Product", "Vision"],
  },
  {
    id: "02",
    handle: "volt",
    role: "Lead Engineer",
    bio: "Writes code that reads like prose. If it's not fast, it's not done. Responsible for making the impossible feel instant.",
    icon: TbBolt,
    tags: ["React", "TypeScript", "Performance"],
  },
  {
    id: "03",
    handle: "kai",
    role: "Design & Frontend",
    bio: "Obsessed with the pixel between good and perfect. Every shadow, every radius, every transition — intentional. Always.",
    icon: TbPalette,
    tags: ["UI/UX", "Motion", "Systems"],
  },
  {
    id: "04",
    handle: "null",
    role: "AI & Infrastructure",
    bio: "Lives in the backend. Speaks to models the way others speak to compilers. Makes the AI do exactly what it's told.",
    icon: TbCode,
    tags: ["AI", "Infrastructure", "APIs"],
  },
];

export const STATS = [
  { value: "4",    label: "People" },
  { value: "∞",   label: "Late nights" },
  { value: "1",    label: "Mission" },
  { value: "0",    label: "Compromises" },
];