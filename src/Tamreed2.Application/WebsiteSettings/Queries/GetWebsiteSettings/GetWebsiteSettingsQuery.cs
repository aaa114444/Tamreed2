using MediatR;
using Tamreed2.Contracts.WebsiteSettings;

namespace Tamreed2.Application.WebsiteSettings.Queries.GetWebsiteSettings;

public sealed record GetWebsiteSettingsQuery
    : IRequest<WebsiteSettingsResponse>;
