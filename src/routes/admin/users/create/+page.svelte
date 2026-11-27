<script lang="ts">
	import { goto } from '$app/navigation';
	import { apiFunctions } from '$lib/api';
	import BackLink from '$lib/components/back-link.svelte';
	import { uppercaseInput } from '$lib/input-helpers';
	import { getAuthContext } from '$lib/stores/auth-state.svelte';
	import { faCircleExclamation } from '@fortawesome/free-solid-svg-icons';
	import Fa from 'svelte-fa';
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

<div class="mx-auto flex w-full max-w-xl flex-col gap-6">
	<BackLink href="/admin/users" label="Uporabniki" />

	<form
		class="panel"
		onsubmit={(e) => {
			e.preventDefault();
			submit();
		}}
	>
		<div class="panel-header">
			<div>
				<h1 class="section-title">Nov uporabnik</h1>
				<p class="mt-0.5 text-sm text-base-content/60">
					Ob prvi prijavi bo uporabnik pozvan k menjavi gesla.
				</p>
			</div>
		</div>

		<div class="panel-body flex flex-col gap-4">
			<label>
				<span class="field-label">Klicni znak</span>
				<input
					type="text"
					id="username"
					class="input input-bordered w-full font-mono uppercase"
					placeholder="S50HQ"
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
				<input
					type="text"
					id="name"
					class="input input-bordered w-full"
					placeholder="Janez Novak"
					bind:value={name}
				/>
			</label>
			<div class="grid gap-4 sm:grid-cols-2">
				<label>
					<span class="field-label">
						E-pošta
						<span class="text-xs font-normal text-base-content/50">neobvezno</span>
					</span>
					<input
						type="email"
						id="email"
						class="input input-bordered w-full"
						placeholder="s50hq@hamradio.si"
						bind:value={email}
					/>
				</label>
				<label>
					<span class="field-label">
						Telefon
						<span class="text-xs font-normal text-base-content/50">neobvezno</span>
					</span>
					<input
						type="tel"
						id="phone"
						class="input input-bordered w-full"
						placeholder="+386 40 555 555"
						bind:value={phone}
					/>
				</label>
			</div>

			{#if error}
				<div
					class="flex items-center gap-2 rounded-lg border border-error/30 bg-error/10 px-3 py-2 text-sm"
					role="alert"
				>
					<Fa icon={faCircleExclamation} class="shrink-0 text-error" />
					{error[0].toUpperCase() + error.slice(1)}
				</div>
			{/if}
		</div>

		<div class="flex justify-end gap-2 border-t border-base-300 px-5 py-4 sm:px-6">
			<a href="/admin/users" class="btn btn-ghost">Prekliči</a>
			<button class="btn btn-primary" disabled={!username || !password || !name}>
				Ustvari uporabnika
			</button>
		</div>
	</form>
</div>
