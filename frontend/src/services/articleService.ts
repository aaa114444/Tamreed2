import { apiRequest } from "./apiClient";
import type { ArticleResponse } from "../types/article";

export async function getPublishedArticles(): Promise<ArticleResponse[]> {
  return apiRequest<ArticleResponse[]>("/api/Articles");
}

export async function getPublishedArticle(
  slug: string
): Promise<ArticleResponse> {
  return apiRequest<ArticleResponse>(
    `/api/Articles/${encodeURIComponent(slug)}`
  );
}
