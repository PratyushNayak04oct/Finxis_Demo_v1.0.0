"use client";

import { useEffect, useState } from "react";
import { todayLocalISO } from "@/lib/utils";

/** True only after client mount — use to avoid SSR/CSR text mismatches */
export function useHasMounted() {
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);
  return mounted;
}

/** Stable empty date on SSR; fills with local today after mount */
export function useTodayDate() {
  const [value, setValue] = useState("");
  useEffect(() => {
    setValue(todayLocalISO());
  }, []);
  return [value, setValue];
}
