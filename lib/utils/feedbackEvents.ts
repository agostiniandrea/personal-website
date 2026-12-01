/**
 * The feedback modal is owned by the Forest section, but the hero invites
 * people to it too. A window event keeps the two apart: the hero asks, the
 * Forest (always mounted on the homepage, even on a mobile tab where its
 * section is hidden) opens its own modal and records it the usual way.
 */
export const OPEN_FEEDBACK_EVENT = "forest-open-feedback";

export function requestFeedbackModal(): void {
  window.dispatchEvent(new Event(OPEN_FEEDBACK_EVENT));
}
