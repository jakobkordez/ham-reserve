<script lang="ts">
	import { page } from '$app/stores';
	import { Role } from '$lib/enums/role.enum';
	import { getAuthContext } from '$lib/stores/auth-state.svelte';
	import { faChevronDown } from '@fortawesome/free-solid-svg-icons';
	import Fa from 'svelte-fa';
	import Clock from './clock.svelte';
	import ThemeToggle from './theme-toggle.svelte';

	let menuOpen = $state(false);

	const auth = getAuthContext();

	const isAdmin = $derived(auth.user?.roles.includes(Role.Admin) ?? false);
	const path = $derived($page.url.pathname);

	const navClass = (active: boolean) =>
		`rounded-btn px-3 py-1.5 text-sm ${
			active ? 'bg-white/10 font-medium' : 'text-neutral-content/70 hover:text-neutral-content'
		}`;
</script>

<svelte:window onkeydown={(e) => e.key === 'Escape' && (menuOpen = false)} />

<header class="sticky top-0 z-30 bg-neutral text-neutral-content">
	<div class="container flex h-14 items-center gap-4">
		<a href="/" class="mr-2 whitespace-nowrap font-bold">Ham Reserve</a>

		<nav class="hidden items-center gap-1 md:flex">
			<a href="/" class={navClass(!path.startsWith('/admin') && !path.startsWith('/profile'))}>
				Dogodki
			</a>
			{#if isAdmin}
				<a href="/admin/events" class={navClass(path.startsWith('/admin'))}>Administracija</a>
			{/if}
		</nav>

		<div class="ml-auto flex items-center gap-3 sm:gap-4">
			<Clock />

			{#if auth.user}
				<div class="relative">
					<button
						class="flex items-center gap-1.5 rounded-btn px-2 py-1.5 font-mono text-sm font-semibold hover:bg-white/10"
						onclick={() => (menuOpen = !menuOpen)}
						aria-expanded={menuOpen}
						aria-haspopup="menu"
					>
						{auth.user.username}
						<Fa icon={faChevronDown} class="text-[10px] opacity-50" />
					</button>

					{#if menuOpen}
						<button
							class="fixed inset-0 z-40 cursor-default"
							tabindex="-1"
							aria-label="Zapri meni"
							onclick={() => (menuOpen = false)}
						></button>
						<div
							class="absolute right-0 top-full z-50 mt-1 w-52 rounded-box border border-base-300 bg-base-100 p-1 text-sm text-base-content shadow-lg"
							role="menu"
						>
							<a
								href="/profile"
								role="menuitem"
								class="block rounded-btn px-3 py-2 hover:bg-base-200"
								onclick={() => (menuOpen = false)}
							>
								Profil
							</a>
							{#if isAdmin}
								<a
									href="/admin/events"
									role="menuitem"
									class="block rounded-btn px-3 py-2 hover:bg-base-200 md:hidden"
									onclick={() => (menuOpen = false)}
								>
									Administracija
								</a>
							{/if}
							<button
								role="menuitem"
								class="block w-full rounded-btn px-3 py-2 text-left hover:bg-base-200"
								onclick={() => {
									auth.logout();
									menuOpen = false;
								}}
							>
								Odjava
							</button>
						</div>
					{/if}
				</div>
			{:else if auth.user === null}
				<a href="/login" class="btn btn-primary btn-sm">Prijava</a>
			{/if}

			<ThemeToggle />
		</div>
	</div>
</header>
