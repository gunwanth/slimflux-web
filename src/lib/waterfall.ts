// Keep vertical page scrolling available everywhere except the touch handle.
function drag(node: HTMLElement, move: (dy: number) => void, end: (dy: number) => void) {
	const events = new AbortController();
	const options = { signal: events.signal };
	let pointer = -1;
	let start = 0;
	let moved = false;
	node.addEventListener('pointerdown', e => {
		if (!e.isPrimary || e.button !== 0) return;
		moved = false;
		if (e.pointerType === 'touch' && !node.matches('button') &&
			!(e.target as Element).closest('.pull')) return;
		start = e.clientY;
		pointer = e.pointerId;
		node.setPointerCapture(pointer);
	}, options);
	node.addEventListener('pointermove', e => {
		if (pointer !== e.pointerId) return;
		const dy = e.clientY - start;
		if (Math.abs(dy) > 5) moved = true;
		if (moved) move(dy);
	}, options);
	function finish(e: PointerEvent) {
		if (pointer !== e.pointerId) return;
		pointer = -1;
		if (moved) end(e.type === 'pointerup' ? e.clientY - start : 0);
	}
	node.addEventListener('pointerup', finish, options);
	node.addEventListener('lostpointercapture', finish, options);
	node.addEventListener('pointercancel', finish, options);
	node.addEventListener('click', e => {
		// A programmatic or keyboard click must not consume the pending pointer click.
		if (e.detail === 0) return;
		if (moved) {
			e.preventDefault();
			e.stopImmediatePropagation();
		}
		moved = false;
	}, { ...options, capture: true });
	return () => events.abort();
}

export function menuDrag(button: HTMLButtonElement) {
	const direction = button.getAttribute('aria-controls') === 'chapter-links' ? -1 : 1;
	return drag(button, () => {}, dy => {
		if (Math.abs(dy) > 16 && (dy * direction > 0) !== (button.getAttribute('aria-expanded') === 'true')) {
			button.click();
		}
	});
}

export function waterfall(details: HTMLDetailsElement) {
	const summary = details.querySelector('summary')!;
	const body = details.querySelector<HTMLElement>('.drop-body')!;
	const reduce = matchMedia('(prefers-reduced-motion: reduce)');
	if (!body.animate) return;
	let target = details.open;
	let motion: Animation | undefined;
	let cascade: Animation[] = [];

	function stop() {
		motion?.cancel();
		motion = undefined;
		for (const animation of cascade) animation.cancel();
		cascade = [];
	}
	function settle(open: boolean) {
		const from = details.open ? body.getBoundingClientRect().height : 0;
		stop();
		target = open;
		details.open = true;
		body.style.height = '';
		const to = open ? body.scrollHeight : 0;
		if (reduce.matches || Math.abs(from - to) < 1) {
			details.open = open;
			return;
		}
		motion = body.animate([{ height: from + 'px' }, { height: to + 'px' }], {
			duration: open ? 480 : 340, easing: 'cubic-bezier(.22,.76,.22,1)'
		});
		motion.onfinish = () => {
			details.open = open;
			motion = undefined;
		};
		if (open && from < 5) {
			cascade = Array.from(body.children, (child, index) => child.animate(
				[{ opacity: 0, transform: 'translateY(-9px)' }, { opacity: 1, transform: 'none' }],
				{ duration: 330, delay: 45 + Math.min(index, 6) * 45, easing: 'ease-out', fill: 'backwards' }
			));
		}
	}
	const cleanup = drag(summary, dy => {
		if (reduce.matches) return;
		stop();
		details.open = true;
		body.style.height = '0px';
		const max = body.scrollHeight;
		body.style.height = Math.max(0, Math.min(max, (target ? max : 0) + dy)) + 'px';
	}, dy => settle(Math.abs(dy) > 16 ? dy > 0 : target));
	function toggle(e: MouseEvent) {
		e.preventDefault();
		settle(!target);
	}
	function escape(e: KeyboardEvent) {
		if (e.key === 'Escape' && details.open) {
			settle(false);
			summary.focus();
		}
	}
	summary.addEventListener('click', toggle);
	details.addEventListener('keydown', escape);
	return () => {
		stop();
		cleanup();
		summary.removeEventListener('click', toggle);
		details.removeEventListener('keydown', escape);
	};
}
