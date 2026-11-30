using Tamreed2.Domain.Common.Exceptions;
using Tamreed2.Domain.Common.Models;

namespace Tamreed2.Domain.WebsiteSettings;

public sealed class WebsiteSettings : AggregateRoot
{
    public string PhoneNumber { get; private set; } = string.Empty;
    public string WhatsAppNumber { get; private set; } = string.Empty;
    public string FacebookUrl { get; private set; } = string.Empty;
    public string InstagramUrl { get; private set; } = string.Empty;
    public string TikTokUrl { get; private set; } = string.Empty;
    public string YouTubeUrl { get; private set; } = string.Empty;
    public string LinkedInUrl { get; private set; } = string.Empty;
    public string? HomeHeroImageUrl { get; private set; }

    private WebsiteSettings() { }

    public static WebsiteSettings Create(
        string? phoneNumber = null,
        string? whatsAppNumber = null,
        string? facebookUrl = null,
        string? instagramUrl = null,
        string? tikTokUrl = null,
        string? youTubeUrl = null,
        string? linkedInUrl = null,
        string? homeHeroImageUrl = null)
    {
        var settings = new WebsiteSettings();
        settings.Update(
            phoneNumber,
            whatsAppNumber,
            facebookUrl,
            instagramUrl,
            tikTokUrl,
            youTubeUrl,
            linkedInUrl,
            homeHeroImageUrl);

        return settings;
    }

    public void Update(
        string? phoneNumber,
        string? whatsAppNumber,
        string? facebookUrl,
        string? instagramUrl,
        string? tikTokUrl,
        string? youTubeUrl,
        string? linkedInUrl,
        string? homeHeroImageUrl = null)
    {
        PhoneNumber = Normalize(phoneNumber, 30, "Phone number");
        WhatsAppNumber = Normalize(whatsAppNumber, 30, "WhatsApp number");
        FacebookUrl = Normalize(facebookUrl, 500, "Facebook URL");
        InstagramUrl = Normalize(instagramUrl, 500, "Instagram URL");
        TikTokUrl = Normalize(tikTokUrl, 500, "TikTok URL");
        YouTubeUrl = Normalize(youTubeUrl, 500, "YouTube URL");
        LinkedInUrl = Normalize(linkedInUrl, 500, "LinkedIn URL");
        if (homeHeroImageUrl is not null)
            HomeHeroImageUrl = Normalize(homeHeroImageUrl, 1000, "Homepage hero image URL");
    }

    private static string Normalize(string? value, int maxLength, string field)
    {
        var normalized = value?.Trim() ?? string.Empty;

        if (normalized.Length > maxLength)
            throw new DomainException($"{field} cannot exceed {maxLength} characters.");

        return normalized;
    }
}
