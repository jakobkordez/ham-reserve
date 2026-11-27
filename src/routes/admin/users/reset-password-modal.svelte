<script lang="ts">
	import { apiFunctions } from '$lib/api';
	import type { User } from '$lib/interfaces/user.interface';
	import { getAuthContext } from '$lib/stores/auth-state.svelte';
	import PasswordField from './password-field.svelte';

	let { user = $bindable(), ondone }: { user: User | undefined; ondone?: (id: string) => void } =
		$props();

	const auth = getAuthContext();

	let password = $state('');
	let error = $state<string>();

	function close() {
		user = undefined;
		password = '';
		error = undefined;
	}

	async function confirm() {
		const target = user;
		if (!target) return;
		error = undefined;
		const token = await auth.getAccessToken();
		if (!token) return;
		apiFunctions
			.updateOtherPassword(token, target._id, password)
			.then(() => {
				ondone?.(target._id);
				close();
			})
			.catch((e) => {
				console.error(e);
				error = e.response?.data?.message ?? 'Ponastavitev ni uspela.';
			});
	}
</script>

<div class="modal {user ? 'modal-open' : ''}" role="dialog" aria-modal="true">
	<div class="modal-box max-w-md">
		<h3 class="text-lg font-semibold">Ponastavi geslo</h3>
		<p class="mt-2 text-sm text-base-content/70">
			Nastavi začasno geslo za <span class="font-callsign text-base-content">{user?.username}</span
			>. Ob naslednji prijavi bo uporabnik pozvan k menjavi gesla.
		</p>
		<div class="mt-4">
			<PasswordField bind:value={password} />
		</div>
		{#if error}
			<p class="mt-3 text-sm text-error">{error}</p>
		{/if}
		<div class="modal-action">
			<button type="button" class="btn btn-ghost" onclick={close}>Prekliči</button>
			<button type="button" class="btn btn-primary" onclick={confirm} disabled={!password}>
				Nastavi geslo
			</button>
		</div>
	</div>
	<button class="modal-backdrop" onclick={close} aria-label="Zapri"></button>
</div>
