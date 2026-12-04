namespace Tamreed2.Contracts.WebsiteSettings;

public sealed record UpdateWebsiteSettingsRequest(
    string PhoneNumber,
    string WhatsAppNumber,
    string FacebookUrl,
    string InstagramUrl,
    string TikTokUrl,
    string YouTubeUrl,
    string LinkedInUrl,
    string? HomeHeroImageUrl = null
);