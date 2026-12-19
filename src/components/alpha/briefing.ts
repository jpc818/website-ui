export const briefingRoles = [
  { id: "allocator", label: "Institutional allocator" },
  { id: "family-office", label: "Family office" },
  { id: "quant", label: "Quantitative researcher" },
  { id: "individual", label: "Individual trader" },
] as const;

export type BriefingRole = (typeof briefingRoles)[number]["id"];

export const isBriefingRole = (value: unknown): value is BriefingRole =>
  briefingRoles.some((role) => role.id === value);

export const briefingHeardFrom = [
  { id: "search", label: "Search engine" },
  { id: "social", label: "Social media" },
  { id: "friend", label: "Friend or colleague" },
  { id: "article", label: "Article or newsletter" },
  { id: "event", label: "Event or talk" },
  { id: "other", label: "Other" },
] as const;

export type BriefingHeardFrom = (typeof briefingHeardFrom)[number]["id"];

export const isBriefingHeardFrom = (value: unknown): value is BriefingHeardFrom =>
  briefingHeardFrom.some((option) => option.id === value);

export const BRIEFING_NAME_MAX = 120;
export const BRIEFING_FIRM_MAX = 160;
export const BRIEFING_HEARD_FROM_OTHER_MAX = 120;
