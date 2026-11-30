<script lang="ts">
	import { apiFunctions } from '$lib/api';
	import BackLink from '$lib/components/back-link.svelte';
	import ResetPasswordAlert from '$lib/components/reset-password-alert.svelte';
	import { getAuthContext } from '$lib/stores/auth-state.svelte';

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
	<title>Nastavitve · Ham Reserve</title>
</svelte:head>

{#snippet message(kind: 'success' | 'error', text: string)}
	<p
		class="text-sm {kind === 'success' ? 'text-base-content/70' : 'text-error'}"
		role={kind === 'error' ? 'alert' : 'status'}
	>
		{text}
	</p>
{/snippet}

<div class="container flex flex-col gap-6 py-8">
	<BackLink href="/profile" label="Profil" />

	<ResetPasswordAlert />

	<div class="grid items-start gap-6 lg:grid-cols-2">
		<form
			class="card-box flex flex-col gap-4 p-5 sm:p-6"
			onsubmit={(e) => {
				e.preventDefault();
				save();
			}}
		>
			<h2 class="font-semibold">Podatki</h2>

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
				<span class="field-label">E-pošta</span>
				<input
					type="email"
					autocomplete="email"
					class="input input-bordered w-full {changed(email, user?.email)}"
					bind:value={email}
				/>
			</label>

			<label>
				<span class="field-label">Telefon</span>
				<input
					type="tel"
					autocomplete="tel"
					class="input input-bordered w-full font-mono {changed(phone, user?.phone)}"
					bind:value={phone}
				/>
			</label>

			{#if error}
				{@render message('error', error)}
			{/if}
			{#if saved}
				{@render message('success', 'Shranjeno.')}
			{/if}

			<button class="btn btn-primary self-start">Shrani</button>
		</form>

		<form
			class="card-box flex flex-col gap-4 p-5 sm:p-6"
			onsubmit={(e) => {
				e.preventDefault();
				changePassword();
			}}
		>
			<h2 class="font-semibold">Geslo</h2>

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
					class="input input-bordered w-full {newPasswordRepeat && newPassword !== newPasswordRepeat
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

			<button class="btn btn-primary self-start" disabled={!oldPassword || !newPassword}>
				Spremeni geslo
			</button>
		</form>
	</div>
</div>
