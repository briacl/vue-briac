import { MotionValue, transform, useTransform } from "framer-motion";

/**
 * Comme `useTransform(progress, input, output)`, mais calculé en JavaScript (forme fonction).
 * La forme tableau peut être accélérée nativement (scroll timeline) et se désynchroniser
 * sur les scènes épinglées très hautes ; la forme fonction reste fiable partout.
 * Les valeurs hors de la plage d'entrée sont bornées aux extrémités.
 */
export function useRamp<T extends number>(progress: MotionValue<number>, input: number[], output: T[]) {
    return useTransform(progress, (v) => transform(v, input, output) as T);
}
