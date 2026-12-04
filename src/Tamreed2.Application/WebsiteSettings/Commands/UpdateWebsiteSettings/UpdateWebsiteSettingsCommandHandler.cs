using MediatR;
using Tamreed2.Application.Common.Interfaces;
using WebsiteSettingsEntity = Tamreed2.Domain.WebsiteSettings.WebsiteSettings;

namespace Tamreed2.Application.WebsiteSettings.Commands.UpdateWebsiteSettings;

public sealed class UpdateWebsiteSettingsCommandHandler
    : IRequestHandler<UpdateWebsiteSettingsCommand, Guid>
{
    private readonly IWebsiteSettingsRepository _repository;
    private readonly IUnitOfWork _unitOfWork;

    public UpdateWebsiteSettingsCommandHandler(
        IWebsiteSettingsRepository repository,
        IUnitOfWork unitOfWork)
    {
        _repository = repository;
        _unitOfWork = unitOfWork;
    }

    public async Task<Guid> Handle(
        UpdateWebsiteSettingsCommand request,
        CancellationToken cancellationToken)
    {
        var settings = await _repository.GetAsync(cancellationToken);

        if (settings is null)
        {
            settings = WebsiteSettingsEntity.Create(
                request.PhoneNumber,
                request.WhatsAppNumber,
                request.FacebookUrl,
                request.InstagramUrl,
                request.TikTokUrl,
                request.YouTubeUrl,
                request.LinkedInUrl,
                request.HomeHeroImageUrl);

            await _repository.AddAsync(settings, cancellationToken);
        }
        else
        {
            settings.Update(
                request.PhoneNumber,
                request.WhatsAppNumber,
                request.FacebookUrl,
                request.InstagramUrl,
                request.TikTokUrl,
                request.YouTubeUrl,
                request.LinkedInUrl,
                request.HomeHeroImageUrl);
        }

        await _unitOfWork.SaveChangesAsync(cancellationToken);

        return settings.Id;
    }
}