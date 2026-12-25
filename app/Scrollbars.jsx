"use client";

import { useEffect } from "react";

export default function Scrollbars() {
  useEffect(() => {
    const root = document.documentElement;
    let idleTimer;
    function hideThumb() {
      root.removeAttribute("data-scrolling");
    }
    function showThumb() {
      root.setAttribute("data-scrolling", "");
      clearTimeout(idleTimer);
      idleTimer = setTimeout(hideThumb, 700);
    }
    window.addEventListener("scroll", showThumb, { passive: true });
    return () => {
      window.removeEventListener("scroll", showThumb);
      clearTimeout(idleTimer);
      hideThumb();
    };
  }, []);
  return null;
}
