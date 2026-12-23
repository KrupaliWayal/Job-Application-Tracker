import { useCallback, useEffect, useState } from "react";
import { api } from "../api/client";
import { useAuth } from "../context/AuthContext";
import ApplicationForm, { STATUSES } from "../components/ApplicationForm";
import ApplicationList from "../components/ApplicationList";

export default function Dashboard() {
  const { token, logout } = useAuth();
  const [data, setData] = useState({ applications: [], totalPages: 1, total: 0 });
  const [query, setQuery] = useState({ search: "", status: "", page: 1 });
  const [searchText, setSearchText] = useState("");
  const [editing, setEditing] = useState(null); // null = closed, "new", or an application
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Every call sends the token; an expired token logs the user out
  const request = useCallback(
    async (path, options) => {
      try {
        return await api(path, { ...options, token });
      } catch (err) {
        if (err.status === 401) logout();
        throw err;
      }
    },
    [token]
  );

  // Reload when search, filter or page changes
  useEffect(() => {
    let outdated = false;
    const params = new URLSearchParams({ page: query.page, limit: 5 });
    if (query.search) params.set("search", query.search);
    if (query.status) params.set("status", query.status);

    setLoading(true);
    setError("");
    request(`/applications?${params}`)
      .then((result) => !outdated && setData(result))
      .catch((err) => !outdated && setError(err.message))
      .finally(() => !outdated && setLoading(false));

    return () => { outdated = true; };
  }, [query, request]);

  const reload = () => setQuery((q) => ({ ...q }));

  const save = async (body) => {
    const isNew = editing === "new";
    await request(isNew ? "/applications" : `/applications/${editing._id}`, {
      method: isNew ? "POST" : "PUT",
      body,
    });
    setEditing(null);
    reload();
  };

  const remove = async (app) => {
    if (!window.confirm(`Delete the application for ${app.company}?`)) return;
    try {
      await request(`/applications/${app._id}`, { method: "DELETE" });
      // If this was the only item on the page, go back one page
      const emptyPage = data.applications.length === 1 && query.page > 1;
      setQuery((q) => ({ ...q, page: emptyPage ? q.page - 1 : q.page }));
    } catch (err) {
      setError(err.message);
    }
  };

  const search = (e) => {
    e.preventDefault();
    setQuery({ ...query, search: searchText.trim(), page: 1 });
  };

  return (
    <main>
      <header className="row between">
        <h1>My applications</h1>
        <button className="secondary" onClick={logout}>Log out</button>
      </header>

      {editing ? (
        <ApplicationForm
          key={editing._id || "new"}
          initial={editing === "new" ? null : editing}
          onSave={save}
          onCancel={() => setEditing(null)}
        />
      ) : (
        <button onClick={() => setEditing("new")}>Add application</button>
      )}

      <form className="row" onSubmit={search}>
        <input aria-label="Search company or role" placeholder="Search company or role"
          value={searchText} onChange={(e) => setSearchText(e.target.value)} />
        <select aria-label="Filter by status" value={query.status}
          onChange={(e) => setQuery({ ...query, status: e.target.value, page: 1 })}>
          <option value="">All statuses</option>
          {STATUSES.map((s) => <option key={s}>{s}</option>)}
        </select>
        <button>Search</button>
      </form>

      {error && <p className="error" role="alert">{error}</p>}
      {loading ? (
        <p>Loading applications…</p>
      ) : data.applications.length === 0 ? (
        !error && <p>No applications found. Add one, or change your search.</p>
      ) : (
        <>
          <p>{data.total} found</p>
          <ApplicationList applications={data.applications} onEdit={setEditing} onDelete={remove} />
          <div className="row">
            <button className="secondary" disabled={query.page <= 1}
              onClick={() => setQuery({ ...query, page: query.page - 1 })}>Previous</button>
            <span>Page {query.page} of {data.totalPages}</span>
            <button className="secondary" disabled={query.page >= data.totalPages}
              onClick={() => setQuery({ ...query, page: query.page + 1 })}>Next</button>
          </div>
        </>
      )}
    </main>
  );
}
