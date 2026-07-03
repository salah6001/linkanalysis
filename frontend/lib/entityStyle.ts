import type { EntityType, RelationshipType } from "./types";

export const ENTITY_STYLE: Record<EntityType, { color: string; glyph: string }> = {
  Person: { color: "#ff8a3d", glyph: "P" },
  Organization: { color: "#5fa8d9", glyph: "O" },
  Domain: { color: "#9f7fd9", glyph: "D" },
  Infrastructure: { color: "#d95f9f", glyph: "I" },
  SocialMedia: { color: "#5fd9c5", glyph: "S" },
  Contact: { color: "#d9c75f", glyph: "C" },
  Evidence: { color: "#8b95a1", glyph: "E" },
};

export function confidenceLabel(score: number): string {
  if (score === 100) return "Confirmed";
  if (score >= 75) return "Highly Likely";
  if (score >= 50) return "Possible";
  if (score >= 25) return "Weak";
  return "Unverified";
}

export function confidenceColor(score: number): string {
  if (score === 100) return "#5fd97e";
  if (score >= 75) return "#9fd95f";
  if (score >= 50) return "#d9c75f";
  if (score >= 25) return "#d98f5f";
  return "#d96060";
}

export const RELATIONSHIP_LABEL: Record<RelationshipType, string> = {
  USES: "uses",
  OWNS: "owns",
  REGISTERED_ON: "registered on",
  HOSTED_ON: "hosted on",
  ASSOCIATED_WITH: "associated with",
  MENTIONED_IN: "mentioned in",
  EMPLOYED_BY: "employed by",
  CONNECTED_TO: "connected to",
};
