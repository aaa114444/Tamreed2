using MediatR;
using Tamreed2.Contracts.Services;

namespace Tamreed2.Application.Services.Queries.GetAllServicesForAdmin;

public sealed record GetAllServicesForAdminQuery
    : IRequest<IReadOnlyList<ServiceResponse>>;
