"use client";

import { useEffect, useRef, useState } from "react";
import { Sheet, SheetContent, SheetTrigger, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { CiMenuFries } from "react-icons/ci";
import { motion } from "framer-motion";
import AudioControls from "./AudioControls";

const links = [
  {
    name: "home",
    path: "/",
  },
  {
    name: "resume",
    path: "/resume",
  },
  {
    name: "project",
    path: "/project",
  },
  {
    name: "contact",
    path: "/contact",
  },
];

const MobileNav = () => {
  const pathname = usePathname();
  // The menu lives in the shared header, so it has to be closed by hand once a page is picked
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  const triggerRef = useRef(null);
  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <button ref={triggerRef} className="flex justify-center items-center p-2 cursor-pointer z-50 relative" aria-label="Open menu">
          <CiMenuFries className="text-[2rem] text-accent" />
        </button>
      </SheetTrigger>
      <SheetContent
        className="flex flex-col overflow-y-auto py-4 px-4 max-h-screen"
        side="right"
        // Focus goes back to the menu button without scrolling to it: after Back with the menu open,
        // the browser has already restored the previous page's scroll position
        onCloseAutoFocus={(e) => {
          e.preventDefault();
          triggerRef.current?.focus({ preventScroll: true });
        }}>
        <SheetTitle className="sr-only">Navigation Menu</SheetTitle>
        <SheetDescription className="sr-only">Navigation menu for the portfolio website</SheetDescription>
        {/* logo */}
        {/* left out on windows 500px tall or less (phones held sideways) so the menu and the podcast fit */}
        <div className="mt-8 mb-12 text-center [@media(max-height:31.25em)]:hidden">
          <Link href="/" onClick={close}>
            <div className="relative w-[80px] h-[80px] mx-auto">
              {/* Circle background */}
              <div className="w-full h-full rounded-full bg-accent/10 flex items-center justify-center overflow-hidden">
                <h1 className="text-xl font-semibold z-10">
                  T<span className="text-accent">.</span>
                </h1>
              </div>

              {/* Animated circle border */}
              <div className="absolute inset-0 rounded-full border border-accent animate-pulse"></div>
              
              {/* Animated circle draw effect */}
              <svg className="absolute inset-0 w-full h-full" viewBox="0 0 80 80">
                <circle 
                  cx="40" 
                  cy="40" 
                  r="39" 
                  fill="none" 
                  stroke="#00CED1" 
                  strokeWidth="1" 
                  strokeDasharray="245" 
                  strokeDashoffset="245" 
                  className="animate-draw"
                />
              </svg>
            </div>
          </Link>
        </div>
        {/* nav */}
        <nav className="flex flex-col justify-center items-center gap-3 [@media(max-height:31.25em)]:mt-auto">
          {links.map((link, index) => {
            return (
              <Link
                href={link.path}
                key={index}
                onClick={close}
                className={`${
                  link.path === pathname &&
                  "text-accent border-b border-accent"
                } text-base capitalize hover:text-accent transition-all`}
              >
                {link.name}
              </Link>
            );
          })}
        </nav>
        
        {/* Podcast controls */}
        <div className="mt-8 pt-6 border-t border-white/10 w-full flex justify-center [@media(max-height:31.25em)]:mb-auto">
          <AudioControls />
        </div>
      </SheetContent>
    </Sheet>
  );
};

export default MobileNav;
