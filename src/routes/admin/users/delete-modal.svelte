<script lang="ts">
	import { apiFunctions } from '$lib/api';
	import type { User } from '$lib/interfaces/user.interface';
	import { getAuthContext } from '$lib/stores/auth-state.svelte';

	let {
		deleteUser = $bindable(),
		ondeleted
	}: { deleteUser: User | undefined; ondeleted?: (id: string) => void } = $props();

	const auth = getAuthContext();

	let error = $state<string>();
	let working = $state(false);

	function close() {
		deleteUser = undefined;
		error = undefined;
	}

	async function confirmDelete() {
		const user = deleteUser;
		if (!user) return;
		error = undefined;
		const token = await auth.getAccessToken();
		if (!token) return;
		working = true;
		apiFunctions
			.deleteUser(token, user._id)
			.then(() => {
				ondeleted?.(user._id);
				close();
			})
			.catch((e) => {
				console.error(e);
				error = e.response?.data?.message ?? 'Brisanje ni uspelo.';
			})
			.finally(() => (working = false));
	}
</script>

<div class="modal {deleteUser ? 'modal-open' : ''}" role="dialog" aria-modal="true">
	<div class="modal-box max-w-sm">
		<h3 class="text-lg font-bold">
			Izbriši <span class="font-callsign">{deleteUser?.username}</span>?
		</h3>
		<p class="muted mt-1 text-sm">{deleteUser?.name}</p>
		{#if error}
			<p class="mt-3 text-sm text-error">{error}</p>
		{/if}
		<div class="modal-action">
			<button type="button" class="btn btn-ghost" onclick={close}>Prekliči</button>
			<button type="button" class="btn btn-error" onclick={confirmDelete} disabled={working}>
				Izbriši
			</button>
		</div>
	</div>
	<button class="modal-backdrop" onclick={close} aria-label="Zapri"></button>
</div>
