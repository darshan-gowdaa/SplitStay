import {
  Button,
  Card,
  Icon,
  Field,
  Empty,
} from "../design-system/components/Button.jsx";
export function States() {
  return (
    <>
      <h1>Interface states</h1>
      <div className="grid">
        <Card>
          <h2>Actions</h2>
          <div className="choices">
            {["filled", "tonal", "outlined", "text", "elevated"].map(
              (variant) => (
                <Button type="button" key={variant} variant={variant}>
                  {variant}
                </Button>
              ),
            )}
            <Button disabled>Disabled</Button>
          </div>
          <Field>
            Expense
            <input placeholder="Enter a description" />
          </Field>
          <m3e-form-field error variant="outlined">
            <label slot="label" htmlFor="invalid">
              Amount
            </label>
            <input id="invalid" defaultValue="-1" aria-invalid="true" />
            <span slot="error">Enter an amount above zero</span>
          </m3e-form-field>
          <h2>Loading & saving</h2>
          <m3e-loading-indicator aria-label="Loading" />
          <m3e-linear-progress-indicator
            variant="wavy"
            aria-label="Saving"
            indeterminate
          />
        </Card>
        <Card>
          <h2>Payment states</h2>
          {[
            ["schedule", "Pending · waiting for receiver"],
            ["check_circle", "Confirmed · included in balances"],
            ["cancel", "Rejected · balances unchanged"],
            ["done_all", "All settled"],
          ].map(([icon, label]) => (
            <div className="actions" key={icon}>
              <Icon name={icon} />
              {label}
            </div>
          ))}
          <h2>Attention</h2>
          <div className="late">Overdue chore</div>
          <div className="actions">
            <Icon name="chat" />
            Disputed expense
          </div>
          <div className="actions">
            <Icon name="wifi_off" />
            Offline · reconnect before saving
          </div>
          <Empty>No items on this page</Empty>
        </Card>
      </div>
    </>
  );
}
