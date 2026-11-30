namespace Tamreed2.Contracts.WebsiteSettings;

public sealed record WebsiteSettingsResponse(
    string PhoneNumber,
    string WhatsAppNumber,
    string FacebookUrl,
    string InstagramUrl,
    string TikTokUrl,
    string YouTubeUrl,
    string LinkedInUrl,
    string? HomeHeroImageUrl
);