using Dapper;
using Microsoft.AspNetCore.Mvc;

namespace Roblox.Website.Controllers;

[ApiController]
[Route("/apisite/promotions/v1")]
public class PromotionsController : ControllerBase
{
    [HttpPost("redeem")]
    public async Task<IActionResult> Redeem([FromBody] RedeemPromoCodeRequest request)
    {
        var userId = safeUserSession.userId;
        var code = request.code?.Trim().ToUpperInvariant();
        if (string.IsNullOrWhiteSpace(code) || code.Length > 32)
            return BadRequest(new { message = "Enter a valid promotional code." });

        return await services.economy.InTransaction<IActionResult>(async transaction =>
        {
            var db = services.economy.db;
            var promo = await db.QuerySingleOrDefaultAsync<PromoCodeEntry>(
                "SELECT id, reward_type AS \"rewardType\", reward_asset_id AS \"assetId\", currency_type AS currency, amount, max_uses AS \"maxUses\", uses, is_active AS \"isActive\" FROM promo_code WHERE code = :code FOR UPDATE",
                new { code }, transaction);

            if (promo == null || !promo.isActive || promo.uses >= promo.maxUses)
                return BadRequest(new { message = "This code is invalid or has no uses remaining." });
            var alreadyRedeemed = await db.QuerySingleOrDefaultAsync<int>(
                "SELECT 1 FROM promo_code_redemption WHERE promo_code_id = :promoCodeId AND user_id = :userId",
                new { promoCodeId = promo.id, userId }, transaction);
            if (alreadyRedeemed != 0)
                return BadRequest(new { message = "You have already redeemed this code." });

            string rewardMessage;
            if (promo.rewardType == "Currency")
            {
                if (promo.currency != "Robux" && promo.currency != "Tickets")
                    throw new Exception($"Promo code {promo.id} has an invalid currency type.");
                var balanceColumn = promo.currency == "Robux" ? "balance_robux" : "balance_tickets";
                var balance = await db.QuerySingleOrDefaultAsync<int?>(
                    $"SELECT {balanceColumn} FROM user_economy WHERE user_id = :userId FOR UPDATE",
                    new { userId }, transaction);
                if (balance == null)
                    throw new Exception($"User {userId} does not have an economy entry.");
                if (promo.amount is <= 0 or > 10000000 || balance > int.MaxValue - promo.amount)
                    return BadRequest(new { message = "This code has an invalid reward or your balance is too high." });

                await db.ExecuteAsync(
                    $"UPDATE user_economy SET {balanceColumn} = {balanceColumn} + :amount WHERE user_id = :userId",
                    new { amount = promo.amount, userId }, transaction);
                rewardMessage = $"You received {promo.amount:N0} {promo.currency}!";
            }
            else if (promo.rewardType == "Hat" && promo.assetId is > 0)
            {
                var asset = await db.QuerySingleOrDefaultAsync<PromoAssetEntry>(
                    "SELECT name, asset_type AS \"assetType\", moderation_status AS \"moderationStatus\" FROM asset WHERE id = :assetId",
                    new { assetId = promo.assetId }, transaction);
                if (asset == null || asset.assetType != Models.Assets.Type.Hat ||
                    asset.moderationStatus != Models.Assets.ModerationStatus.ReviewApproved)
                    return BadRequest(new { message = "The hat reward is no longer available." });

                var ownsAsset = await db.QuerySingleOrDefaultAsync<int>(
                    "SELECT 1 FROM user_asset WHERE user_id = :userId AND asset_id = :assetId LIMIT 1",
                    new { userId, assetId = promo.assetId }, transaction);
                if (ownsAsset != 0)
                    return BadRequest(new { message = "You already own this hat." });

                await db.ExecuteAsync(
                    "INSERT INTO user_asset (user_id, asset_id) VALUES (:userId, :assetId)",
                    new { userId, assetId = promo.assetId }, transaction);
                rewardMessage = $"You received the hat {asset.name}!";
            }
            else
            {
                throw new Exception($"Promo code {promo.id} has an invalid reward.");
            }

            await db.ExecuteAsync(
                "INSERT INTO promo_code_redemption (promo_code_id, user_id) VALUES (:promoCodeId, :userId)",
                new { promoCodeId = promo.id, userId }, transaction);
            await db.ExecuteAsync(
                "UPDATE promo_code SET uses = uses + 1 WHERE id = :id",
                new { promo.id }, transaction);

            return Ok(new { message = rewardMessage });
        });
    }

    public sealed class PromoCodeEntry
    {
        public long id { get; set; }
        public string rewardType { get; set; }
        public long? assetId { get; set; }
        public string currency { get; set; }
        public long amount { get; set; }
        public int maxUses { get; set; }
        public int uses { get; set; }
        public bool isActive { get; set; }
    }

    public sealed class PromoAssetEntry
    {
        public string name { get; set; }
        public Models.Assets.Type assetType { get; set; }
        public Models.Assets.ModerationStatus moderationStatus { get; set; }
    }
}

public class RedeemPromoCodeRequest
{
    [System.ComponentModel.DataAnnotations.Required]
    public string code { get; set; }
}
