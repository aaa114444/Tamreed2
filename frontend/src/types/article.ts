export interface ArticleResponse {
  id: string;
  title: string;
  titleAr: string;
  slug: string;
  excerpt: string;
  excerptAr: string;
  content: string;
  contentAr: string;
  coverImageUrl: string;
  seoTitle: string;
  seoTitleAr: string;
  seoDescription: string;
  seoDescriptionAr: string;
  status: string;
  createdAtUtc: string;
  updatedAtUtc: string;
  publishedAtUtc: string | null;
}
