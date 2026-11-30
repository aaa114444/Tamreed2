import { apiRequest } from "./apiClient";

export interface WebsiteSettings {
  phoneNumber: string;
  whatsAppNumber: string;
  facebookUrl: string;
  instagramUrl: string;
  tikTokUrl: string;
  youTubeUrl: string;
  linkedInUrl: string;
  homeHeroImageUrl: string | null;
}

export type UpdateWebsiteSettingsRequest = WebsiteSettings;

export async function getWebsiteSettings(): Promise<WebsiteSettings> {
  return apiRequest<WebsiteSettings>("/api/WebsiteSettings");
}

export async function updateWebsiteSettings(
  settings: UpdateWebsiteSettingsRequest
): Promise<{ id: string; message: string }> {
  return apiRequest<{ id: string; message: string }>("/api/WebsiteSettings", {
    method: "PUT",
    body: JSON.stringify(settings),
  });
}

export async function uploadHomepageHeroImage(file: File): Promise<string> {
  const formData = new FormData();
  formData.append("file", file);

  const result = await apiRequest<{ imageUrl: string }>(
    "/api/Uploads/homepage",
    {
      method: "POST",
      body: formData,
    }
  );

  return result.imageUrl;
}