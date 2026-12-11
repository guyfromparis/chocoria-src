using Dapper;
using System.Threading.Tasks;
using Roblox.Models.Users;
using Xunit;

namespace Roblox.Services.IntegrationTest;

public class UnitTest1 : TestBase
{
    [Fact]
    public async Task SignUp_Login_and_GetUser()
    {
        var userService = new UsersService();
        // Sign up
        const string username = "Milo O'NeilA1";
        Assert.True(await userService.IsUsernameValid(username));
        Assert.True(await userService.IsUsernameValid("Milo O'Neil_1"));
        Assert.True(await userService.IsUsernameValid("@[+]&:*{&1!}"));
        Assert.True(await userService.IsUsernameValid("@]&/&]&’wmwkw@]&/&]&’wmwkw"));
        var user = await userService.CreateUser(username, "password123", Gender.Male, null);
        // Confirm password was hashed correctly
        var loginOk = await userService.VerifyPassword(user.userId, "password123");
        Assert.True(loginOk);
        // Confirm random password isn't ok
        var shouldBeFalse = await userService.VerifyPassword(user.userId, "password123FAKE");
        Assert.False(shouldBeFalse);
        // Get info
        var info = await userService.GetUserById(user.userId);
        Assert.NotNull(info);
        Assert.True(info.userId == user.userId);
        Assert.Equal(username, info.username);
        Assert.True(await userService.IsNameAvailableForSignup("Milo O'Neil_1"));

        using var economyService = ServiceProvider.GetOrCreate<EconomyService>();
        var balance = await economyService.GetUserBalance(user.userId);
        Assert.Equal(100L, balance.robux);

        var starterPlace = await Database.connection.QuerySingleOrDefaultAsync<StarterPlaceEntry>(
            "SELECT a.name, a.description, ua.universe_id AS universeId FROM asset a INNER JOIN universe_asset ua ON ua.asset_id = a.id WHERE a.creator_id = :userId AND a.creator_type = :creatorType AND a.asset_type = :assetType AND a.name = :name",
            new
            {
                userId = user.userId,
                creatorType = (int)Roblox.Models.Assets.CreatorType.User,
                assetType = (int)Roblox.Models.Assets.Type.Place,
                name = $"{info.username}'s Place",
            });
        Assert.NotNull(starterPlace);
        Assert.Equal($"{info.username}'s Place", starterPlace.name);
        Assert.Equal("This is your very first Roblox creation. Check it out, then make it your own with Roblox Studio!",
            starterPlace.description);
        Assert.True(starterPlace.universeId > 0);
    }

    private sealed class StarterPlaceEntry
    {
        public string name { get; set; }
        public string description { get; set; }
        public long universeId { get; set; }
    }
}