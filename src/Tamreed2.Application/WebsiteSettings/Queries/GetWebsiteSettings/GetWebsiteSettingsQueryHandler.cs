using MediatR;
using Tamreed2.Application.Common.Interfaces;
using Tamreed2.Contracts.WebsiteSettings;

namespace Tamreed2.Application.WebsiteSettings.Queries.GetWebsiteSettings;

public sealed class GetWebsiteSettingsQueryHandler
    : IRequestHandler<GetWebsiteSettingsQuery, WebsiteSettingsResponse>
{
    private readonly IWebsiteSettingsRepository _repository;

    public GetWebsiteSettingsQueryHandler(IWebsiteSettingsRepository repository)
    {
        _repository = repository;
    }

    public async Task<WebsiteSettingsResponse> Handle(
        GetWebsiteSettingsQuery request,
        CancellationToken cancellationToken)
    {
        var settings = await _repository.GetAsync(cancellationToken);

        return new WebsiteSettingsResponse(
            settings?.PhoneNumber ?? string.Empty,
            settings?.WhatsAppNumber ?? string.Empty,
            settings?.FacebookUrl ?? string.Empty,
            settings?.InstagramUrl ?? string.Empty,
            settings?.TikTokUrl ?? string.Empty,
            settings?.YouTubeUrl ?? string.Empty,
            settings?.LinkedInUrl ?? string.Empty,
            settings?.HomeHeroImageUrl);
    }
}