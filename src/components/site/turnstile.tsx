"use client";

import { useLocale } from "next-intl";
import { useEffect, useState } from "react";

interface TurnstileApi {
  render(el: HTMLElement, options: Record<string, unknown>): string | undefined;
  reset(id: string): void;
  remove(id: string): void;
}
declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

let script: Promise<TurnstileApi> | undefined;
function loadTurnstile(): Promise<TurnstileApi> {
  script ??= new Promise<TurnstileApi>((resolve, reject) => {
    const el = document.createElement("script");
    el.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
    el.async = true;
    el.onload = () => (window.turnstile ? resolve(window.turnstile) : reject(new Error("Turnstile did not start")));
    el.onerror = () => reject(new Error("Turnstile could not be loaded"));
    document.head.append(el);
  }).catch((err) => {
    script = undefined; // the next form tries again
    throw err;
  });
  return script;
}

/** The state of one form's check, outside React: nothing on screen depends on it */
function createCheck() {
  let token = "";
  let required = false;
  let widget: { api: TurnstileApi; id: string } | undefined;
  return {
    async start(box: HTMLElement, language: string, stopped: () => boolean) {
      const { siteKey } = (await (await fetch("/api/turnstile")).json()) as { siteKey: string | null };
      if (!siteKey || stopped()) return;
      required = true;
      const api = await loadTurnstile();
      if (stopped()) return;
      const clear = () => {
        token = "";
      };
      const id = api.render(box, {
        sitekey: siteKey,
        language,
        size: "flexible",
        theme: "light",
        callback: (value: string) => {
          token = value;
        },
        "expired-callback": clear,
        "error-callback": clear,
      });
      if (id) widget = { api, id };
    },
    stop() {
      token = "";
      widget?.api.remove(widget.id);
      widget = undefined;
    },
    /** The proof to send with the form, or null while the visitor has not passed the check yet */
    getToken: () => (required && !token ? null : token),
    /** After every attempt the server saw: a token works once */
    renew() {
      token = "";
      widget?.api.reset(widget.id);
    },
  };
}

/**
 * "I'm not a robot" check for a form. Put `attach` as the ref of an empty element inside it: the widget loads
 * when the form comes near the screen. Nothing appears while the server has no Turnstile keys.
 */
export function useTurnstile() {
  const locale = useLocale();
  const [box, attach] = useState<HTMLDivElement | null>(null);
  const [check] = useState(createCheck);

  useEffect(() => {
    if (!box) return;
    let stopped = false;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        check.start(box, locale, () => stopped).catch((err) => console.error(err));
      },
      { rootMargin: "600px" },
    );
    observer.observe(box);
    return () => {
      stopped = true;
      observer.disconnect();
      check.stop();
    };
  }, [box, check, locale]);

  return { attach, getToken: check.getToken, renew: check.renew };
}
