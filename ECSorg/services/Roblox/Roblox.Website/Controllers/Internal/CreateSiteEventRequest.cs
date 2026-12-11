using Microsoft.AspNetCore.Http;
using System.ComponentModel.DataAnnotations;

namespace Roblox.Website.Controllers;

public sealed class CreateSiteEventRequest
{
    [Required]
    public string topic { get; set; } = string.Empty;

    [Required]
    public string text { get; set; } = string.Empty;

    public string? imageUrl { get; set; }

    public IFormFile? image { get; set; }
}
