const showDate = (value) => (value ? new Date(value).toLocaleDateString("en-IN", { timeZone: "UTC" }) : "Not set");

export default function ApplicationList({ applications, onEdit, onDelete }) {
  return (
    <ul className="list">
      {applications.map((app) => (
        <li key={app._id} className={`panel ${app.status}`}>
          <div>
            <h3>{app.role} at {app.company}</h3>
            <p><strong>{app.status}</strong></p>
            <p>Applied: {showDate(app.appliedDate)}. Follow up: {showDate(app.followUpDate)}.</p>
            {app.notes && <p className="notes">{app.notes}</p>}
          </div>
          <div className="row">
            <button className="secondary" onClick={() => onEdit(app)}>Edit</button>
            <button className="secondary" onClick={() => onDelete(app)}>Delete</button>
          </div>
        </li>
      ))}
    </ul>
  );
}
