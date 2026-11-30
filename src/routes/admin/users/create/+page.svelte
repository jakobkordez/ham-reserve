<script lang="ts">
	import { goto } from '$app/navigation';
	import { apiFunctions } from '$lib/api';
	import BackLink from '$lib/components/back-link.svelte';
	import { uppercaseInput } from '$lib/input-helpers';
	import { getAuthContext } from '$lib/stores/auth-state.svelte';
	import PasswordField from '../password-field.svelte';

	const auth = getAuthContext();

	let username = $state('');
	let password = $state('');
	let name = $state('');
	let email = $state('');
	let phone = $state('');
	let error = $state<string>();

	function submit() {
		error = undefined;
		auth.getAccessToken().then((token) => {
			if (!token) return;
			apiFunctions
				.createUser(token, {
					username: username.toUpperCase(),
					password,
					name,
					email: email || undefined,
					phone: phone || undefined
				})
				.then(() => {
					goto('/admin/users');
				})
				.catch((err) => {
					console.error(err);
					const msg = err.response?.data?.message ?? 'Ustvarjanje ni uspelo.';
					error = msg instanceof Array ? msg.join(', ') : String(msg);
				});
		});
	}
</script>

<div class="flex flex-col gap-6">
	<BackLink href="/admin/users" label="Uporabniki" />

	<form
		class="card-box flex max-w-xl flex-col gap-4 p-5 sm:p-6"
		onsubmit={(e) => {
			e.preventDefault();
			submit();
		}}
	>
		<h1 class="font-semibold">Nov uporabnik</h1>

		<label>
			<span class="field-label">Klicni znak</span>
			<input
				type="text"
				id="username"
				class="input input-bordered w-full font-mono uppercase"
				autocomplete="off"
				use:uppercaseInput
				bind:value={username}
			/>
		</label>
		<div>
			<label for="password" class="field-label">Začetno geslo</label>
			<PasswordField bind:value={password} />
		</div>
		<label>
			<span class="field-label">Ime in priimek</span>
			<input type="text" id="name" class="input input-bordered w-full" bind:value={name} />
		</label>
		<div class="grid gap-4 sm:grid-cols-2">
			<label>
				<span class="field-label">E-pošta</span>
				<input type="email" id="email" class="input input-bordered w-full" bind:value={email} />
			</label>
			<label>
				<span class="field-label">Telefon</span>
				<input
					type="tel"
					id="phone"
					class="input input-bordered w-full font-mono"
					bind:value={phone}
				/>
			</label>
		</div>

		{#if error}
			<p class="text-sm text-error" role="alert">{error[0].toUpperCase() + error.slice(1)}</p>
		{/if}

		<div class="flex gap-2">
			<button class="btn btn-primary" disabled={!username || !password || !name}>Ustvari</button>
			<a href="/admin/users" class="btn btn-ghost">Prekliči</a>
		</div>
	</form>
</div>
