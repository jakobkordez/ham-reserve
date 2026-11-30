<script lang="ts">
	import { goto } from '$app/navigation';
	import { page } from '$app/stores';
	import { uppercaseInput } from '$lib/input-helpers';
	import { getAuthContext } from '$lib/stores/auth-state.svelte';

	const redirect = $page.url.searchParams.get('redirect');

	const auth = getAuthContext();

	$effect(() => {
		if (auth.user) goto(redirect || '/');
	});

	let username = $state('');
	let password = $state('');
	let submitting = $state(false);

	let error = $state<string>();

	function login() {
		error = undefined;
		submitting = true;

		auth.login(username, password).then((res) => {
			submitting = false;
			if (!res) error = 'Napačen klicni znak ali geslo.';
		});
	}
</script>

<svelte:head>
	<title>Prijava · Ham Reserve</title>
</svelte:head>

<div class="container flex justify-center py-16">
	<form
		class="card-box flex w-full max-w-sm flex-col gap-4 p-6"
		onsubmit={(e) => {
			e.preventDefault();
			login();
		}}
	>
		<h1 class="text-xl font-bold">Prijava</h1>

		<label>
			<span class="field-label">Klicni znak</span>
			<input
				id="username"
				type="text"
				class="input input-bordered w-full font-mono uppercase"
				autocomplete="username"
				autocapitalize="characters"
				spellcheck="false"
				use:uppercaseInput
				bind:value={username}
			/>
		</label>

		<label>
			<span class="field-label">Geslo</span>
			<input
				id="password"
				type="password"
				class="input input-bordered w-full"
				autocomplete="current-password"
				bind:value={password}
			/>
		</label>

		{#if error}
			<p class="text-sm text-error" role="alert">{error}</p>
		{/if}

		<button class="btn btn-primary mt-1" disabled={submitting}>
			{#if submitting}
				<span class="loading loading-spinner loading-xs"></span>
			{/if}
			Prijava
		</button>
	</form>
</div>
