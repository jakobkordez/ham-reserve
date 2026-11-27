<script lang="ts">
	import { apiFunctions } from '$lib/api';
	import type { Reservation } from '$lib/interfaces/reservation.interface';
	import { getAuthContext } from '$lib/stores/auth-state.svelte';
	import { faCircleExclamation, faFileArrowUp } from '@fortawesome/free-solid-svg-icons';
	import Fa from 'svelte-fa';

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
				error = e.response?.data?.message ?? 'Nalaganje ni uspelo. Poskusi znova.';
				uploading = false;
			});
	}
</script>

{#if auth.user?._id === res.user}
	<div class="flex flex-col gap-3">
		<div class="field-label mb-0">
			{res.logSummary ? 'Ponovno oddaj dnevnik' : 'Oddaj dnevnik'}
		</div>

		<label
			class="flex cursor-pointer flex-col items-center gap-1.5 rounded-lg border-2 border-dashed px-6 py-8 text-center transition-colors {dragging
				? 'border-primary bg-primary/5'
				: 'border-base-300 hover:border-primary/50 hover:bg-base-200/50'}"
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
			<Fa icon={faFileArrowUp} class="mb-1 text-2xl text-base-content/35" />
			{#if file}
				<span class="font-mono text-sm font-medium">{file.name}</span>
				<span class="text-xs text-base-content/55">
					{Math.max(1, Math.round(file.size / 1024))} KB · klikni za drugo datoteko
				</span>
			{:else}
				<span class="text-sm">
					<span class="font-medium text-primary">Izberi datoteko</span> ali jo povleci sem
				</span>
				<span class="text-xs text-base-content/55">Dnevnik v formatu ADIF (.adi)</span>
			{/if}
			<input
				type="file"
				class="sr-only"
				onchange={(e) => (file = e.currentTarget.files ? e.currentTarget.files[0] : undefined)}
			/>
		</label>

		{#if error}
			<div class="flex items-center gap-2 text-sm text-error">
				<Fa icon={faCircleExclamation} />
				{error}
			</div>
		{/if}

		<div class="flex flex-wrap items-center justify-end gap-3">
			{#if res.logSummary}
				<span class="text-xs text-base-content/55">Nova datoteka bo nadomestila obstoječo.</span>
			{/if}
			<button class="btn btn-primary" onclick={submit} disabled={!file || uploading}>
				{#if uploading}
					<span class="loading loading-spinner loading-sm"></span>
				{/if}
				{res.logSummary ? 'Nadomesti dnevnik' : 'Oddaj dnevnik'}
			</button>
		</div>
	</div>
{/if}
