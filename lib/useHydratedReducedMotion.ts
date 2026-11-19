'use client';

import { useEffect, useState } from 'react';
import { useReducedMotion } from 'framer-motion';

/**
 * Like framer-motion's useReducedMotion, but always `false` on the first render so the
 * client's hydration pass matches the server HTML. The real preference applies right after.
 */
export function useHydratedReducedMotion(): boolean {
  const prefersReduced = useReducedMotion();
  const [reduce, setReduce] = useState(false);

  useEffect(() => setReduce(!!prefersReduced), [prefersReduced]);

  return reduce;
}
