<script lang="ts">
	import { apiFunctions } from '$lib/api';
	import Loading from '$lib/components/loading.svelte';
	import { uppercaseInput } from '$lib/input-helpers';
	import type { Event } from '$lib/interfaces/event.interface';
	import type { User } from '$lib/interfaces/user.interface';
	import { getAuthContext } from '$lib/stores/auth-state.svelte';
	import { faCircleExclamation, faPlus, faXmark } from '@fortawesome/free-solid-svg-icons';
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

<section class="panel">
	<div class="panel-header">
		<div>
			<h2 class="section-title">Aktivatorji</h2>
			<p class="mt-0.5 text-sm text-base-content/60">
				Operaterji, ki lahko rezervirajo termine za ta dogodek.
			</p>
		</div>
		{#if users}
			<span class="font-mono text-sm text-base-content/55">{users.length}</span>
		{/if}
	</div>

	<div class="panel-body flex flex-col gap-4">
		<form
			class="flex gap-2"
			onsubmit={(e) => {
				e.preventDefault();
				grantAccess();
			}}
		>
			<input
				class="input input-bordered min-w-0 flex-1 font-mono uppercase placeholder:font-sans placeholder:normal-case"
				placeholder="Klicni znak, npr. S56ABC"
				aria-label="Klicni znak uporabnika"
				use:uppercaseInput
				bind:value={usernameInput}
			/>
			<button class="btn btn-primary" disabled={!usernameInput}>
				<Fa icon={faPlus} class="text-xs" />
				Dodaj
			</button>
		</form>

		{#if error}
			<div class="flex items-center gap-2 text-sm text-error" role="alert">
				<Fa icon={faCircleExclamation} />
				{error}
			</div>
		{/if}

		{#if !users}
			<Loading class="py-4" />
		{:else if users.length === 0}
			<p class="text-sm text-base-content/55">Dogodek še nima aktivatorjev.</p>
		{:else}
			<ul class="flex flex-wrap gap-2">
				{#each users as user (user._id)}
					<li
						class="inline-flex items-center gap-2 rounded-full border border-base-300 bg-base-200 py-1 pl-3.5 pr-1"
						title={user.name}
					>
						<span class="font-callsign text-sm">{user.username}</span>
						<button
							class="btn btn-circle btn-ghost btn-xs text-base-content/50 hover:text-error"
							onclick={() => revokeAccess(user._id)}
							aria-label="Odstrani {user.username}"
						>
							<Fa icon={faXmark} />
						</button>
					</li>
				{/each}
			</ul>
		{/if}
	</div>
</section>
