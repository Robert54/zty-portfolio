import { create } from "zustand";

// Shared between the home page particle scene and the chapter line under it.
// `shown`:   index of the chapter whose figure the particles form right now (-1: none, free swirl).
//            The particle scene writes it; the chapter line lights that stop.
// `pointed`: index of the chapter under the mouse or pen on the chapter line (-1: none).
// `focused`: index of the chapter link that has keyboard focus (-1: none).
//            The chapter line writes both; the particle scene holds that chapter's figure
//            (the pointed one first), so the mouse and the keyboard don't undo each other.
// `lines`:   the chapter line elements on the page (normally one; two for a moment while the page
//            transition shows a second copy), so the scene can stand the figures just above the line.
export const useJourneyStage = create(() => ({ shown: -1, pointed: -1, focused: -1, lines: [] }));
