import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

// Registo só no browser (a landing é pré-renderizada no servidor).
if (typeof window !== "undefined") gsap.registerPlugin(ScrollTrigger, useGSAP);

export { gsap, ScrollTrigger, useGSAP };

/** Curva editorial usada pelo Motion (equivalente ao "expo.out" do GSAP). */
export const EASE = [0.22, 1, 0.36, 1] as const;

export const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Media query usada em todas as timelines GSAP: sem movimento para quem o desactivou. */
export const MOTION_OK = "(prefers-reduced-motion: no-preference)";

export const APP_URL = import.meta.env.VITE_APP_URL ?? "http://localhost:5173";
export const CONTACT_URL = import.meta.env.VITE_CONTACT_URL ?? "#join";
