using MediatR;

namespace Tamreed2.Application.WebsiteSettings.Commands.UpdateWebsiteSettings;

public sealed record UpdateWebsiteSettingsCommand(
    string PhoneNumber,
    string WhatsAppNumber,
    string FacebookUrl,
    string InstagramUrl,
    string TikTokUrl,
    string YouTubeUrl,
    string LinkedInUrl,
    string? HomeHeroImageUrl = null
) : IRequest<Guid>;