export const icons = {
  grid: 24,
  stroke: 2,
  shapes: {
    down: '<path d="m6 9 6 6 6-6"/>',
    right: '<path d="m9 18 6-6-6-6"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
    close: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
    more: '<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>',
    plus: '<path d="M5 12h14"/><path d="M12 5v14"/>',
    minus: '<path d="M5 12h14"/>',
    play: '<polygon points="6 3 20 12 6 21 6 3"/>',
    power: '<path d="M12 2v10"/><path d="M18.4 6.6a9 9 0 1 1-12.77.04"/>',
    filter: '<path d="M2 9h8c3 0 4-5 6-1.5S19 18 22 20"/>',
    reverb:
      '<path d="M4 4v16"/><path d="M4 20h16"/><path d="M7 8.5V20" opacity=".8"/><path d="M10 11V20" opacity=".65"/><path d="M13 13.5V20" opacity=".5"/><path d="M16 15.5V20" opacity=".35"/><path d="M19 17.5V20" opacity=".2"/>',
  },
} as const;

export type IconName = keyof typeof icons.shapes;
