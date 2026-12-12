using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.RazorPages;
using Microsoft.AspNetCore.WebUtilities;
using Npgsql;
using Roblox.Models.Users;
using Roblox.Services;
using Roblox.Services.App.FeatureFlags;
using Roblox.Services.Exceptions;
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
        Response.Cookies.Delete(DiscordOAuthService.SignupCookieName,
            DiscordOAuthService.CreateSignupCookieOptions(Request));
        return BeginFlow(DiscordOAuthService.SignupPurpose, returnUrl, null);
    }

    public IActionResult OnGetBeginLogin(string? returnTo)
    {
        try
        {
            FeatureFlags.FeatureCheck(FeatureFlag.LoginEnabled);
        }
        catch (RobloxException)
        {
            return Redirect(string.Equals(returnTo, "index", StringComparison.Ordinal)
                ? "/index.html?discordError=discord_login_disabled"
                : "/login?discordError=login_disabled");
        }

        if (userSession != null)
            return Redirect("/home");
        if (!discordOAuth.IsConfigured)
            return Redirect(string.Equals(returnTo, "index", StringComparison.Ordinal)
                ? "/index.html?discordError=discord_login_not_configured"
                : "/login?discordError=not_configured");
        var returnUrl = string.Equals(returnTo, "index", StringComparison.Ordinal)
            ? "/index.html"
            : "/login";
        return BeginFlow(DiscordOAuthService.LoginPurpose, returnUrl, null);
    }

    public async Task<IActionResult> OnGetBeginLink()
    {
        if (userSession == null)
            return Redirect("/login?discordError=link_login_required");
        if (!discordOAuth.IsConfigured)
            return Redirect("/My/Account.aspx?discordError=not_configured");
        if (await services.users.GetDiscordAccount(userSession.userId) != null)
            return Redirect("/My/Account.aspx?discordError=already_connected");
        return BeginFlow(DiscordOAuthService.LinkPurpose, "/My/Account.aspx", userSession.userId);
    }

    public async Task<IActionResult> OnGetCallback(
        string? code,
        string? state,
        string? error,
        CancellationToken cancellationToken)
    {
        var flow = discordOAuth.ValidateState(Request.Cookies[DiscordOAuthService.StateCookieName], state);
        Response.Cookies.Delete(
            DiscordOAuthService.StateCookieName,
            DiscordOAuthService.CreateStateCookieOptions(Request));

        if (flow == null)
            return Redirect("/auth/signup?discordError=invalid_state");

        if (!string.IsNullOrEmpty(error))
            return Redirect(GetFlowErrorUrl(flow, "cancelled"));

        if (string.IsNullOrWhiteSpace(code))
            return Redirect(GetFlowErrorUrl(flow, "provider_error"));

        try
        {
            var identity = await discordOAuth.ExchangeCodeForDiscordUser(code, cancellationToken);
            return flow.Purpose switch
            {
                DiscordOAuthService.SignupPurpose => await CompleteSignup(identity, flow),
                DiscordOAuthService.LoginPurpose => await CompleteLogin(identity, flow),
                DiscordOAuthService.LinkPurpose => await CompleteLink(identity, flow),
                _ => Redirect("/auth/signup?discordError=invalid_state"),
            };
        }
        catch (HttpRequestException exception)
        {
            logger.LogError(exception, "Discord OAuth request failed.");
            return Redirect(GetFlowErrorUrl(flow, "provider_error"));
        }
        catch (System.Text.Json.JsonException exception)
        {
            logger.LogError(exception, "Discord OAuth returned an invalid response.");
            return Redirect(GetFlowErrorUrl(flow, "provider_error"));
        }
        catch (InvalidOperationException exception)
        {
            logger.LogError(exception, "Discord OAuth configuration or response is invalid.");
            return Redirect(GetFlowErrorUrl(flow, "provider_error"));
        }
    }

    private IActionResult BeginFlow(string purpose, string returnUrl, long? userId)
    {
        Response.Cookies.Delete(
            DiscordOAuthService.StateCookieName,
            DiscordOAuthService.CreateStateCookieOptions(Request));
        var authorizationUrl = discordOAuth.CreateAuthorizationUrl(
            purpose,
            returnUrl,
            userId,
            out var protectedState);
        Response.Cookies.Append(
            DiscordOAuthService.StateCookieName,
            protectedState,
            DiscordOAuthService.CreateStateCookieOptions(Request));
        return Redirect(authorizationUrl);
    }

    private async Task<IActionResult> CompleteSignup(
        DiscordUserIdentity identity,
        DiscordOAuthFlow flow)
    {
        if (await services.users.IsDiscordAccountLinked(identity.Id))
            return Redirect(GetFlowErrorUrl(flow, "already_linked"));

        Response.Cookies.Append(
            DiscordOAuthService.SignupCookieName,
            discordOAuth.ProtectSignupProof(identity),
            DiscordOAuthService.CreateSignupCookieOptions(Request));
        return LocalRedirect(flow.ReturnUrl);
    }

    private async Task<IActionResult> CompleteLogin(
        DiscordUserIdentity identity,
        DiscordOAuthFlow flow)
    {
        try
        {
            FeatureFlags.FeatureCheck(FeatureFlag.LoginEnabled);
        }
        catch (RobloxException)
        {
            return Redirect(GetFlowErrorUrl(flow, "login_disabled"));
        }

        if (!await services.cooldown.TryCooldownCheck(
                "LoginAttemptV1:" + hashedIp,
                TimeSpan.FromSeconds(5)))
        {
            return Redirect(GetFlowErrorUrl(flow, "rate_limited"));
        }
        var userId = await services.users.GetUserIdFromDiscord(identity.Id);
        if (userId == null)
            return Redirect(GetFlowErrorUrl(flow, "not_linked"));
        var user = await services.users.GetUserById(userId.Value);
        if (user.accountStatus == AccountStatus.MustValidateEmail)
            return Redirect(GetFlowErrorUrl(flow, "account_locked"));

        await CreateSessionAndSetCookie(userId.Value);
        return LocalRedirect("/home");
    }

    private async Task<IActionResult> CompleteLink(
        DiscordUserIdentity identity,
        DiscordOAuthFlow flow)
    {
        if (flow.UserId == null || userSession?.userId != flow.UserId)
            return Redirect("/login?discordError=link_session_expired");
        if (await services.users.GetDiscordAccount(flow.UserId.Value) != null)
            return Redirect(GetFlowErrorUrl(flow, "already_connected"));
        if (await services.users.IsDiscordAccountLinked(identity.Id))
            return Redirect(GetFlowErrorUrl(flow, "already_linked"));

        try
        {
            var linked = await services.users.LinkDiscordAccount(
                flow.UserId.Value,
                identity.Id,
                identity.Username,
                identity.GlobalName,
                identity.AvatarHash);
            if (!linked)
                return Redirect(GetFlowErrorUrl(flow, "already_connected"));
        }
        catch (PostgresException exception) when (
            exception.SqlState == PostgresErrorCodes.UniqueViolation &&
            exception.ConstraintName == "user_discord_user_id_unique")
        {
            return Redirect(GetFlowErrorUrl(flow, "already_linked"));
        }

        return LocalRedirect(QueryHelpers.AddQueryString(flow.ReturnUrl, "discordLinked", "1"));
    }

    private async Task CreateSessionAndSetCookie(long userId)
    {
        var sessionId = await services.users.CreateSession(userId);
        var sessionCookie = Roblox.Website.Middleware.SessionMiddleware.CreateJwt(
            new Middleware.JwtEntry
            {
                sessionId = sessionId,
                createdAt = DateTimeOffset.UtcNow.ToUnixTimeSeconds(),
            });
        Response.Cookies.Append(
            Middleware.SessionMiddleware.CookieName,
            sessionCookie,
            new CookieOptions
            {
                Secure = Request.IsHttps || !string.Equals(
                    Environment.GetEnvironmentVariable("ASPNETCORE_ENVIRONMENT"),
                    "Development",
                    StringComparison.OrdinalIgnoreCase),
                Expires = DateTimeOffset.UtcNow.AddDays(364),
                HttpOnly = true,
                IsEssential = true,
                Path = "/",
                SameSite = SameSiteMode.Lax,
            });
    }

    private static string GetFlowErrorUrl(DiscordOAuthFlow flow, string error)
    {
        var errorCode = flow.Purpose == DiscordOAuthService.LoginPurpose &&
                        flow.ReturnUrl == "/index.html"
            ? "discord_login_" + error
            : error;
        return QueryHelpers.AddQueryString(flow.ReturnUrl, "discordError", errorCode);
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

}