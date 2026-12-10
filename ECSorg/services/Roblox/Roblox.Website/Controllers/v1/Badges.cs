using Microsoft.AspNetCore.Mvc;
using Type = Roblox.Models.Assets.Type;

namespace Roblox.Website.Controllers;

[ApiController]
[Route("/apisite/badges/v1")]
public class BadgesControllerV1 : ControllerBase
{
    [HttpGet("users/{userId:long}/badges")]
    public dynamic GetBadges()
    {
        return new
        {
            nextPageCursor = (string?) null,
            previousPageCursor = (string?) null,
            data = new List<int>(),
        };
    }
    
    [HttpGet("universes/{universeId:long}/badges")]
    public async Task<dynamic> GetUniverseBadges(long universeId)
    {
        return new
        {
            nextPageCursor = (string?) null,
            previousPageCursor = (string?) null,
            data = await services.games.GetUniverseCreatorAssets(universeId, Type.Badge),
        };
    }
}