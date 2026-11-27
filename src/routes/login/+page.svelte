<script lang="ts">
	import { goto } from '$app/navigation';
	import { page } from '$app/stores';
	import { uppercaseInput } from '$lib/input-helpers';
	import { getAuthContext } from '$lib/stores/auth-state.svelte';
	import { faCircleExclamation, faTowerBroadcast } from '@fortawesome/free-solid-svg-icons';
	import Fa from 'svelte-fa';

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
			if (!res) error = 'Napačno uporabniško ime ali geslo.';
		});
	}
</script>

<svelte:head>
	<title>Prijava · Ham Reserve</title>
</svelte:head>

<div class="container flex justify-center py-12 sm:py-20">
	<div class="w-full max-w-sm">
		<div class="mb-8 flex flex-col items-center text-center">
			<span class="grid size-12 place-items-center rounded-xl bg-neutral text-accent shadow-sm">
				<Fa icon={faTowerBroadcast} class="text-xl" />
			</span>
			<h1 class="mt-5 text-2xl font-semibold tracking-tight">Prijava</h1>
			<p class="mt-1 text-sm text-base-content/60">Prijavi se s svojim klicnim znakom.</p>
		</div>

		<form
			class="panel flex flex-col gap-4 p-6"
			onsubmit={(e) => {
				e.preventDefault();
				login();
			}}
		>
			<label>
				<span class="field-label">Klicni znak</span>
				<input
					id="username"
					type="text"
					class="input input-bordered w-full font-mono uppercase placeholder:font-sans placeholder:normal-case"
					autocomplete="username"
					autocapitalize="characters"
					spellcheck="false"
					placeholder="npr. S56ABC"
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
				<div
					class="flex items-center gap-2 rounded-lg border border-error/30 bg-error/10 px-3 py-2 text-sm"
					role="alert"
				>
					<Fa icon={faCircleExclamation} class="shrink-0 text-error" />
					{error}
				</div>
			{/if}

			<button class="btn btn-primary mt-2 w-full" disabled={submitting}>
				{#if submitting}
					<span class="loading loading-spinner loading-sm"></span>
				{/if}
				Prijava
			</button>
		</form>

		<p class="mt-6 text-center text-xs leading-relaxed text-base-content/55">
			Nimaš računa? Račune ustvarja administrator, zato se obrni na organizatorja dogodka.
		</p>
	</div>
</div>
