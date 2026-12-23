import { useState } from "react";

export const STATUSES = ["Applied", "Interview", "Offer", "Rejected"];

// Dates arrive as ISO text; date inputs need YYYY-MM-DD
const toDateInput = (value) => (value ? value.slice(0, 10) : "");

export default function ApplicationForm({ initial, onSave, onCancel }) {
  const [form, setForm] = useState({
    company: initial?.company || "",
    role: initial?.role || "",
    status: initial?.status || "Applied",
    appliedDate: toDateInput(initial?.appliedDate),
    followUpDate: toDateInput(initial?.followUpDate),
    notes: initial?.notes || "",
  });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    if (!form.company.trim() || !form.role.trim()) {
      return setError("Company and role are required");
    }
    setError("");
    setBusy(true);
    // Empty dates are not sent
    const body = { ...form };
    if (!body.appliedDate) delete body.appliedDate;
    if (!body.followUpDate) delete body.followUpDate;
    try {
      await onSave(body);
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  return (
    <form className="panel" onSubmit={submit}>
      <h2>{initial ? "Edit application" : "Add application"}</h2>
      <div className="grid">
        <label>Company<input name="company" value={form.company} onChange={change} required /></label>
        <label>Role<input name="role" value={form.role} onChange={change} required /></label>
        <label>Status
          <select name="status" value={form.status} onChange={change}>
            {STATUSES.map((s) => <option key={s}>{s}</option>)}
          </select>
        </label>
        <label>Applied on<input type="date" name="appliedDate" value={form.appliedDate} onChange={change} /></label>
        <label>Follow up on<input type="date" name="followUpDate" value={form.followUpDate} onChange={change} /></label>
      </div>
      <label>Notes<textarea name="notes" rows="3" value={form.notes} onChange={change} /></label>
      {error && <p className="error" role="alert">{error}</p>}
      <div className="row">
        <button disabled={busy}>{busy ? "Saving…" : "Save"}</button>
        <button type="button" className="secondary" onClick={onCancel}>Cancel</button>
      </div>
    </form>
  );
}
