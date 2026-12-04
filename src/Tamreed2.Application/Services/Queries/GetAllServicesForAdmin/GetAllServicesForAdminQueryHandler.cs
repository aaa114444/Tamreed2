using MediatR;
using Tamreed2.Application.Common.Interfaces;
using Tamreed2.Contracts.Services;

namespace Tamreed2.Application.Services.Queries.GetAllServicesForAdmin;

public sealed class GetAllServicesForAdminQueryHandler
    : IRequestHandler<GetAllServicesForAdminQuery, IReadOnlyList<ServiceResponse>>
{
    private readonly IServiceRepository _serviceRepository;

    public GetAllServicesForAdminQueryHandler(IServiceRepository serviceRepository)
    {
        _serviceRepository = serviceRepository;
    }

    public async Task<IReadOnlyList<ServiceResponse>> Handle(
        GetAllServicesForAdminQuery request,
        CancellationToken cancellationToken)
    {
        var services = await _serviceRepository.GetAllIncludingInactiveAsync(
            cancellationToken);

        return services.Select(ServiceResponseMapper.Map).ToList();
    }
}
