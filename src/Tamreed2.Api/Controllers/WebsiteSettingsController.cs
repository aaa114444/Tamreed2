using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Tamreed2.Application.WebsiteSettings.Commands.UpdateWebsiteSettings;
using Tamreed2.Application.WebsiteSettings.Queries.GetWebsiteSettings;
using Tamreed2.Contracts.WebsiteSettings;

namespace Tamreed2.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class WebsiteSettingsController : ControllerBase
{
    private readonly ISender _sender;

    public WebsiteSettingsController(ISender sender)
    {
        _sender = sender;
    }

    [AllowAnonymous]
    [HttpGet]
    [ProducesResponseType(typeof(WebsiteSettingsResponse), StatusCodes.Status200OK)]
    public async Task<IActionResult> Get(CancellationToken cancellationToken)
    {
        var settings = await _sender.Send(
            new GetWebsiteSettingsQuery(),
            cancellationToken);

        return Ok(settings);
    }

    [Authorize(Roles = "Admin")]
    [HttpPut]
    [ProducesResponseType(StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(StatusCodes.Status403Forbidden)]
    public async Task<IActionResult> Update(
        [FromBody] UpdateWebsiteSettingsRequest request,
        CancellationToken cancellationToken)
    {
        var id = await _sender.Send(
            new UpdateWebsiteSettingsCommand(
                request.PhoneNumber,
                request.WhatsAppNumber,
                request.FacebookUrl,
                request.InstagramUrl,
                request.TikTokUrl,
                request.YouTubeUrl,
                request.LinkedInUrl,
                request.HomeHeroImageUrl),
            cancellationToken);

        return Ok(new
        {
            Id = id,
            Message = "Website settings updated successfully."
        });
    }
}