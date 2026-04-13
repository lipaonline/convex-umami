import { components } from "./_generated/api";

// All Zernio config comes from Convex environment variables:
// ZERNIO_API_KEY        — Zernio API key
// ZERNIO_PROFILE_ID     — Zernio profile ID
// ZERNIO_INSTAGRAM_ID   — Instagram account ID
// ZERNIO_LINKEDIN_ID    — LinkedIn account ID

export interface ZernioConfig {
  apiKey: string;
  profileId: string;
  accounts: {
    instagram: { id: string; platform: "instagram" };
    linkedin: { id: string; platform: "linkedin" };
  };
}

export function getZernioConfig(): ZernioConfig | null {
  const apiKey = process.env.ZERNIO_API_KEY;
  const profileId = process.env.ZERNIO_PROFILE_ID;
  const instagramId = process.env.ZERNIO_INSTAGRAM_ID;
  const linkedinId = process.env.ZERNIO_LINKEDIN_ID;

  if (!apiKey || !profileId || !instagramId || !linkedinId) {
    return null;
  }

  return {
    apiKey,
    profileId,
    accounts: {
      instagram: { id: instagramId, platform: "instagram" },
      linkedin: { id: linkedinId, platform: "linkedin" },
    },
  };
}

export const zernioComponent = components.zernio;
