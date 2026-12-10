using System.ComponentModel.DataAnnotations;

namespace Roblox.Dto.Admin;

public class CreatePromoCodeRequest
{
    public string? code { get; set; }

    [Required]
    public string rewardType { get; set; }

    public string? currency { get; set; }

    public long amount { get; set; }

    [Range(1, 1000000)]
    public int maxUses { get; set; }

    public long? assetId { get; set; }
}
