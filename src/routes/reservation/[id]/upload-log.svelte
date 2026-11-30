<script lang="ts">
	import { apiFunctions } from '$lib/api';
	import type { Reservation } from '$lib/interfaces/reservation.interface';
	import { getAuthContext } from '$lib/stores/auth-state.svelte';

	const { reservation: res }: { reservation: Reservation } = $props();

	const auth = getAuthContext();

	let error = $state<string>();
	let file = $state<File>();
	let dragging = $state(false);
	let uploading = $state(false);

	async function submit() {
		error = undefined;
		if (!file) {
			error = 'Datoteka ni izbrana.';
			return;
		}

		const token = await auth.getAccessToken();
		if (!token) return;
		uploading = true;
		apiFunctions
			.uploadLog(token, res._id, file)
			.then(() => {
				window.location.reload();
			})
			.catch((e) => {
				console.error(e);
				error = e.response?.data?.message ?? 'Nalaganje ni uspelo.';
				uploading = false;
			});
	}
</script>

{#if auth.user?._id === res.user}
	<div>
		<div
			class="flex flex-wrap items-center gap-3 rounded-box border border-dashed p-2 pl-3 {dragging
				? 'border-primary bg-primary/5'
				: 'border-base-300'}"
			role="presentation"
			ondragover={(e) => {
				e.preventDefault();
				dragging = true;
			}}
			ondragleave={() => (dragging = false)}
			ondrop={(e) => {
				e.preventDefault();
				dragging = false;
				file = e.dataTransfer?.files[0] ?? file;
			}}
		>
			<span class="min-w-0 flex-1 truncate text-sm {file ? 'font-mono' : 'text-base-content/50'}">
				{file ? file.name : 'Datoteka ADIF'}
			</span>
			<label class="btn btn-surface btn-sm">
				Izberi
				<input
					type="file"
					class="sr-only"
					onchange={(e) => (file = e.currentTarget.files ? e.currentTarget.files[0] : undefined)}
				/>
			</label>
			<button class="btn btn-primary btn-sm" onclick={submit} disabled={!file || uploading}>
				{#if uploading}
					<span class="loading loading-spinner loading-xs"></span>
				{/if}
				{res.logSummary ? 'Zamenjaj dnevnik' : 'Oddaj dnevnik'}
			</button>
		</div>

		{#if error}
			<p class="mt-2 text-sm text-error" role="alert">{error}</p>
		{/if}
	</div>
{/if}
