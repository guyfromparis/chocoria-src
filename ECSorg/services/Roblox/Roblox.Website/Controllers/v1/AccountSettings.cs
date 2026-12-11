using System.ComponentModel.DataAnnotations;
using Dapper;
using Microsoft.AspNetCore.Mvc;
using Roblox.Exceptions;
using Roblox.Website.WebsiteModels;
using Roblox.Website.WebsiteServices;

namespace Roblox.Website.Controllers;

[ApiController]
[Route("/apisite/accountsettings/v1")]
public class AccountSettingsControllerV1 : ControllerBase
{
    [HttpGet("email")]
    public dynamic GetEmail()
    {
        return new
        {
            emailAddress = "info@chocoria.com",
            verified = true,
        };
    }

    [HttpGet("themes/types")]
    public dynamic GetThemes()
    {
        return new
        {
            data = Enum.GetNames<Models.Users.ThemeTypes>(),
        };
    }

    [HttpGet("themes/user")]
    public async Task<dynamic> GetUserTheme()
    {
        var settings = await services.accountInformation.GetUserTheme(safeUserSession.userId);
        return new
        {
            themeType = settings,
        };
    }

    [HttpPatch("themes/user")]
    public async Task SetUserTheme([Required, FromBody] SetThemeRequest request)
    {
        await services.accountInformation.SetUserTheme(safeUserSession.userId, request.themeType);
    }

    [HttpGet("content-restriction")]
    public dynamic GetContentRestriction()
    {
        return new
        {
            contentRestrictionLevel = "NoRestrictions",
        };
    }

    [HttpGet("inventory-privacy")]
    public async Task<dynamic> GetInventoryPrivacy()
    {
        return await services.accountInformation.GetUserInventoryPrivacy(safeUserSession.userId);
    }

    [HttpPost("inventory-privacy")]
    public async Task SetInventoryPrivacy([Required, FromBody] SetInventoryPrivacyRequest request)
    {
        await services.accountInformation.SetUserInventoryPrivacy(safeUserSession.userId, request.inventoryPrivacy);
    }

    [HttpGet("trade-privacy")]
    public async Task<dynamic> GetTradePrivacy()
    {
        var res = await services.accountInformation.GetUserTradePrivacy(safeUserSession.userId);
        return new
        {
            tradePrivacy = res,
        };
    }
    
    [HttpPost("trade-privacy")]
    public async Task SetTradePrivacy([Required, FromBody] SetTradePrivacyRequest request)
    {
        await services.accountInformation.SetUserTradePrivacy(safeUserSession.userId, request.tradePrivacy);
    }

    [HttpGet("trade-value")]
    public async Task<dynamic> GetTradeValue()
    {
        var res = await services.accountInformation.GetUserTradeValue(safeUserSession.userId);
        return new
        {
            tradeValue = res,
        };
    }

    [HttpPost("trade-value")]
    public async Task SetTradeValue([Required, FromBody] SetTradeValueRequest request)
    {
        await services.accountInformation.SetUserTradeValue(safeUserSession.userId, request.tradeValue);
    }

    [HttpGet("discord")]
    public async Task<dynamic> GetDiscordAccount()
    {
        var account = await services.users.GetDiscordAccount(safeUserSession.userId);
        if (account == null)
            return new { linked = false };

        return new
        {
            linked = true,
            discordId = account.discordUserId,
            username = account.discordUsername,
            displayName = string.IsNullOrWhiteSpace(account.discordGlobalName)
                ? account.discordUsername
                : account.discordGlobalName,
            avatarUrl = DiscordOAuthService.GetAvatarUrl(account.discordUserId, account.discordAvatarHash),
            profileUrl = DiscordOAuthService.GetProfileUrl(account.discordUserId),
            showOnProfile = account.showOnProfile,
        };
    }

    [HttpPatch("discord")]
    public async Task SetDiscordProfileVisibility([Required, FromBody] SetDiscordProfileVisibilityRequest request)
    {
        if (!await services.users.SetDiscordProfileVisibility(
                safeUserSession.userId,
                request.showOnProfile))
        {
            throw new BadRequestException(0, "A Discord account must be linked first.");
        }
    }
}

public sealed class SetDiscordProfileVisibilityRequest
{
    [Required]
    public bool showOnProfile { get; set; }
}