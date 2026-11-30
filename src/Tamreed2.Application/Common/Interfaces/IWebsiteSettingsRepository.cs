using WebsiteSettingsEntity = Tamreed2.Domain.WebsiteSettings.WebsiteSettings;

namespace Tamreed2.Application.Common.Interfaces;

public interface IWebsiteSettingsRepository
{
    Task<WebsiteSettingsEntity?> GetAsync(CancellationToken cancellationToken);

    Task AddAsync(
        WebsiteSettingsEntity settings,
        CancellationToken cancellationToken);
}
