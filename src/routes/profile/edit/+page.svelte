<script lang="ts">
	import { apiFunctions } from '$lib/api';
	import BackLink from '$lib/components/back-link.svelte';
	import ResetPasswordAlert from '$lib/components/reset-password-alert.svelte';
	import { getAuthContext } from '$lib/stores/auth-state.svelte';
	import { faCircleCheck, faCircleExclamation } from '@fortawesome/free-solid-svg-icons';
	import Fa from 'svelte-fa';

	const auth = getAuthContext();
	const user = $derived(auth.user);

	let name = $state('');
	let email = $state('');
	let phone = $state('');
	let saved = $state(false);
	let error = $state<string>();

	let oldPassword = $state('');
	let newPassword = $state('');
	let newPasswordRepeat = $state('');
	let passChanged = $state(false);
	let passChangeError = $state<string>();

	async function save() {
		error = undefined;
		saved = false;

		if (name === user?.name && email === user?.email && phone === user?.phone) {
			saved = true;
			return;
		}

		const token = await auth.getAccessToken();
		if (!token) return;
		apiFunctions
			.updateSelf(token, {
				name: name !== (user?.name ?? '') ? name : undefined,
				email: email !== (user?.email ?? '') ? email : undefined,
				phone: phone !== (user?.phone ?? '') ? phone : undefined
			})
			.then(() => {
				saved = true;
				auth.refreshUser();
			})
			.catch((e) => {
				console.error(e);
				error = e.response?.data?.message;
			});
	}

	async function changePassword() {
		passChangeError = undefined;
		passChanged = false;

		if (newPassword !== newPasswordRepeat) {
			passChangeError = 'Ponovitev novega gesla se ne ujema.';
			return;
		}

		const token = await auth.getAccessToken();
		if (!token) return;
		apiFunctions
			.updateSelfPassword(token, oldPassword, newPassword)
			.then(() => {
				passChanged = true;
				oldPassword = newPassword = newPasswordRepeat = '';
				auth.refreshUser();
			})
			.catch((e) => {
				console.error(e);
				passChangeError = e.response?.data?.message;
			});
	}

	$effect(() => {
		if (!user) return;
		name = user.name;
		email = user.email;
		phone = user.phone;
	});

	const changed = (value: string, original: string | undefined) =>
		value !== (original ?? '') ? 'input-primary' : '';
</script>

<svelte:head>
	<title>Nastavitve računa · Ham Reserve</title>
</svelte:head>

{#snippet message(kind: 'success' | 'error', text: string)}
	<div
		class="flex items-center gap-2 rounded-lg border px-3 py-2 text-sm {kind === 'success'
			? 'border-success/35 bg-success/10'
			: 'border-error/30 bg-error/10'}"
		role={kind === 'error' ? 'alert' : 'status'}
	>
		<Fa
			icon={kind === 'success' ? faCircleCheck : faCircleExclamation}
			class="shrink-0 {kind === 'success' ? 'text-success' : 'text-error'}"
		/>
		{text}
	</div>
{/snippet}

<div class="container flex flex-col gap-8 py-8 sm:py-10">
	<header class="flex flex-col gap-4">
		<BackLink href="/profile" label="Profil" />
		<h1 class="page-title">Nastavitve računa</h1>
	</header>

	<ResetPasswordAlert />

	<div class="grid gap-6 lg:grid-cols-2 lg:items-start">
		<form
			class="panel"
			onsubmit={(e) => {
				e.preventDefault();
				save();
			}}
		>
			<div class="panel-header">
				<h2 class="section-title">Osebni podatki</h2>
			</div>

			<div class="panel-body flex flex-col gap-4">
				<label>
					<span class="field-label">Klicni znak</span>
					<input
						type="text"
						value={user?.username ?? ''}
						disabled
						class="input input-bordered w-full font-mono disabled:border-base-300 disabled:bg-base-200 disabled:text-base-content/70"
					/>
				</label>

				<label>
					<span class="field-label">Ime in priimek</span>
					<input
						type="text"
						autocomplete="name"
						class="input input-bordered w-full {changed(name, user?.name)}"
						bind:value={name}
					/>
				</label>

				<label>
					<span class="field-label">
						E-pošta
						<span class="text-xs font-normal text-base-content/50">neobvezno</span>
					</span>
					<input
						type="email"
						autocomplete="email"
						class="input input-bordered w-full {changed(email, user?.email)}"
						bind:value={email}
					/>
				</label>

				<label>
					<span class="field-label">
						Telefonska številka
						<span class="text-xs font-normal text-base-content/50">neobvezno</span>
					</span>
					<input
						type="tel"
						autocomplete="tel"
						class="input input-bordered w-full {changed(phone, user?.phone)}"
						bind:value={phone}
					/>
				</label>

				{#if error}
					{@render message('error', error)}
				{/if}
				{#if saved}
					{@render message('success', 'Spremembe so shranjene.')}
				{/if}
			</div>

			<div class="flex justify-end border-t border-base-300 px-5 py-4 sm:px-6">
				<button class="btn btn-primary">Shrani spremembe</button>
			</div>
		</form>

		<form
			class="panel"
			onsubmit={(e) => {
				e.preventDefault();
				changePassword();
			}}
		>
			<div class="panel-header">
				<h2 class="section-title">Geslo</h2>
			</div>

			<div class="panel-body flex flex-col gap-4">
				<label>
					<span class="field-label">Trenutno geslo</span>
					<input
						type="password"
						autocomplete="current-password"
						class="input input-bordered w-full"
						bind:value={oldPassword}
					/>
				</label>

				<label>
					<span class="field-label">Novo geslo</span>
					<input
						type="password"
						autocomplete="new-password"
						class="input input-bordered w-full"
						bind:value={newPassword}
					/>
				</label>

				<label>
					<span class="field-label">Ponovi novo geslo</span>
					<input
						type="password"
						autocomplete="new-password"
						class="input input-bordered w-full {newPasswordRepeat &&
						newPassword !== newPasswordRepeat
							? 'input-error'
							: ''}"
						bind:value={newPasswordRepeat}
					/>
				</label>

				{#if passChangeError}
					{@render message('error', passChangeError)}
				{/if}
				{#if passChanged}
					{@render message('success', 'Geslo je spremenjeno.')}
				{/if}
			</div>

			<div class="flex justify-end border-t border-base-300 px-5 py-4 sm:px-6">
				<button class="btn btn-primary" disabled={!oldPassword || !newPassword}>
					Spremeni geslo
				</button>
			</div>
		</form>
	</div>
</div>
