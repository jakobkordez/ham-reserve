<script lang="ts">
	import { apiFunctions } from '$lib/api';
	import Loading from '$lib/components/loading.svelte';
	import StatusPill from '$lib/components/status-pill.svelte';
	import { Role } from '$lib/enums/role.enum';
	import type { User } from '$lib/interfaces/user.interface';
	import { getAuthContext } from '$lib/stores/auth-state.svelte';
	import {
		faCrown,
		faEnvelope,
		faKey,
		faMagnifyingGlass,
		faPhone,
		faPlus,
		faTrash
	} from '@fortawesome/free-solid-svg-icons';
	import Fa from 'svelte-fa';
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

<section class="flex flex-col gap-4">
	<div class="flex flex-wrap items-end justify-between gap-3">
		<div>
			<h1 class="text-2xl font-semibold tracking-tight">Uporabniki</h1>
			{#if users}
				<p class="mt-0.5 text-sm text-base-content/60">Skupaj {users.length}</p>
			{/if}
		</div>

		<div class="flex items-center gap-2">
			<label class="input input-sm input-bordered flex items-center gap-2">
				<Fa icon={faMagnifyingGlass} class="text-xs text-base-content/40" />
				<input type="search" class="w-36 sm:w-48" placeholder="Išči" bind:value={query} />
			</label>
			<a href="/admin/users/create" class="btn btn-primary btn-sm">
				<Fa icon={faPlus} class="text-xs" />
				Nov uporabnik
			</a>
		</div>
	</div>

	{#if !filtered}
		<Loading />
	{:else}
		<div class="panel overflow-hidden">
			<div class="overflow-x-auto">
				<table class="table">
					<thead>
						<tr class="border-base-300 text-xs text-base-content/55">
							<th>Uporabnik</th>
							<th class="max-md:hidden">Kontakt</th>
							<th>Geslo</th>
							<th class="text-right">Dejanja</th>
						</tr>
					</thead>
					<tbody>
						{#each filtered as user (user._id)}
							<tr class="border-base-300 transition-colors hover:bg-base-200/60">
								<td>
									<div class="flex items-center gap-2">
										<span class="font-callsign text-base">{user.username}</span>
										{#if user.roles.includes(Role.Admin)}
											<span
												class="inline-flex items-center gap-1 rounded-full border border-base-300 px-2 py-px text-[11px] font-medium text-base-content/70"
											>
												<Fa icon={faCrown} class="text-[9px] text-accent" />
												Admin
											</span>
										{/if}
									</div>
									<div class="text-sm text-base-content/70">{user.name}</div>
								</td>
								<td class="text-sm text-base-content/70 max-md:hidden">
									<div class="flex items-center gap-2">
										<Fa icon={faEnvelope} class="w-3 text-[11px] text-base-content/35" />
										{user.email || '—'}
									</div>
									<div class="flex items-center gap-2">
										<Fa icon={faPhone} class="w-3 text-[11px] text-base-content/35" />
										{user.phone || '—'}
									</div>
								</td>
								<td>
									{#if user.passwordResetRequired}
										<StatusPill tone="warning">Začasno</StatusPill>
									{:else}
										<StatusPill>Lastno</StatusPill>
									{/if}
								</td>
								<td>
									<div class="flex justify-end gap-1">
										<button
											class="btn btn-square btn-ghost btn-sm"
											onclick={() => (resetPassUser = user)}
											aria-label="Ponastavi geslo za {user.username}"
											title="Ponastavi geslo"
										>
											<Fa icon={faKey} class="text-xs" />
										</button>
										<button
											class="btn btn-square btn-ghost btn-sm text-error hover:bg-error/10 {user._id ===
											me?._id
												? 'invisible'
												: ''}"
											onclick={() => (deleteUser = user)}
											aria-label="Izbriši {user.username}"
											title="Izbriši"
										>
											<Fa icon={faTrash} class="text-xs" />
										</button>
									</div>
								</td>
							</tr>
						{:else}
							<tr>
								<td colspan="4" class="py-10 text-center text-sm text-base-content/55">
									{query ? 'Ni zadetkov.' : 'Ni uporabnikov.'}
								</td>
							</tr>
						{/each}
					</tbody>
				</table>
			</div>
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
