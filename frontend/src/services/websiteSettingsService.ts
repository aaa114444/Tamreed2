import { apiRequest } from "./apiClient";

export interface PublicWebsiteSettings {
  phoneNumber: string;
  whatsAppNumber: string;
  facebookUrl: string;
  instagramUrl: string;
  tikTokUrl: string;
  youTubeUrl: string;
  linkedInUrl: string;
  homeHeroImageUrl: string | null;
}

export async function getPublicWebsiteSettings(): Promise<PublicWebsiteSettings> {
  return apiRequest<PublicWebsiteSettings>("/api/WebsiteSettings");
}