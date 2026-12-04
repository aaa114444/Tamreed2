using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Tamreed2.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize(Roles = "Admin")]
public sealed class UploadsController : ControllerBase
{
    private const long MaxFileSize = 5 * 1024 * 1024;
    private readonly IWebHostEnvironment _environment;

    public UploadsController(IWebHostEnvironment environment)
    {
        _environment = environment;
    }

    [HttpPost("articles")]
    [RequestSizeLimit(6 * 1024 * 1024)]
    public Task<IActionResult> UploadArticleImage(
        IFormFile file,
        CancellationToken cancellationToken)
        => SaveImage(file, "articles", cancellationToken);

    [HttpPost("services")]
    [RequestSizeLimit(6 * 1024 * 1024)]
    public Task<IActionResult> UploadServiceImage(
        IFormFile file,
        CancellationToken cancellationToken)
        => SaveImage(file, "services", cancellationToken);
    [HttpPost("homepage")]
    [RequestSizeLimit(6 * 1024 * 1024)]
    public Task<IActionResult> UploadHomepageImage(
        IFormFile file,
        CancellationToken cancellationToken)
        => SaveImage(file, "homepage", cancellationToken);

    private async Task<IActionResult> SaveImage(
        IFormFile file,
        string category,
        CancellationToken cancellationToken)
    {
        if (file is null || file.Length == 0)
            return BadRequest(new { message = "Please select an image file." });

        if (file.Length > MaxFileSize)
            return BadRequest(new { message = "Image size must not exceed 5 MB." });

        await using var input = file.OpenReadStream();

        var header = new byte[12];
        var bytesRead = await input.ReadAsync(
            header.AsMemory(0, header.Length), cancellationToken);

        var extension = GetImageExtension(header, bytesRead);

        if (extension is null)
            return BadRequest(new
            {
                message = "Only valid JPG, PNG, and WebP images are allowed."
            });

        var webRoot = _environment.WebRootPath;

        if (string.IsNullOrWhiteSpace(webRoot))
            webRoot = Path.Combine(_environment.ContentRootPath, "wwwroot");

        var uploadDirectory = Path.Combine(
            webRoot, "uploads", category);

        Directory.CreateDirectory(uploadDirectory);

        var fileName = $"{Guid.NewGuid():N}{extension}";
        var filePath = Path.Combine(uploadDirectory, fileName);

        input.Position = 0;

        await using (var output = new FileStream(
            filePath,
            FileMode.CreateNew,
            FileAccess.Write,
            FileShare.None,
            81920,
            useAsync: true))
        {
            await input.CopyToAsync(output, cancellationToken);
        }

        return Ok(new
        {
            imageUrl = $"/uploads/{category}/{fileName}"
        });
    }

    private static string? GetImageExtension(byte[] header, int length)
    {
        // JPEG
        if (length >= 3 &&
            header[0] == 0xFF &&
            header[1] == 0xD8 &&
            header[2] == 0xFF)
            return ".jpg";

        // PNG
        if (length >= 8 &&
            header[0] == 0x89 &&
            header[1] == 0x50 &&
            header[2] == 0x4E &&
            header[3] == 0x47 &&
            header[4] == 0x0D &&
            header[5] == 0x0A &&
            header[6] == 0x1A &&
            header[7] == 0x0A)
            return ".png";

        // WebP
        if (length >= 12 &&
            header[0] == 'R' &&
            header[1] == 'I' &&
            header[2] == 'F' &&
            header[3] == 'F' &&
            header[8] == 'W' &&
            header[9] == 'E' &&
            header[10] == 'B' &&
            header[11] == 'P')
            return ".webp";

        return null;
    }
}
