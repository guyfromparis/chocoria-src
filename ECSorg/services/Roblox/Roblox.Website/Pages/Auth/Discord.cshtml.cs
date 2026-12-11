using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.RazorPages;
using Microsoft.AspNetCore.WebUtilities;
using Roblox.Services;
using Roblox.Website.WebsiteServices;

namespace Roblox.Website.Pages.Auth;

public class Discord : RobloxPageModel
{
    private readonly DiscordOAuthService discordOAuth;
    private readonly ILogger<Discord> logger;

    public Discord(DiscordOAuthService discordOAuth, ILogger<Discord> logger)
    {
        this.discordOAuth = discordOAuth;
        this.logger = logger;
    }

    public IActionResult OnGet() => new PageResult();

    public IActionResult OnGetStatus()
    {
        Response.Headers["Cache-Control"] = "no-store";
        if (!discordOAuth.TryGetSignupDiscordIdentity(
                Request.Cookies[DiscordOAuthService.SignupCookieName],
                out var identity) ||
            identity == null)
        {
            return new JsonResult(new { verified = false });
        }

        return new JsonResult(new
        {
            verified = true,
            discordId = identity.Id,
            username = identity.Username,
            displayName = string.IsNullOrWhiteSpace(identity.GlobalName) ? identity.Username : identity.GlobalName,
            profileUrl = DiscordOAuthService.GetProfileUrl(identity.Id),
            avatarUrl = DiscordOAuthService.GetAvatarUrl(identity.Id, identity.AvatarHash),
        });
    }

    public IActionResult OnGetBegin(string? applicationId, string? inviteId, string? returnTo)
    {
        if (!discordOAuth.IsConfigured)
        {
            return Redirect(string.Equals(returnTo, "index", StringComparison.Ordinal)
                ? "/index.html?discordError=not_configured"
                : "/auth/signup?discordError=not_configured");
        }

        var returnUrl = BuildSignupReturnUrl(applicationId, inviteId, returnTo);
        Response.Cookies.Delete(
            DiscordOAuthService.SignupCookieName,
            DiscordOAuthService.CreateSignupCookieOptions(Request));
        var authorizationUrl = discordOAuth.CreateAuthorizationUrl(returnUrl, out var protectedState);
        Response.Cookies.Append(
            DiscordOAuthService.StateCookieName,
            protectedState,
            DiscordOAuthService.CreateStateCookieOptions(Request));
        return Redirect(authorizationUrl);
    }

    public async Task<IActionResult> OnGetCallback(
        string? code,
        string? state,
        string? error,
        CancellationToken cancellationToken)
    {
        var returnUrl = discordOAuth.ValidateState(Request.Cookies[DiscordOAuthService.StateCookieName], state);
        Response.Cookies.Delete(
            DiscordOAuthService.StateCookieName,
            DiscordOAuthService.CreateStateCookieOptions(Request));

        if (returnUrl == null)
            return Redirect("/auth/signup?discordError=invalid_state");

        if (!string.IsNullOrEmpty(error))
            return Redirect(AddSignupError(returnUrl, "cancelled"));

        if (string.IsNullOrWhiteSpace(code))
            return Redirect(AddSignupError(returnUrl, "provider_error"));

        try
        {
            var identity = await discordOAuth.ExchangeCodeForDiscordUser(code, cancellationToken);
            if (await services.users.IsDiscordAccountLinked(identity.Id))
                return Redirect(AddSignupError(returnUrl, "already_linked"));

            Response.Cookies.Append(
                DiscordOAuthService.SignupCookieName,
                discordOAuth.ProtectSignupProof(identity),
                DiscordOAuthService.CreateSignupCookieOptions(Request));
            return LocalRedirect(returnUrl);
        }
        catch (HttpRequestException exception)
        {
            logger.LogError(exception, "Discord OAuth request failed.");
            return Redirect(AddSignupError(returnUrl, "provider_error"));
        }
        catch (System.Text.Json.JsonException exception)
        {
            logger.LogError(exception, "Discord OAuth returned an invalid response.");
            return Redirect(AddSignupError(returnUrl, "provider_error"));
        }
        catch (InvalidOperationException exception)
        {
            logger.LogError(exception, "Discord OAuth configuration or response is invalid.");
            return Redirect(AddSignupError(returnUrl, "provider_error"));
        }
    }

    private static string BuildSignupReturnUrl(string? applicationId, string? inviteId, string? returnTo)
    {
        if (string.Equals(returnTo, "index", StringComparison.Ordinal) &&
            string.IsNullOrEmpty(applicationId) &&
            string.IsNullOrEmpty(inviteId))
        {
            return "/index.html";
        }

        var query = new Dictionary<string, string?>();
        if (Guid.TryParse(applicationId, out _))
            query["applicationId"] = applicationId;
        if (Guid.TryParse(inviteId, out _))
            query["inviteId"] = inviteId;

        return query.Count == 0
            ? "/auth/signup"
            : QueryHelpers.AddQueryString("/auth/signup", query);
    }

    private static string AddSignupError(string returnUrl, string error)
    {
        return QueryHelpers.AddQueryString(returnUrl, "discordError", error);
    }
}