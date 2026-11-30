<script lang="ts">
	import { apiFunctions } from '$lib/api';
	import Loading from '$lib/components/loading.svelte';
	import { uppercaseInput } from '$lib/input-helpers';
	import type { Event } from '$lib/interfaces/event.interface';
	import type { User } from '$lib/interfaces/user.interface';
	import { getAuthContext } from '$lib/stores/auth-state.svelte';
	import { faXmark } from '@fortawesome/free-solid-svg-icons';
	import Fa from 'svelte-fa';

	const { event }: { event: Event } = $props();

	const auth = getAuthContext();

	let users = $state<User[]>();
	let error = $state<string>();

	let usernameInput = $state('');

	$effect(() => {
		auth.getAccessToken().then((token) => {
			if (!token) return;
			apiFunctions
				.getManyUsers(token, event.access)
				.then((r) => (users = r))
				.catch(console.error);
		});
	});

	async function grantAccess() {
		error = undefined;
		try {
			const token = await auth.getAccessToken();
			if (!token) throw Error('Unauthenticated');
			const user = await apiFunctions.findByUsername(token, usernameInput.toUpperCase());
			await apiFunctions.grantEventAccess(token, event._id, user._id);
			if (!users?.some((u) => u._id === user._id)) users?.push(user);
			usernameInput = '';

			// eslint-disable-next-line @typescript-eslint/no-explicit-any
		} catch (err: any) {
			console.error(err);
			error = err.response?.data?.message ?? 'Dodajanje ni uspelo.';
		}
	}

	async function revokeAccess(userId: string) {
		try {
			const token = await auth.getAccessToken();
			if (!token) throw Error('Unauthenticated');
			await apiFunctions.revokeEventAccess(token, event._id, userId);
			users = users?.filter((u) => u._id !== userId);
		} catch (err) {
			console.error(err);
		}
	}
</script>

<section class="card-box">
	<div class="card-title-row">
		<h2>Aktivatorji</h2>
	</div>

	<div class="flex flex-col gap-4 p-5 sm:p-6">
		<form
			class="flex max-w-sm gap-2"
			onsubmit={(e) => {
				e.preventDefault();
				grantAccess();
			}}
		>
			<input
				class="input input-sm input-bordered min-w-0 flex-1 font-mono uppercase"
				placeholder="Klicni znak"
				aria-label="Klicni znak uporabnika"
				use:uppercaseInput
				bind:value={usernameInput}
			/>
			<button class="btn btn-primary btn-sm" disabled={!usernameInput}>Dodaj</button>
		</form>

		{#if error}
			<p class="text-sm text-error" role="alert">{error}</p>
		{/if}

		{#if !users}
			<Loading class="py-2" />
		{:else if users.length > 0}
			<ul class="flex flex-wrap gap-2">
				{#each users as user (user._id)}
					<li
						class="inline-flex items-center gap-1 rounded-full bg-base-200 py-1 pl-3 pr-1"
						title={user.name}
					>
						<span class="font-callsign text-sm">{user.username}</span>
						<button
							class="grid size-6 place-items-center rounded-full text-base-content/40 hover:bg-base-300 hover:text-base-content"
							onclick={() => revokeAccess(user._id)}
							aria-label="Odstrani {user.username}"
						>
							<Fa icon={faXmark} class="text-xs" />
						</button>
					</li>
				{/each}
			</ul>
		{/if}
	</div>
</section>
