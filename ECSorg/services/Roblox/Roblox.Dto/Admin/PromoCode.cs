using System.ComponentModel.DataAnnotations;

namespace Roblox.Dto.Admin;

public class CreatePromoCodeRequest
{
    [Required]
    public string currency { get; set; }

    [Range(1, 10000000)]
    public long amount { get; set; }

    [Range(1, 1000000)]
    public int maxUses { get; set; }
}
