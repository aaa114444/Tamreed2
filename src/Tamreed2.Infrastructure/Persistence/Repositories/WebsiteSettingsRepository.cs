using Microsoft.EntityFrameworkCore;
using Tamreed2.Application.Common.Interfaces;
using Tamreed2.Domain.WebsiteSettings;

namespace Tamreed2.Infrastructure.Persistence.Repositories;

public sealed class WebsiteSettingsRepository : IWebsiteSettingsRepository
{
    private readonly Tamreed2DbContext _dbContext;

    public WebsiteSettingsRepository(Tamreed2DbContext dbContext)
    {
        _dbContext = dbContext;
    }

    public Task<WebsiteSettings?> GetAsync(CancellationToken cancellationToken)
    {
        return _dbContext.WebsiteSettings
            .FirstOrDefaultAsync(cancellationToken);
    }

    public async Task AddAsync(
        WebsiteSettings settings,
        CancellationToken cancellationToken)
    {
        await _dbContext.WebsiteSettings.AddAsync(
            settings,
            cancellationToken);
    }
}
