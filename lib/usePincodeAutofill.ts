"use client";

import { useEffect, useRef, useState } from "react";
import { lookupPincode, type PincodeLookup } from "./pincode";
import { validKeralaPincode } from "./validation";

export type PincodeStatus = "idle" | "loading" | "found" | "unavailable";

export function usePincodeAutofill(
  pincode: string,
  onFill: (result: PincodeLookup) => void,
): PincodeStatus {
  const [status, setStatus] = useState<PincodeStatus>("idle");
  const lastLookup = useRef("");
  const initialPincode = useRef(pincode);

  useEffect(() => {
    // A saved profile already has an address; only respond to a new PIN entry.
    if (initialPincode.current === pincode && lastLookup.current === "") {
      initialPincode.current = "\u0000";
      return;
    }

    if (!validKeralaPincode(pincode)) {
      lastLookup.current = "";
      setStatus("idle");
      return;
    }
    if (lastLookup.current === pincode) return;

    setStatus("loading");
    const timer = window.setTimeout(async () => {
      lastLookup.current = pincode;
      const result = await lookupPincode(pincode);
      if (!result) {
        setStatus("unavailable");
        return;
      }
      onFill(result);
      setStatus("found");
    }, 320);

    return () => window.clearTimeout(timer);
  }, [pincode, onFill]);

  return status;
}
