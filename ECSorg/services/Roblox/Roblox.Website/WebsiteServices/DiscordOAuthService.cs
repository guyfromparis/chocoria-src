using System.Net.Http.Headers;
using System.Net.Http.Json;
using System.Security.Cryptography;
using System.Text;
using System.Text.Json;
using System.Text.Json.Serialization;
using Microsoft.AspNetCore.DataProtection;
using Microsoft.AspNetCore.WebUtilities;

namespace Roblox.Website.WebsiteServices;

public sealed class DiscordOAuthService
{
    public const string StateCookieName = "discord-oauth-state";
    public const string SignupCookieName = "discord-signup-proof";
    public const string SignupPurpose = "signup";
    public const string LoginPurpose = "login";
    public const string LinkPurpose = "link";
    private static readonly TimeSpan StateLifetime = TimeSpan.FromMinutes(10);
    private static readonly TimeSpan SignupProofLifetime = TimeSpan.FromMinutes(15);

    private readonly IConfiguration configuration;
    private readonly IDataProtector protector;
    private readonly IHttpClientFactory httpClientFactory;

    public DiscordOAuthService(
        IConfiguration configuration,
        IDataProtectionProvider dataProtectionProvider,
        IHttpClientFactory httpClientFactory)
    {
        this.configuration = configuration;
        this.protector = dataProtectionProvider.CreateProtector("Chocoria.DiscordOAuth.v1");
        this.httpClientFactory = httpClientFactory;
    }

    public bool IsConfigured
    {
        get
        {
            if (string.IsNullOrWhiteSpace(configuration["Discord:ClientId"]) ||
                string.IsNullOrWhiteSpace(configuration["Discord:ClientSecret"]) ||
                !Uri.TryCreate(configuration["Discord:RedirectUri"], UriKind.Absolute, out var redirectUri))
            {
                return false;
            }

            if (redirectUri.Scheme == Uri.UriSchemeHttps)
                return true;

            var development = string.Equals(
                Environment.GetEnvironmentVariable("ASPNETCORE_ENVIRONMENT"),
                "Development",
                StringComparison.OrdinalIgnoreCase);
            var localHost = redirectUri.IsLoopback ||
                            redirectUri.Host.Equals("localhost", StringComparison.OrdinalIgnoreCase) ||
                            redirectUri.Host.EndsWith(".localhost", StringComparison.OrdinalIgnoreCase);
            return development && redirectUri.Scheme == Uri.UriSchemeHttp && localHost;
        }
    }

    public string CreateAuthorizationUrl(
        string purpose,
        string returnUrl,
        long? userId,
        out string protectedState)
    {
        if (!IsConfigured)
            throw new InvalidOperationException("Discord OAuth is not configured.");
        if (!IsValidFlow(purpose, returnUrl, userId))
            throw new ArgumentException("Invalid Discord OAuth flow.", nameof(returnUrl));

        var state = Convert.ToHexString(RandomNumberGenerator.GetBytes(32));
        protectedState = protector.Protect(JsonSerializer.Serialize(new OAuthState(
            state,
            purpose,
            returnUrl,
            userId,
            DateTimeOffset.UtcNow.Add(StateLifetime).ToUnixTimeSeconds())));

        return QueryHelpers.AddQueryString("https://discord.com/oauth2/authorize", new Dictionary<string, string?>
        {
            ["client_id"] = configuration["Discord:ClientId"],
            ["redirect_uri"] = configuration["Discord:RedirectUri"],
            ["response_type"] = "code",
            ["scope"] = "identify",
            ["state"] = state,
        });
    }

    public DiscordOAuthFlow? ValidateState(string? protectedState, string? returnedState)
    {
        if (string.IsNullOrEmpty(protectedState) || string.IsNullOrEmpty(returnedState))
            return null;

        try
        {
            var state = JsonSerializer.Deserialize<OAuthState>(protector.Unprotect(protectedState));
            if (state == null ||
                state.ExpiresAt < DateTimeOffset.UtcNow.ToUnixTimeSeconds() ||
                !FixedTimeEquals(state.State, returnedState) ||
                !IsValidFlow(state.Purpose, state.ReturnUrl, state.UserId))
            {
                return null;
            }

            return new DiscordOAuthFlow(state.Purpose, state.ReturnUrl, state.UserId);
        }
        catch (CryptographicException)
        {
            return null;
        }
        catch (JsonException)
        {
            return null;
        }
    }

    public string ProtectSignupProof(DiscordUserIdentity identity)
    {
        return protector.Protect(JsonSerializer.Serialize(new SignupProof(
            identity,
            DateTimeOffset.UtcNow.Add(SignupProofLifetime).ToUnixTimeSeconds())));
    }

    public bool TryGetSignupDiscordIdentity(string? protectedProof, out DiscordUserIdentity? identity)
    {
        identity = null;
        if (string.IsNullOrEmpty(protectedProof))
            return false;

        try
        {
            var proof = JsonSerializer.Deserialize<SignupProof>(protector.Unprotect(protectedProof));
            if (proof == null ||
                proof.ExpiresAt < DateTimeOffset.UtcNow.ToUnixTimeSeconds() ||
                !IsValidDiscordIdentity(proof.Identity))
            {
                return false;
            }

            identity = proof.Identity;
            return true;
        }
        catch (CryptographicException)
        {
            return false;
        }
        catch (JsonException)
        {
            return false;
        }
    }

    public async Task<DiscordUserIdentity> ExchangeCodeForDiscordUser(string code, CancellationToken cancellationToken)
    {
        if (!IsConfigured)
            throw new InvalidOperationException("Discord OAuth is not configured.");

        using var client = httpClientFactory.CreateClient();
        using var tokenResponse = await client.PostAsync(
            "https://discord.com/api/oauth2/token",
            new FormUrlEncodedContent(new Dictionary<string, string>
            {
                ["client_id"] = configuration["Discord:ClientId"]!,
                ["client_secret"] = configuration["Discord:ClientSecret"]!,
                ["grant_type"] = "authorization_code",
                ["code"] = code,
                ["redirect_uri"] = configuration["Discord:RedirectUri"]!,
            }),
            cancellationToken);
        tokenResponse.EnsureSuccessStatusCode();

        var token = await tokenResponse.Content.ReadFromJsonAsync<OAuthToken>(cancellationToken: cancellationToken);
        if (token == null || string.IsNullOrWhiteSpace(token.AccessToken) ||
            !string.Equals(token.TokenType, "Bearer", StringComparison.OrdinalIgnoreCase))
        {
            throw new InvalidOperationException("Discord returned an invalid OAuth token.");
        }

        using var userRequest = new HttpRequestMessage(HttpMethod.Get, "https://discord.com/api/users/@me");
        userRequest.Headers.Authorization = new AuthenticationHeaderValue("Bearer", token.AccessToken);
        using var userResponse = await client.SendAsync(userRequest, cancellationToken);
        userResponse.EnsureSuccessStatusCode();

        var user = await userResponse.Content.ReadFromJsonAsync<DiscordUser>(cancellationToken: cancellationToken);
        if (user == null)
            throw new InvalidOperationException("Discord returned an invalid user profile.");

        var identity = new DiscordUserIdentity(user.Id, user.Username, user.GlobalName, user.AvatarHash);
        if (!IsValidDiscordIdentity(identity))
            throw new InvalidOperationException("Discord returned an invalid user profile.");

        return identity;
    }

    public static string GetProfileUrl(string discordUserId) =>
        "https://discord.com/users/" + Uri.EscapeDataString(discordUserId);

    public static string? GetAvatarUrl(string discordUserId, string? avatarHash) =>
        string.IsNullOrWhiteSpace(avatarHash)
            ? null
            : "https://cdn.discordapp.com/avatars/" + Uri.EscapeDataString(discordUserId) + "/" +
              Uri.EscapeDataString(avatarHash) + ".png?size=96";

    public static CookieOptions CreateCookieOptions(HttpRequest request, string path, TimeSpan lifetime)
    {
        var development = string.Equals(
            Environment.GetEnvironmentVariable("ASPNETCORE_ENVIRONMENT"),
            "Development",
            StringComparison.OrdinalIgnoreCase);

        return new CookieOptions
        {
            HttpOnly = true,
            IsEssential = true,
            Secure = request.IsHttps || !development,
            SameSite = SameSiteMode.Lax,
            Path = path,
            MaxAge = lifetime,
        };
    }

    public static CookieOptions CreateStateCookieOptions(HttpRequest request) =>
        CreateCookieOptions(request, "/auth/discord", StateLifetime);

    public static CookieOptions CreateSignupCookieOptions(HttpRequest request) =>
        CreateCookieOptions(request, "/auth", SignupProofLifetime);

    private static bool FixedTimeEquals(string expected, string actual)
    {
        return CryptographicOperations.FixedTimeEquals(
            Encoding.UTF8.GetBytes(expected),
            Encoding.UTF8.GetBytes(actual));
    }

    private static bool IsSignupReturnUrl(string returnUrl) =>
        returnUrl == "/index.html" ||
        returnUrl == "/auth/signup" ||
        returnUrl.StartsWith("/auth/signup?", StringComparison.Ordinal);

    private static bool IsValidFlow(string purpose, string returnUrl, long? userId) =>
        purpose switch
        {
            SignupPurpose => userId == null && IsSignupReturnUrl(returnUrl),
            LoginPurpose => userId == null &&
                            (returnUrl == "/login" || returnUrl == "/index.html"),
            LinkPurpose => userId > 0 && returnUrl == "/My/Account.aspx",
            _ => false,
        };

    private static bool IsDiscordUserId(string? value) =>
        !string.IsNullOrEmpty(value) &&
        value.Length is >= 1 and <= 24 &&
        value.All(character => character is >= '0' and <= '9');

    private static bool IsValidDiscordIdentity(DiscordUserIdentity? identity) =>
        identity != null &&
        IsDiscordUserId(identity.Id) &&
        !string.IsNullOrWhiteSpace(identity.Username) &&
        identity.Username.Length <= 32 &&
        !identity.Username.Any(char.IsControl) &&
        (identity.GlobalName == null ||
         (identity.GlobalName.Length <= 64 && !identity.GlobalName.Any(char.IsControl))) &&
        (identity.AvatarHash == null ||
         (identity.AvatarHash.Length <= 128 &&
          identity.AvatarHash.All(character => char.IsLetterOrDigit(character) || character is '_' or '-')));

    private sealed record OAuthState(
        string State,
        string Purpose,
        string ReturnUrl,
        long? UserId,
        long ExpiresAt);
    private sealed record SignupProof(DiscordUserIdentity Identity, long ExpiresAt);

    private sealed class OAuthToken
    {
        [JsonPropertyName("access_token")]
        public string AccessToken { get; set; } = string.Empty;

        [JsonPropertyName("token_type")]
        public string TokenType { get; set; } = string.Empty;
    }

    private sealed class DiscordUser
    {
        [JsonPropertyName("id")]
        public string Id { get; set; } = string.Empty;

        [JsonPropertyName("username")]
        public string Username { get; set; } = string.Empty;

        [JsonPropertyName("global_name")]
        public string? GlobalName { get; set; }

        [JsonPropertyName("avatar")]
        public string? AvatarHash { get; set; }
    }
}

public sealed record DiscordOAuthFlow(string Purpose, string ReturnUrl, long? UserId);

public sealed record DiscordUserIdentity(
    string Id,
    string Username,
    string? GlobalName,
    string? AvatarHash);
