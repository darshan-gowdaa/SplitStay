"use client";
import { useEffect, useState } from "react";
import { HouseArt } from "../../app/HouseArt.jsx";
import { rupees } from "../../lib/format.js";
import styles from "./Welcome.module.css";

// The example works without an account or any household data.
export function Welcome({ compact = false }) {
  const [people, setPeople] = useState(3);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let active = true;
    import("@m3e/web/icon-button").then(() => {
      if (active) setReady(true);
    });
    return () => {
      active = false;
    };
  }, []);
  // ₹900 divides exactly into paise for all five selectable group sizes.
  return (
    <div className={styles.scene} data-compact={compact}>
      <div className={styles.house}>
        <HouseArt />
      </div>
      <div className={styles.ticket}>
        <div className={styles.row}>
          <b>Sunday groceries</b>
          <b className="num">₹900.00</b>
        </div>
        <div className={styles.row}>
          <span>Split equally</span>
          <div className={styles.stepper}>
            <m3e-icon-button
              aria-label="Remove a flatmate"
              disabled={!ready || people <= 2}
              onClick={() => setPeople(people - 1)}
            >
              <span aria-hidden="true">−</span>
            </m3e-icon-button>
            <b>{people}</b>
            <m3e-icon-button
              aria-label="Add a flatmate"
              disabled={!ready || people >= 6}
              onClick={() => setPeople(people + 1)}
            >
              <span aria-hidden="true">+</span>
            </m3e-icon-button>
          </div>
        </div>
        <div className={styles.row} aria-live="polite" aria-atomic="true">
          <span>{people} people pay</span>
          <strong key={people} className="num">
            {rupees(90000 / people)} <span>each</span>
          </strong>
        </div>
      </div>
    </div>
  );
}
