<script lang="ts">
	import { apiFunctions } from '$lib/api';
	import type { Reservation } from '$lib/interfaces/reservation.interface';
	import { getAuthContext } from '$lib/stores/auth-state.svelte';
	import { getUTCRangeString } from '$lib/util/date.util';
	import { combineReservations, reservationSlots } from '$lib/util/slots.util';

	let {
		open = $bindable(false),
		reservations,
		operator,
		onmerged
	}: {
		open?: boolean;
		/** The reservations to merge. */
		reservations: Reservation[];
		/** Callsign of the operator, shown when merging someone else's reservations. */
		operator?: string;
		/** Called with the merged reservation; the dialog stays busy until it settles. */
		onmerged: (merged: Reservation) => unknown;
	} = $props();

	const auth = getAuthContext();

	let merging = $state(false);
	let error = $state<string[]>();

	const preview = $derived(
		reservations.length > 1 ? reservationSlots(combineReservations(reservations)) : []
	);

	function close() {
		open = false;
		error = undefined;
	}

	function messageOf(err: unknown): string[] {
		// eslint-disable-next-line @typescript-eslint/no-explicit-any
		const msg = (err as any)?.response?.data?.message;
		if (msg instanceof Array) return msg.map(String);
		return [msg ? String(msg) : 'Prišlo je do napake. Poskusi znova.'];
	}

	async function merge() {
		error = undefined;
		const token = await auth.getAccessToken();
		if (!token) {
			error = ['Seja je potekla. Prijavi se znova.'];
			return;
		}
		merging = true;
		try {
			const merged = await apiFunctions.mergeReservations(
				token,
				reservations.map((r) => r._id)
			);
			await onmerged(merged);
			close();
		} catch (err) {
			console.error(err);
			error = messageOf(err);
		} finally {
			merging = false;
		}
	}
</script>

<div class="modal {open ? 'modal-open' : ''}" role="dialog" aria-modal="true">
	<div class="modal-box max-w-md">
		<h3 class="text-lg font-bold">Združi rezervacije</h3>
		{#if operator}
			<p class="mt-1 text-sm">Operater <span class="font-callsign">{operator}</span></p>
		{/if}
		<p class="mt-2 text-sm">
			Izbrane rezervacije bodo združene v eno. Termini ostanejo enaki, za vse skupaj pa se odda en
			dnevnik.
		</p>

		<ul class="mt-4 flex flex-col gap-1.5 rounded-box bg-base-200 p-3 font-mono text-sm">
			{#each preview as slot}
				<li class="flex flex-wrap justify-between gap-x-4">
					<span>{getUTCRangeString(slot.startDateTime, slot.endDateTime)}</span>
					<span class="text-base-content/60">
						{slot.bands.join(', ')} · {slot.modes.join(', ')}
					</span>
				</li>
			{/each}
		</ul>

		<p class="muted mt-3 text-sm">Združitve ni mogoče razveljaviti.</p>

		{#each error ?? [] as e}
			<p class="mt-2 text-sm text-error" role="alert">{e}</p>
		{/each}

		<div class="modal-action">
			<button class="btn btn-ghost" onclick={close}>Prekliči</button>
			<button class="btn btn-primary" onclick={merge} disabled={merging}>
				{#if merging}
					<span class="loading loading-spinner loading-sm"></span>
				{/if}
				Združi
			</button>
		</div>
	</div>
	<button class="modal-backdrop" onclick={close} aria-label="Zapri"></button>
</div>
