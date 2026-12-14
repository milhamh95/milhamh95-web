// Browser helpers shared by the social embeds.

const scripts = new Map<string, Promise<void>>();

export function loadScript(src: string) {
  let script = scripts.get(src);
  if (!script) {
    script = new Promise<void>((resolve, reject) => {
      const element = document.createElement("script");
      element.src = src;
      element.onload = () => resolve();
      element.onerror = reject;
      document.head.append(element);
    });
    scripts.set(src, script);
  }
  return script;
}

/** Runs once per matching element, when it is about to scroll into view. */
export function whenNear(selector: string, run: (element: HTMLElement) => void) {
  const observer = new IntersectionObserver(
    (entries) => {
      for (const { isIntersecting, target } of entries) {
        if (!isIntersecting) continue;
        observer.unobserve(target);
        run(target as HTMLElement);
      }
    },
    { rootMargin: "400px" },
  );

  document.querySelectorAll(selector).forEach((element) => observer.observe(element));
}
