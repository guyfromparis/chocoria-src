namespace Roblox.Dto.Users;

public sealed class DiscordAccountEntry
{
    public string discordUserId { get; set; }
    public string discordUsername { get; set; }
    public string? discordGlobalName { get; set; }
    public string? discordAvatarHash { get; set; }
    public bool showOnProfile { get; set; }
}
