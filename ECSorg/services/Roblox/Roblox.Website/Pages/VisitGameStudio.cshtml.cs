using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.RazorPages;
using Roblox.Models.Assets;
using Roblox.Services.Exceptions;
using Type = Roblox.Models.Assets.Type;

namespace Roblox.Website.Pages;

public class VisitGameStudio : RobloxPageModel
{
    [BindProperty(SupportsGet = true, Name = "PlaceID")]
    public long placeId { get; set; }
    [BindProperty(SupportsGet = true, Name = "universeId")]
    public long universeId { get; set; }
    [BindProperty(SupportsGet = true, Name = "UserID")]
    public long userId { get; set; }
    public long creatorId { get; set; }
    public string creatorTypeName { get; set; } = "User";

    public async Task OnGet()
    {
        HttpContext.Response.Headers.ContentType = "text/plain";
        if (placeId <= 0)
            return;

        var place = await services.assets.GetAssetCatalogInfo(placeId);
        if (place.assetType != Type.Place)
            throw new RecordNotFoundException();

        var details = (await services.games.MultiGetPlaceDetails(new[] {placeId})).First();
        if (universeId != 0 && universeId != details.universeId)
            throw new RecordNotFoundException();

        universeId = details.universeId;
        creatorId = details.builderId;
        creatorTypeName = details.builderType == CreatorType.Group ? "Group" : "User";
    }
}