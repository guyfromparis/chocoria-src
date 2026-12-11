using Dapper;
using Microsoft.AspNetCore.Mvc;

namespace Roblox.Website.Controllers;

[ApiController]
[Route("/apisite/events/v1")]
public class SiteEventsController : ControllerBase
{
    [HttpGet]
    public async Task<IEnumerable<SiteEventEntry>> GetEvents()
    {
        return await services.assets.db.QueryAsync<SiteEventEntry>(
            "SELECT id, topic, text, image_url AS \"imageUrl\", created_at AS \"createdAt\" FROM site_event ORDER BY created_at DESC, id DESC");
    }
}

public sealed class SiteEventEntry
{
    public long id { get; set; }
    public string topic { get; set; } = string.Empty;
    public string text { get; set; } = string.Empty;
    public string imageUrl { get; set; } = string.Empty;
    public DateTime createdAt { get; set; }
}
