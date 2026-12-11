<script lang="ts">
	import { onMount } from "svelte";
	import Main from "../components/templates/Main.svelte";
	import request from "../lib/request";

	type PromoCode = {
		id: number;
		code: string;
		rewardType: "Currency" | "Hat";
		assetId: number | null;
		currency: "Robux" | "Tickets";
		amount: number;
		maxUses: number;
		uses: number;
		isActive: boolean;
		createdAt: string;
		redemptions: {
			userId: number;
			username: string | null;
			redeemedAt: string;
		}[];
	};

	let codes: PromoCode[] = [];
	let currency: "Robux" | "Tickets" = "Robux";
	let rewardType: "Currency" | "Hat" = "Currency";
	let code = "";
	let amount = 100;
	let assetId: number | null = null;
	let maxUses = 1;
	let createdCode = "";
	let errorMessage = "";
	let successMessage = "";
	let busy = false;

	async function loadCodes() {
		const response = await request.get<PromoCode[]>("/promocodes/list");
		codes = response.data;
	}

	onMount(async () => {
		try {
			await loadCodes();
		} catch (error) {
			errorMessage = error.message;
		}
	});

	async function createCode(event: Event) {
		event.preventDefault();
		errorMessage = "";
		successMessage = "";
		createdCode = "";
		busy = true;
		try {
			const response = await request.post<{ code: string }>("/promocodes/create", {
				code: code.trim() || null,
				rewardType,
				currency: rewardType === "Currency" ? currency : null,
				amount: rewardType === "Currency" ? Number(amount) : 0,
				assetId: rewardType === "Hat" ? Number(assetId) : null,
				maxUses: Number(maxUses),
			});
			createdCode = response.data.code;
			successMessage = "Promo code created. Copy it now; this code can be redeemed by any account until its use limit is reached.";
			await loadCodes();
		} catch (error) {
			errorMessage = error.message;
		} finally {
			busy = false;
		}
	}

	async function deactivateCode(id: number) {
		errorMessage = "";
		successMessage = "";
		busy = true;
		try {
			await request.post(`/promocodes/${id}/deactivate`);
			successMessage = "Promo code deactivated.";
			await loadCodes();
		} catch (error) {
			errorMessage = error.message;
		} finally {
			busy = false;
		}
	}
</script>

<svelte:head>
	<title>Promo Codes</title>
</svelte:head>

<Main>
	<h1>Promo Codes</h1>
	{#if errorMessage}
		<p class="text-danger" role="alert">{errorMessage}</p>
	{/if}
	{#if successMessage}
		<p class="text-success" role="status">{successMessage}</p>
	{/if}
	{#if createdCode}
		<p>New code: <code>{createdCode}</code></p>
	{/if}

	<form class="row g-3 mb-4" on:submit={createCode}>
		<div class="col-md-4">
			<label class="form-label" for="code">Custom code (optional)</label>
			<input class="form-control" id="code" type="text" maxlength="32" bind:value={code} placeholder="e.g. DSORRYFORDELAY" disabled={busy}>
		</div>
		<div class="col-md-3">
			<label class="form-label" for="reward-type">Reward type</label>
			<select class="form-select" id="reward-type" bind:value={rewardType} disabled={busy}>
				<option value="Currency">Currency</option>
				<option value="Hat">Hat by asset ID</option>
			</select>
		</div>
		{#if rewardType === "Currency"}
			<div class="col-md-2">
				<label class="form-label" for="currency">Currency</label>
				<select class="form-select" id="currency" bind:value={currency} disabled={busy}>
					<option value="Robux">Robux</option>
					<option value="Tickets">Tix</option>
				</select>
			</div>
			<div class="col-md-3">
				<label class="form-label" for="amount">Reward (1-10,000,000)</label>
				<input class="form-control" id="amount" type="number" min="1" max="10000000" step="1" bind:value={amount} required disabled={busy}>
			</div>
		{:else}
			<div class="col-md-3">
				<label class="form-label" for="asset-id">Hat asset ID</label>
				<input class="form-control" id="asset-id" type="number" min="1" step="1" bind:value={assetId} required disabled={busy}>
			</div>
		{/if}
		<div class="col-md-3">
			<label class="form-label" for="max-uses">Maximum redemptions</label>
			<input class="form-control" id="max-uses" type="number" min="1" max="1000000" step="1" bind:value={maxUses} required disabled={busy}>
		</div>
		<div class="col-md-3">
			<button class="btn btn-primary" type="submit" disabled={busy}>Create promo code</button>
		</div>
	</form>

	<h2>Existing codes</h2>
	<div class="table-responsive">
		<table class="table">
			<thead>
				<tr>
					<th>Code</th>
					<th>Reward</th>
					<th>Uses</th>
					<th>Redeemed by</th>
					<th>Created</th>
					<th>Status</th>
					<th></th>
				</tr>
			</thead>
			<tbody>
				{#each codes as code (code.id)}
					<tr>
						<td><code>{code.code}</code></td>
						<td>{code.rewardType === "Hat" ? `Hat asset #${code.assetId}` : `${code.amount.toLocaleString()} ${code.currency === "Tickets" ? "Tix" : code.currency}`}</td>
						<td>{code.uses} / {code.maxUses}</td>
						<td>
							{#if code.redemptions.length}
								<ul class="mb-0 ps-3">
									{#each code.redemptions as redemption (redemption.userId)}
										<li>
											<a href={`/admin/manage-user/${redemption.userId}`}>{redemption.username || "Unknown user"}</a>
											<small class="text-muted">(UID {redemption.userId})</small>
											{#if redemption.redeemedAt}
												<small class="text-muted d-block">{new Date(redemption.redeemedAt).toLocaleString()}</small>
											{/if}
										</li>
									{/each}
								</ul>
							{:else}
								<span class="text-muted">None</span>
							{/if}
						</td>
						<td>{new Date(code.createdAt).toLocaleString()}</td>
						<td>{!code.isActive ? "Inactive" : code.uses >= code.maxUses ? "Exhausted" : "Active"}</td>
						<td>
							{#if code.isActive && code.uses < code.maxUses}
								<button class="btn btn-sm btn-outline-danger" type="button" disabled={busy} on:click={() => deactivateCode(code.id)}>Deactivate</button>
							{/if}
						</td>
					</tr>
				{:else}
					<tr><td colspan="7">No promo codes created yet.</td></tr>
				{/each}
			</tbody>
		</table>
	</div>
</Main>
