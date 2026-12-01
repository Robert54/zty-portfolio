"use client";

import { useEffect, useRef } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { usePathname } from "next/navigation";

// True after back/forward, cleared by any click (a click starts a fresh navigation, so a back/forward that
// changed only the hash cannot leak into it). Registered when this module loads, before Next's router adds
// its own popstate listener during hydration: Next re-renders the new page from that listener, so a listener
// added later from an effect would only hear about the back/forward after the page had already changed.
let fromHistory = false;
if (typeof window !== "undefined") {
  window.addEventListener("popstate", () => {
    fromHistory = true;
  });
  window.addEventListener(
    "click",
    () => {
      fromHistory = false;
    },
    true
  );
}

const PageTransition = ({ children }) => {
  const pathname = usePathname();

  // A new page opens at its top. The header links skip Next's own scrolling (scroll={false}), and Next
  // would not scroll back up from a small offset anyway, so a page opened from a scrolled one started
  // with its header cut off. Addresses that point at something on the new page (/resume#chapter-agents)
  // are left to Next, and back/forward keep the browser's own scroll position.
  const firstRender = useRef(true);
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    if (fromHistory) {
      fromHistory = false;
      return;
    }
    let target = window.location.hash.slice(1);
    try {
      target = decodeURIComponent(target);
    } catch {
      // keep the raw hash
    }
    if (!target || !document.getElementById(target)) window.scrollTo(0, 0);
  }, [pathname]);

  return (
    // popLayout: while the outgoing copy finishes its stair animation it is taken out of the page flow.
    // It renders the new page too, so in the flow it doubled the page height and threw off jumps to
    // /resume#chapter-... (the page landed at the top once the copy was removed).
    <AnimatePresence mode="popLayout">
      <div key={pathname}>
        <motion.div
          initial={{ opacity: 1 }}
          animate={{
            opacity: 0,
            transition: { delay: 0.2, duration: 0.1, ease: "easeInOut" },
          }}
          className="h-screen w-screen fixed bg-primary top-0 pointer-events-none"
        />
        {children}
      </div>
    </AnimatePresence>
  );
};

export default PageTransition;
