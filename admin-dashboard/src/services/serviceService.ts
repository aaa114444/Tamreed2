import { apiRequest } from "./apiClient";
import type {
  ServiceResponse,
  ServiceDetailsContent,
} from "../types/service";

export interface SaveServiceRequest {
  title: string;
  name: string;
  description: string;
  points: string[];
  titleAr: string;
  nameAr: string;
  descriptionAr: string;
  pointsAr: string[];
  details: ServiceDetailsContent;
  imageUrl: string | null;
}

export async function getServices(): Promise<ServiceResponse[]> {
  return apiRequest<ServiceResponse[]>("/api/Services");
}

export async function createService(
  request: SaveServiceRequest
): Promise<{ id: string }> {
  return apiRequest<{ id: string }>("/api/Services", {
    method: "POST",
    body: JSON.stringify(request),
  });
}

export async function updateService(
  id: string,
  request: SaveServiceRequest
): Promise<{ id: string; message: string }> {
  return apiRequest<{ id: string; message: string }>(
    `/api/Services/${id}`,
    {
      method: "PUT",
      body: JSON.stringify(request),
    }
  );
}

export async function uploadServiceImage(file: File): Promise<string> {
  const formData = new FormData();
  formData.append("file", file);

  const result = await apiRequest<{ imageUrl: string }>(
    "/api/Uploads/services",
    {
      method: "POST",
      body: formData,
    }
  );

  return result.imageUrl;
}
export async function deleteService(id: string): Promise<void> {
  await apiRequest<void>(`/api/Services/${id}`, {
    method: "DELETE",
  });
}
