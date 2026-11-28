"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

export function ScrollReveal() {
  const pathname = usePathname();

  useEffect(() => {
    const nodes = Array.from(document.querySelectorAll<HTMLElement>("[data-reveal]"));
    if (!nodes.length) return;

    const reveal = (node: HTMLElement) => node.setAttribute("data-visible", "true");

    if (!("IntersectionObserver" in window)) {
      nodes.forEach(reveal);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          reveal(entry.target as HTMLElement);
          observer.unobserve(entry.target);
        }
      },
      { rootMargin: "0px 0px -12% 0px", threshold: 0.12 },
    );

    nodes.forEach((node) => {
      if (!node.style.getPropertyValue("--reveal-delay")) {
        const siblings = Array.from(node.parentElement?.children ?? []).filter((child) =>
          (child as HTMLElement).hasAttribute("data-reveal"),
        );
        const index = siblings.indexOf(node);
        node.style.setProperty("--reveal-delay", `${Math.min(index, 5) * 80}ms`);
      }
      observer.observe(node);
    });

    // If scripting stalls after this component mounts, never leave a blank page.
    const safety = window.setTimeout(() => nodes.forEach(reveal), 1800);

    return () => {
      window.clearTimeout(safety);
      observer.disconnect();
    };
  }, [pathname]);

  // Drive the home hero's shrink and the lower section's rise from one scroll value.
  useEffect(() => {
    if (pathname !== "/") return;

    const page = document.querySelector<HTMLElement>(".home-page");
    if (!page || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let frame = 0;

    const update = () => {
      frame = 0;
      const hero = page.querySelector<HTMLElement>(".hero");
      const distance = hero?.offsetHeight || window.innerHeight || 1;
      const progress = Math.min(1, Math.max(0, window.scrollY / distance));
      page.style.setProperty("--scroll-progress", progress.toFixed(3));
    };

    const schedule = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };

    page.setAttribute("data-scroll-linked", "true");
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });

    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      if (frame) window.cancelAnimationFrame(frame);
      page.removeAttribute("data-scroll-linked");
      page.style.removeProperty("--scroll-progress");
    };
  }, [pathname]);

  useEffect(() => {
    if (pathname !== "/") return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;

    const page = document.querySelector<HTMLElement>(".home-page");
    const hero = page?.querySelector<HTMLElement>(".hero");
    const heroSub = page?.querySelector<HTMLElement>(".hero-sub");
    const targets = Array.from(page?.querySelectorAll<HTMLElement>(".glass-copy") ?? []).map(
      (copy) => copy.parentElement as HTMLElement,
    );
    if (!page || !hero || !heroSub || !targets.length) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frame = 0;
    let lastTime = 0;
    let hasPointer = false;
    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;
    let radius = parseFloat(getComputedStyle(page).getPropertyValue("--pointer-radius")) || 78;
    let clearTimer = 0;

    const onResize = () => {
      radius = parseFloat(getComputedStyle(page).getPropertyValue("--pointer-radius")) || 78;
    };

    const inScope = (x: number, y: number) => {
      const heroBounds = hero.getBoundingClientRect();
      const subBounds = heroSub.getBoundingClientRect();
      return x >= 0 && x <= window.innerWidth && y >= heroBounds.top && y <= subBounds.bottom;
    };

    const finishClear = () => {
      clearTimer = 0;
      page.style.removeProperty("--lens-x");
      page.style.removeProperty("--lens-y");
      hero.style.removeProperty("--pointer-shift-x");
      hero.style.removeProperty("--pointer-shift-y");
      for (const target of targets) {
        target.removeAttribute("data-glass-active");
        target.style.removeProperty("--pointer-x");
        target.style.removeProperty("--pointer-y");
      }
    };

    const clear = () => {
      if (clearTimer) window.clearTimeout(clearTimer);
      page.removeAttribute("data-pointer-glass");
      hasPointer = false;
      lastTime = 0;
      clearTimer = window.setTimeout(finishClear, 220);
    };

    const render = (time: number) => {
      frame = 0;
      const delta = lastTime ? Math.min(48, time - lastTime) : 16;
      lastTime = time;
      const ease = 1 - Math.pow(0.91, delta / 16);
      currentX += (targetX - currentX) * ease;
      currentY += (targetY - currentY) * ease;

      page.style.setProperty("--lens-x", `${currentX.toFixed(2)}px`);
      page.style.setProperty("--lens-y", `${currentY.toFixed(2)}px`);

      const bounds = hero.getBoundingClientRect();
      const shiftX = Math.max(-1, Math.min(1, (currentX - (bounds.left + bounds.width / 2)) / (bounds.width / 2)));
      const shiftY = Math.max(-1, Math.min(1, (currentY - (bounds.top + bounds.height / 2)) / (bounds.height / 2)));

      if (!reduceMotion) {
        hero.style.setProperty("--pointer-shift-x", `${(shiftX * 8).toFixed(2)}px`);
        hero.style.setProperty("--pointer-shift-y", `${(shiftY * 6).toFixed(2)}px`);
      }

      for (const target of targets) {
        const rect = target.getBoundingClientRect();
        const active =
          currentX >= rect.left - radius &&
          currentX <= rect.right + radius &&
          currentY >= rect.top - radius &&
          currentY <= rect.bottom + radius;

        if (active) {
          target.setAttribute("data-glass-active", "true");
          target.style.setProperty("--pointer-x", `${(currentX - rect.left).toFixed(2)}px`);
          target.style.setProperty("--pointer-y", `${(currentY - rect.top).toFixed(2)}px`);
        } else {
          target.removeAttribute("data-glass-active");
        }
      }

      if (Math.abs(targetX - currentX) > 0.15 || Math.abs(targetY - currentY) > 0.15) {
        frame = window.requestAnimationFrame(render);
      } else {
        lastTime = 0;
      }
    };

    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      if (!inScope(event.clientX, event.clientY)) {
        if (hasPointer) {
          if (frame) window.cancelAnimationFrame(frame);
          frame = 0;
          clear();
        }
        return;
      }

      targetX = event.clientX;
      targetY = event.clientY;

      if (!hasPointer) {
        currentX = targetX;
        currentY = targetY;
        hasPointer = true;
      }

      if (clearTimer) {
        window.clearTimeout(clearTimer);
        clearTimer = 0;
      }

      page.setAttribute("data-pointer-glass", "true");
      if (!frame) frame = window.requestAnimationFrame(render);
    };

    const onLeave = () => {
      if (frame) window.cancelAnimationFrame(frame);
      frame = 0;
      clear();
    };

    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointercancel", onLeave);
    window.addEventListener("blur", onLeave);
    window.addEventListener("resize", onResize);
    document.addEventListener("pointerleave", onLeave);

    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointercancel", onLeave);
      window.removeEventListener("blur", onLeave);
      window.removeEventListener("resize", onResize);
      document.removeEventListener("pointerleave", onLeave);
      if (frame) window.cancelAnimationFrame(frame);
      if (clearTimer) window.clearTimeout(clearTimer);
      page.removeAttribute("data-pointer-glass");
      finishClear();
    };
  }, [pathname]);

  return null;
}
