"use client";

import { startTransition, useActionState, type FormEvent } from "react";

/**
 * useActionState for forms that must KEEP what the user typed when the server returns an error.
 * (A plain <form action={fn}> resets uncontrolled fields after every submission in React 19.)
 */
export function useFormAction<S>(fn: (state: Awaited<S>, fd: FormData) => S | Promise<S>, initial: Awaited<S>) {
  const [state, dispatch, pending] = useActionState(fn, initial);
  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    startTransition(() => dispatch(fd));
  };
  return [state, onSubmit, pending] as const;
}
