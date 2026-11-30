import { apiRequest } from "./apiClient";

export interface PublicWebsiteSettings {
  phoneNumber: string;
  whatsAppNumber: string;
  homeHeroImageUrl: string | null;
}

export async function getPublicWebsiteSettings(): Promise<PublicWebsiteSettings> {
  return apiRequest<PublicWebsiteSettings>("/api/WebsiteSettings");
}
