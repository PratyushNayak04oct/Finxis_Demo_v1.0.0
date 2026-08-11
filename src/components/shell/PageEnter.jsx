"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { usePathname } from "next/navigation";

export function PageEnter({ children }) {
  const ref = useRef(null);
  const pathname = usePathname();

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const tween = gsap.fromTo(
      el,
      { opacity: 0, y: 22, scale: 0.985 },
      {
        opacity: 1,
        y: 0,
        scale: 1,
        duration: 0.36,
        ease: "power2.out",
        overwrite: true,
      }
    );

    return () => {
      tween.kill();
      gsap.set(el, { clearProps: "opacity,transform" });
      el.style.opacity = "1";
      el.style.transform = "";
    };
  }, [pathname]);

  return (
    <div ref={ref} className="fx-page-pad min-h-full" style={{ opacity: 1 }}>
      {children}
    </div>
  );
}
