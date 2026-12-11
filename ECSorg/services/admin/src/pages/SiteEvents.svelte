<script lang="ts">
	import { onMount } from "svelte";
	import Main from "../components/templates/Main.svelte";
	import request from "../lib/request";

	type SiteEvent = {
		id: number;
		topic: string;
		text: string;
		imageUrl: string;
		createdAt: string;
	};

	let events: SiteEvent[] = [];
	let topic = "";
	let text = "";
	let imageMode: "upload" | "url" = "upload";
	let imageUrl = "";
	let imageFile: File | null = null;
	let errorMessage = "";
	let successMessage = "";
	let busy = false;

	async function loadEvents() {
		const response = await request.get<SiteEvent[]>("/site-events");
		events = response.data;
	}

	onMount(async () => {
		try {
			await loadEvents();
		} catch (error) {
			errorMessage = error.message;
		}
	});

	function onImageSelected(event: Event) {
		const input = event.currentTarget as HTMLInputElement;
		imageFile = input.files?.[0] ?? null;
	}

	async function createEvent(event: Event) {
		event.preventDefault();
		errorMessage = "";
		successMessage = "";
		busy = true;
		try {
			const form = new FormData();
			form.append("topic", topic.trim());
			form.append("text", text.trim());
			if (imageMode === "upload" && imageFile) {
				form.append("image", imageFile);
			} else if (imageMode === "url") {
				form.append("imageUrl", imageUrl.trim());
			}
			await request.post("/site-events", form);
			topic = "";
			text = "";
			imageUrl = "";
			imageFile = null;
			successMessage = "Event added to the site.";
			await loadEvents();
		} catch (error) {
			errorMessage = error.message;
		} finally {
			busy = false;
		}
	}

	async function deleteEvent(id: number) {
		errorMessage = "";
		successMessage = "";
		busy = true;
		try {
			await request.delete(`/site-events/${id}`);
			successMessage = "Event removed.";
			await loadEvents();
		} catch (error) {
			errorMessage = error.message;
		} finally {
			busy = false;
		}
	}
</script>

<svelte:head>
	<title>Events</title>
</svelte:head>

<Main>
	<h1>Events</h1>
	<p class="text-muted">Events are displayed in the site sidebar below Upgrade Now.</p>
	{#if errorMessage}
		<p class="text-danger" role="alert">{errorMessage}</p>
	{/if}
	{#if successMessage}
		<p class="text-success" role="status">{successMessage}</p>
	{/if}

	<form class="row g-3 mb-4" on:submit={createEvent}>
		<div class="col-md-5">
			<label class="form-label" for="event-topic">Topic</label>
			<input class="form-control" id="event-topic" type="text" maxlength="100" bind:value={topic} required disabled={busy}>
		</div>
		<div class="col-12">
			<label class="form-label" for="event-text">Event text</label>
			<textarea class="form-control" id="event-text" rows="3" maxlength="1000" bind:value={text} required disabled={busy}></textarea>
		</div>
		<fieldset class="col-12">
			<legend class="form-label">Event image</legend>
			<div class="form-check form-check-inline">
				<input class="form-check-input" id="image-upload" type="radio" name="image-mode" value="upload" bind:group={imageMode} disabled={busy}>
				<label class="form-check-label" for="image-upload">Upload PNG/JPEG</label>
			</div>
			<div class="form-check form-check-inline">
				<input class="form-check-input" id="image-url-mode" type="radio" name="image-mode" value="url" bind:group={imageMode} disabled={busy}>
				<label class="form-check-label" for="image-url-mode">Image URL</label>
			</div>
		</fieldset>
		{#if imageMode === "upload"}
			<div class="col-md-6">
				<input class="form-control" type="file" accept="image/png,image/jpeg" on:change={onImageSelected} required disabled={busy}>
				<small class="form-text text-muted">PNG or JPEG, up to 5 MB and 4096 × 4096 pixels.</small>
			</div>
		{:else}
			<div class="col-md-8">
				<label class="form-label" for="event-image-url">Image URL</label>
				<input class="form-control" id="event-image-url" type="url" maxlength="2048" bind:value={imageUrl} required disabled={busy}>
			</div>
		{/if}
		<div class="col-12">
			<button class="btn btn-primary" type="submit" disabled={busy}>Add event</button>
		</div>
	</form>

	<h2>Current events</h2>
	<div class="row">
		{#each events as siteEvent (siteEvent.id)}
			<div class="col-lg-6 mb-3">
				<div class="card h-100">
					<img class="card-img-top" src={siteEvent.imageUrl} alt={siteEvent.topic} style="max-height: 240px; object-fit: contain;">
					<div class="card-body">
						<h3 class="card-title h5">{siteEvent.topic}</h3>
						<p class="card-text" style="white-space: pre-wrap;">{siteEvent.text}</p>
						<small class="text-muted">{new Date(siteEvent.createdAt).toLocaleString()}</small>
					</div>
					<div class="card-footer text-end">
						<button class="btn btn-sm btn-outline-danger" type="button" disabled={busy} on:click={() => deleteEvent(siteEvent.id)}>Delete</button>
					</div>
				</div>
			</div>
		{:else}
			<p class="text-muted">No events have been added.</p>
		{/each}
	</div>
</Main>
