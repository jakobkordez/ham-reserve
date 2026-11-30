<script lang="ts">
	import { apiFunctions } from '$lib/api';
	import Loading from '$lib/components/loading.svelte';
	import { Role } from '$lib/enums/role.enum';
	import type { User } from '$lib/interfaces/user.interface';
	import { getAuthContext } from '$lib/stores/auth-state.svelte';
	import DeleteModal from './delete-modal.svelte';
	import ResetPasswordModal from './reset-password-modal.svelte';

	const auth = getAuthContext();

	let users = $state<User[]>();
	let deleteUser = $state<User>();
	let resetPassUser = $state<User>();
	let query = $state('');

	const me = $derived(auth.user);

	auth.getAccessToken().then((token) => {
		if (!token) return (users = []);
		apiFunctions
			.getAllUsers(token)
			.then((res) => (users = res.sort((a, b) => a.username.localeCompare(b.username))))
			.catch(console.error);
	});

	const filtered = $derived.by(() => {
		const q = query.trim().toLowerCase();
		if (!q || !users) return users;
		return users.filter(
			(u) => u.username.toLowerCase().includes(q) || (u.name ?? '').toLowerCase().includes(q)
		);
	});
</script>

<section class="card-box overflow-hidden">
	<div class="card-title-row justify-end">
		<div class="flex items-center gap-2">
			<input
				type="search"
				class="input input-sm input-bordered w-36 sm:w-48"
				placeholder="Išči"
				aria-label="Išči uporabnike"
				bind:value={query}
			/>
			<a href="/admin/users/create" class="btn btn-primary btn-sm">Nov uporabnik</a>
		</div>
	</div>

	{#if !filtered}
		<Loading />
	{:else}
		<div class="overflow-x-auto">
			<table class="data-table mt-3">
				<thead>
					<tr>
						<th>Klicni znak</th>
						<th>Ime</th>
						<th class="max-md:hidden">E-pošta</th>
						<th class="max-md:hidden">Telefon</th>
						<th><span class="sr-only">Dejanja</span></th>
					</tr>
				</thead>
				<tbody>
					{#each filtered as user (user._id)}
						<tr>
							<td class="whitespace-nowrap">
								<span class="font-callsign">{user.username}</span>
								{#if user.roles.includes(Role.Admin)}
									<span class="tag ml-1 bg-base-200 text-base-content/60">admin</span>
								{/if}
								{#if user.passwordResetRequired}
									<span class="tag ml-1 bg-warning/40 text-base-content">začasno geslo</span>
								{/if}
							</td>
							<td>{user.name}</td>
							<td class="max-md:hidden">{user.email || ''}</td>
							<td class="whitespace-nowrap font-mono max-md:hidden">{user.phone || ''}</td>
							<td class="whitespace-nowrap text-right">
								<button class="btn btn-ghost btn-xs" onclick={() => (resetPassUser = user)}>
									Ponastavi geslo
								</button>
								{#if user._id !== me?._id}
									<button
										class="btn btn-ghost btn-xs text-error"
										onclick={() => (deleteUser = user)}
									>
										Izbriši
									</button>
								{/if}
							</td>
						</tr>
					{:else}
						<tr>
							<td colspan="5" class="muted">Ni zadetkov.</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
	{/if}
</section>

<ResetPasswordModal
	bind:user={resetPassUser}
	ondone={(id) => {
		const u = users?.find((u) => u._id === id);
		if (u) u.passwordResetRequired = true;
	}}
/>
<DeleteModal bind:deleteUser ondeleted={(id) => (users = users?.filter((u) => u._id !== id))} />
