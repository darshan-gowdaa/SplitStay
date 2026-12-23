import { Button } from "../../design-system/components/Button.jsx";
import styles from "./Summary.module.css";

export function BalanceDialog({
  open,
  flatName,
  account,
  label,
  balance,
  amount,
  onClose,
  onViewPayments,
}) {
  if (!open) return null;
  return (
    <m3e-dialog
      open
      dismissible
      aria-label="Balance breakdown"
      close-label="Close breakdown"
      onclosed={onClose}
    >
      <h2 slot="header">Balance breakdown</h2>
      <div className={styles.details}>
        <small>All bills and confirmed payments in {flatName}</small>
        {[
          ["Bills you paid", account.paid],
          ["Your share", -account.share],
          ["Payments you sent", account.sent],
          ["Payments you received", -account.received],
        ].map(([title, value]) => (
          <div className="line" key={title}>
            <span>{title}</span>
            <b className="num">
              {value > 0 ? "+ " : value < 0 ? "− " : ""}
              {amount(Math.abs(value))}
            </b>
          </div>
        ))}
        <m3e-divider />
        <div className="line">
          <b>{label}</b>
          <strong className="num">{amount(Math.abs(balance))}</strong>
        </div>
        <small>Pending and rejected payments don’t change your balance.</small>
      </div>
      <div slot="actions" className="actions">
        <Button variant="text" onClick={onClose}>Close</Button>
        <Button onClick={onViewPayments}>View payments</Button>
      </div>
    </m3e-dialog>
  );
}
