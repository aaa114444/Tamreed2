import { apiRequest } from "./apiClient";

export interface PublicWebsiteSettings {
  homeHeroImageUrl: string | null;
}

export async function getPublicWebsiteSettings(): Promise<PublicWebsiteSettings> {
  return apiRequest<PublicWebsiteSettings>("/api/WebsiteSettings");
}