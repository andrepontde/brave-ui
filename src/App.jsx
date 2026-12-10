import { useEffect, useMemo, useState } from "react";
import { apiRequest, formatDate, formatTime } from "./api.js";

const heroImages = [
  {
    src: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=1400&q=85",
    alt: "Friends spending a sunny afternoon together outdoors",
  },
  {
    src: "https://images.unsplash.com/photo-1511632765486-a01980e01a18?auto=format&fit=crop&w=1400&q=85",
    alt: "A group of friends laughing together",
  },
  {
    src: "https://images.unsplash.com/photo-1528605248644-14dd04022da1?auto=format&fit=crop&w=1400&q=85",
    alt: "Friends sharing a meal around a table",
  },
];

const eventImages = [
  "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=900&q=80",
  "https://images.unsplash.com/photo-1470770841072-f978cf4d019e?auto=format&fit=crop&w=900&q=80",
  "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=900&q=80",
];

function Brand() {
  return (
    <a className="brand" href="#home" aria-label="Brave and Abroad home">
      <span className="brand-mark"><span className="brand-initials">B<span>&</span>A</span></span>
      <span className="brand-name">
        Brave <em>&</em> Abroad
        <small>community for women</small>
      </span>
    </a>
  );
}

function Header({ isAdmin, onHome }) {
  if (isAdmin) {
    return (
      <header className="site-header admin-header">
        <Brand />
        <div className="admin-header-label">COMMUNITY ADMIN</div>
        <button className="text-button" onClick={onHome}>← Back to community</button>
      </header>
    );
  }

  return (
    <header className="site-header">
      <Brand />
      <nav className="main-nav" aria-label="Main navigation">
        <a href="#about">Our community</a>
        <a href="#info">Info board</a>
        <a href="#events">Events</a>
        <a href="#footer">Our story</a>
      </nav>
    </header>
  );
}

function EventCard({ event, index, onRegister }) {
  const image = eventImages[index % eventImages.length];
  return (
    <article className="event-card">
      <div className="event-image-wrap">
        <img src={image} alt="" className="event-image" loading="lazy" />
        <div className="date-stamp">
          <strong>{new Date(event.starts_at).getDate().toString().padStart(2, "0")}</strong>
          <span>{new Intl.DateTimeFormat("en", { month: "short" }).format(new Date(event.starts_at)).toUpperCase()}</span>
        </div>
      </div>
      <div className="event-card-content">
        <div className="event-category">{event.venue || "COMMUNITY GATHERING"}</div>
        <h3>{event.name}</h3>
        <p className="event-description">{event.description || "A little time to connect, share and feel at home."}</p>
        <div className="event-meta">
          <span>{formatTime(event.starts_at)} · {event.venue || "Dublin"}</span>
          <span>{event.eventbrite_url ? "Tickets" : "Free"}</span>
        </div>
        <button className="button button-lavender event-book" onClick={() => onRegister(event)}>
          {event.eventbrite_url ? "Book on Eventbrite" : "Save your spot"} <span aria-hidden="true">↗</span>
        </button>
      </div>
    </article>
  );
}

function RegistrationDialog({ event, onClose }) {
  const [values, setValues] = useState({ attendee_name: "", attendee_email: "", attendee_phone: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [confirmation, setConfirmation] = useState("");

  useEffect(() => {
    function onKeyDown(keyEvent) {
      if (keyEvent.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  async function submit(formEvent) {
    formEvent.preventDefault();
    setBusy(true);
    setError("");
    try {
      const result = await apiRequest(`/events/${event.id}/registrations`, {
        method: "POST",
        body: JSON.stringify(values),
      });
      setConfirmation(result.booking_reference);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="dialog-backdrop" onMouseDown={(mouseEvent) => mouseEvent.target === mouseEvent.currentTarget && onClose()}>
      <section className="dialog" role="dialog" aria-modal="true" aria-labelledby="registration-title">
        <button className="dialog-close" onClick={onClose} aria-label="Close dialog">×</button>
        {confirmation ? (
          <div className="confirmation">
            <div className="confirmation-mark">✓</div>
            <div className="eyebrow">YOU’RE ON THE LIST</div>
            <h2 id="registration-title">See you there.</h2>
            <p>Your spot is saved for <strong>{event.name}</strong>.</p>
            <p className="reference">Booking reference · {confirmation}</p>
            <button className="button button-dark" onClick={onClose}>Lovely, thanks</button>
          </div>
        ) : (
          <>
            <div className="eyebrow">A LITTLE SOMETHING TO LOOK FORWARD TO</div>
            <h2 id="registration-title">Join us for {event.name}</h2>
            <p className="dialog-date">{formatDate(event.starts_at)} · {formatTime(event.starts_at)} · {event.venue || "Dublin"}</p>
            <form onSubmit={submit} className="form-stack">
              <label>
                Your name
                <input required maxLength="255" autoComplete="name" value={values.attendee_name} onChange={(e) => setValues({ ...values, attendee_name: e.target.value })} />
              </label>
              <label>
                Email address
                <input required type="email" autoComplete="email" value={values.attendee_email} onChange={(e) => setValues({ ...values, attendee_email: e.target.value })} />
              </label>
              <label>
                Phone <span className="optional">(optional)</span>
                <input type="tel" maxLength="50" autoComplete="tel" value={values.attendee_phone} onChange={(e) => setValues({ ...values, attendee_phone: e.target.value })} />
              </label>
              {error && <p className="form-error" role="alert">{error}</p>}
              <button className="button button-lavender form-submit" disabled={busy}>
                {busy ? "Saving your spot…" : "Save my spot"} <span aria-hidden="true">↗</span>
              </button>
              <p className="form-note">Your details are only used for this event.</p>
            </form>
          </>
        )}
      </section>
    </div>
  );
}

function PublicPage({ notice }) {
  const [events, setEvents] = useState([]);
  const [infoPosts, setInfoPosts] = useState([]);
  const [infoLoading, setInfoLoading] = useState(true);
  const [infoError, setInfoError] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [slide, setSlide] = useState(0);
  const [search, setSearch] = useState("");

  useEffect(() => {
    let active = true;
    apiRequest("/events")
      .then((result) => active && setEvents(result))
      .catch((requestError) => active && setError(requestError.message))
      .finally(() => active && setLoading(false));
    apiRequest("/info-posts")
      .then((result) => active && setInfoPosts(result))
      .catch((requestError) => active && setInfoError(requestError.message))
      .finally(() => active && setInfoLoading(false));
    return () => { active = false; };
  }, []);

  const visibleEvents = useMemo(() => {
    const query = search.trim().toLowerCase();
    return events.filter((event) => `${event.name} ${event.venue || ""}`.toLowerCase().includes(query));
  }, [events, search]);

  function chooseRegistration(event) {
    if (event.eventbrite_url) {
      window.open(event.eventbrite_url, "_blank", "noopener,noreferrer");
      return;
    }
    setSelectedEvent(event);
  }

  return (
    <>
      {notice && <div className="logout-notice page-width" role="status">{notice}</div>}
      <main>
        <section className="hero page-width" id="home">
          <div className="hero-copy">
            <div className="eyebrow"><span className="eyebrow-line" /> FOR MIGRANT WOMEN IN IRELAND</div>
            <h1>Find your<br />people.<br /><em>Feel at home.</em></h1>
            <p>A welcoming community where women living abroad turn new places into real friendships, shared experiences and a life that feels like their own.</p>
            <div className="hero-actions">
              <a className="button button-lavender" href="#events">Join the community <span aria-hidden="true">↗</span></a>
              <a className="underlined-link" href="#events">Explore events <span aria-hidden="true">→</span></a>
            </div>
            <div className="hero-caption">A place to land, connect and grow.</div>
          </div>
          <div className="hero-visual">
            <img className="hero-photo" src={heroImages[slide].src} alt={heroImages[slide].alt} />
            <div className="hero-photo-overlay" />
            <div className="hero-note">Together<br /><span>is a good place to be</span></div>
            <div className="carousel-controls" aria-label="Hero image carousel">
              <button onClick={() => setSlide((slide + heroImages.length - 1) % heroImages.length)} aria-label="Previous photo">←</button>
              <span>{String(slide + 1).padStart(2, "0")} <i /> {String(heroImages.length).padStart(2, "0")}</span>
              <button onClick={() => setSlide((slide + 1) % heroImages.length)} aria-label="Next photo">→</button>
            </div>
          </div>
          <div className="hero-orbit" aria-hidden="true" />
        </section>

        <section className="about-strip page-width" id="about">
          <div className="eyebrow">MADE FOR REAL CONNECTION</div>
          <p>New to Ireland? You don’t have to do it alone. <em>There’s room for you here.</em></p>
          <span className="about-decoration" aria-hidden="true">✳</span>
        </section>

        <section className="info-section page-width" id="info">
          <div className="section-heading">
            <div>
              <div className="eyebrow">NOTES FROM OUR COMMUNITY</div>
              <h2>A little helpful<br />know-how.</h2>
            </div>
            <p className="info-intro">Useful updates, local tips and things worth knowing as you make Ireland feel like home.</p>
          </div>
          {infoLoading && <div className="empty-state">Gathering community notes…</div>}
          {infoError && <div className="empty-state error-state" role="alert">{infoError}. Please try again in a moment.</div>}
          {!infoLoading && !infoError && infoPosts.length === 0 && (
            <div className="empty-state">No community notes just yet. Check back soon.</div>
          )}
          <div className="info-grid">
            {infoPosts.map((post) => (
              <article className="info-card" key={post.id}>
                <span className="info-card-mark" aria-hidden="true">✳</span>
                <h3>{post.title}</h3>
                <p>{post.content}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="events-section page-width" id="events">
          <div className="section-heading">
            <div>
              <div className="eyebrow">COME AS YOU ARE</div>
              <h2>Something lovely<br />to look forward to.</h2>
            </div>
            <div className="events-tools">
              <label className="search-field">
                <span aria-hidden="true">⌕</span>
                <input aria-label="Search events" placeholder="Find an event" value={search} onChange={(e) => setSearch(e.target.value)} />
              </label>
              <a className="underlined-link" href="#events">All events <span aria-hidden="true">↓</span></a>
            </div>
          </div>
          {loading && <div className="empty-state">Finding something lovely for you…</div>}
          {error && <div className="empty-state error-state" role="alert">{error}. Please try again in a moment.</div>}
          {!loading && !error && visibleEvents.length === 0 && (
            <div className="empty-state">
              {events.length ? "No events match that search. Try another name or place." : "New gatherings are on their way. Check back soon!"}
            </div>
          )}
          <div className="event-grid">
            {visibleEvents.map((event, index) => (
              <EventCard key={event.id} event={event} index={index} onRegister={chooseRegistration} />
            ))}
          </div>
        </section>
        <section className="join-banner page-width">
          <div className="join-banner-sparkle" aria-hidden="true">✳</div>
          <div>
            <div className="eyebrow">GOOD THINGS GROW TOGETHER</div>
            <h2>There’s a seat<br />with your name on it.</h2>
          </div>
          <a className="button button-light" href="#events">Find your next event <span aria-hidden="true">↗</span></a>
        </section>
      </main>
      <footer className="site-footer page-width" id="footer">
        <Brand />
        <p>Where we belong. Building a home away from home.</p>
        <span>© {new Date().getFullYear()} Brave & Abroad</span>
      </footer>
      {selectedEvent && <RegistrationDialog event={selectedEvent} onClose={() => setSelectedEvent(null)} />}
    </>
  );
}

function dateTimeLocalValue(value) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
}

function AdminModal({ title, onClose, children }) {
  return (
    <div
      className="admin-modal-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section className="admin-modal" role="dialog" aria-modal="true" aria-labelledby="admin-modal-title">
        <div className="admin-modal-heading">
          <h2 id="admin-modal-title">{title}</h2>
          <button className="admin-modal-close" type="button" onClick={onClose} aria-label="Close dialog">×</button>
        </div>
        {children}
      </section>
    </div>
  );
}

function EventForm({ event, onSave, onCancel, busy, error }) {
  const statuses = ["published", "draft", "cancelled"];
  const [form, setForm] = useState(() => ({
    name: event?.name || "",
    description: event?.description || "",
    starts_at: dateTimeLocalValue(event?.starts_at),
    ends_at: dateTimeLocalValue(event?.ends_at),
    venue: event?.venue || "",
    eventbrite_id: event?.eventbrite_id || "",
    eventbrite_url: event?.eventbrite_url || "",
    status: event?.status || "published",
  }));
  function update(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
  }
  function submit(submitEvent) {
    submitEvent.preventDefault();
    const payload = {
      name: form.name.trim(),
      description: form.description.trim() || (event ? "" : null),
      starts_at: new Date(form.starts_at).toISOString(),
      ends_at: form.ends_at ? new Date(form.ends_at).toISOString() : event?.ends_at || null,
      venue: form.venue.trim() || (event ? "" : null),
      eventbrite_url: form.eventbrite_url.trim() || null,
      status: form.status,
    };
    if (!event) payload.eventbrite_id = form.eventbrite_id.trim() || null;
    onSave(payload);
  }
  return (
    <form className="admin-event-form" onSubmit={submit}>
      <div className="admin-form-grid">
        <label>Event name<input required maxLength="255" value={form.name} onChange={(e) => update("name", e.target.value)} /></label>
        <label>Location<input maxLength="255" placeholder="Dublin 2" value={form.venue} onChange={(e) => update("venue", e.target.value)} /></label>
        <label>Starts<input required type="datetime-local" value={form.starts_at} onChange={(e) => update("starts_at", e.target.value)} /></label>
        <label>Ends <span className="optional">(optional)</span><input type="datetime-local" value={form.ends_at} onChange={(e) => update("ends_at", e.target.value)} />{event?.ends_at && <span className="admin-form-hint">The current API can’t clear an existing end time.</span>}</label>
        <label className="form-wide">Description<textarea rows="3" value={form.description} onChange={(e) => update("description", e.target.value)} /></label>
        {!event && <label>Eventbrite ID <span className="optional">(leave blank for an event created here)</span><input value={form.eventbrite_id} onChange={(e) => update("eventbrite_id", e.target.value)} /></label>}
        <label className={event ? "form-wide" : ""}>Event link<input type="url" placeholder="https://" value={form.eventbrite_url} onChange={(e) => update("eventbrite_url", e.target.value)} /></label>
      </div>
      {event?.eventbrite_id && <p className="admin-form-hint">This Eventbrite ID is managed by Eventbrite and can’t be changed here.</p>}
      {error && <p className="form-error" role="alert">{error}</p>}
      <div className="form-actions">
        <label className="status-select">Visibility
          <select value={form.status} onChange={(e) => update("status", e.target.value)}>
            {!statuses.includes(form.status) && <option value={form.status}>{form.status}</option>}
            {statuses.map((status) => <option key={status} value={status}>{status}</option>)}
          </select>
        </label>
        <div className="admin-form-buttons">
          <button className="button button-dark" disabled={busy}>{busy ? "Saving…" : event ? "Save event" : "Create event"}</button>
          <button className="button button-outline" type="button" onClick={onCancel} disabled={busy}>Cancel</button>
        </div>
      </div>
    </form>
  );
}

function BookingForm({ booking, events, defaultEventId, onSave, onCancel, busy, error }) {
  const statuses = ["pending", "confirmed", "cancelled", "unpaid"];
  const [form, setForm] = useState(() => ({
    event_id: booking?.event_id || defaultEventId || "",
    attendee_name: booking?.attendee_name || "",
    attendee_email: booking?.attendee_email || "",
    attendee_phone: booking?.attendee_phone || "",
    status: booking?.status || "pending",
    booking_reference: booking?.booking_reference || "",
  }));
  function update(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
  }
  function submit(event) {
    event.preventDefault();
    const payload = {
      event_id: form.event_id,
      attendee_name: form.attendee_name.trim(),
      attendee_email: form.attendee_email.trim(),
      attendee_phone: form.attendee_phone.trim() || null,
      status: form.status,
    };
    if (booking) payload.booking_reference = form.booking_reference.trim();
    onSave(payload);
  }
  return (
    <form className="admin-event-form" onSubmit={submit}>
      <div className="admin-form-grid">
        <label className="form-wide">Event
          <select required value={form.event_id} onChange={(e) => update("event_id", e.target.value)}>
            {events.map((event) => <option key={event.id} value={event.id}>{event.name}</option>)}
          </select>
        </label>
        <label>Attendee name<input required maxLength="255" value={form.attendee_name} onChange={(e) => update("attendee_name", e.target.value)} /></label>
        <label>Email address<input required type="email" value={form.attendee_email} onChange={(e) => update("attendee_email", e.target.value)} /></label>
        <label>Phone <span className="optional">(optional)</span><input maxLength="50" value={form.attendee_phone} onChange={(e) => update("attendee_phone", e.target.value)} /></label>
        <label>Status
          <select value={form.status} onChange={(e) => update("status", e.target.value)}>
            {!statuses.includes(form.status) && <option value={form.status}>{form.status}</option>}
            {statuses.map((status) => <option key={status} value={status}>{status}</option>)}
          </select>
        </label>
        {booking && <label className="form-wide">Booking reference<input required maxLength="255" value={form.booking_reference} onChange={(e) => update("booking_reference", e.target.value)} /></label>}
      </div>
      {error && <p className="form-error" role="alert">{error}</p>}
      <div className="admin-form-buttons">
        <button className="button button-dark" disabled={busy}>{busy ? "Saving…" : booking ? "Save booking" : "Add booking"}</button>
        <button className="button button-outline" type="button" onClick={onCancel} disabled={busy}>Cancel</button>
      </div>
    </form>
  );
}

function InfoPostForm({ post, onSave, onCancel, busy, error }) {
  const [title, setTitle] = useState(post?.title || "");
  const [content, setContent] = useState(post?.content || "");

  function submit(event) {
    event.preventDefault();
    onSave({ title, content });
  }

  return (
    <form className="info-post-form" onSubmit={submit}>
      <label>
        Note title
        <input required maxLength="255" value={title} onChange={(event) => setTitle(event.target.value)} />
      </label>
      <label>
        Note
        <textarea required rows="4" value={content} onChange={(event) => setContent(event.target.value)} />
      </label>
      {error && <p className="form-error" role="alert">{error}</p>}
      <div className="admin-form-buttons">
        <button className="button button-dark" disabled={busy}>{busy ? "Saving…" : post ? "Save changes" : "Publish note"}</button>
        <button className="button button-outline" type="button" onClick={onCancel}>Cancel</button>
      </div>
    </form>
  );
}

function EventOrigin({ event }) {
  return (
    <span className={`event-origin ${event.eventbrite_id ? "event-origin-eventbrite" : ""}`}>
      {event.eventbrite_id ? "Eventbrite" : "Created here"}
    </span>
  );
}

function EventList({ events, selectedEventId, onSelect, onEdit, onDelete }) {
  if (!events.length) return <div className="table-empty">No events yet. Create your first event to get started.</div>;
  return (
    <div className="admin-event-list">
      {events.map((event) => (
        <article className={`admin-event-item ${selectedEventId === event.id ? "selected" : ""}`} key={event.id}>
          <button className="admin-event-choice" onClick={() => onSelect(event.id)} aria-pressed={selectedEventId === event.id}>
            <span className="admin-event-choice-heading">
              <strong>{event.name}</strong>
              <span className={`status-badge status-${event.status}`}>{event.status}</span>
            </span>
            <span className="admin-event-choice-date">{formatDate(event.starts_at)} · {formatTime(event.starts_at)}</span>
            <span className="admin-event-choice-meta"><EventOrigin event={event} />{event.venue || "Location not set"}</span>
          </button>
          <div className="admin-event-item-actions">
            <button type="button" className="text-button" onClick={() => onEdit(event)}>Edit</button>
            <button type="button" className="text-button danger-text" onClick={() => onDelete(event)}>Delete</button>
          </div>
        </article>
      ))}
    </div>
  );
}

function BookingTable({ bookings, onEdit, onDelete }) {
  if (!bookings.length) return <div className="table-empty">No registrations yet. They’ll show up here.</div>;
  return (
    <div className="table-scroll">
      <table>
        <thead><tr><th>ATTENDEE</th><th>CONTACT</th><th>REFERENCE</th><th>REGISTERED</th><th>STATUS</th><th /></tr></thead>
        <tbody>
          {bookings.map((booking) => (
            <tr key={booking.id}>
              <td className="table-primary">{booking.attendee_name}</td>
              <td>{booking.attendee_email}<span className="table-sub">{booking.attendee_phone || "No phone"}</span></td>
              <td>{booking.booking_reference}</td>
              <td>{formatDate(booking.booked_at, { year: undefined })}</td>
              <td><span className={`status-badge status-${booking.status}`}>{booking.status}</span></td>
              <td className="admin-row-actions">
                <button type="button" className="text-button" onClick={() => onEdit(booking)}>Edit</button>
                <button type="button" className="text-button danger-text" onClick={() => onDelete(booking)}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function AdminBoard({ token, onLogout }) {
  const [tab, setTab] = useState("events");
  const [events, setEvents] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [infoPosts, setInfoPosts] = useState([]);
  const [selectedEventId, setSelectedEventId] = useState(null);
  const [modal, setModal] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [modalError, setModalError] = useState("");
  const [savingModal, setSavingModal] = useState(false);
  const [infoPostError, setInfoPostError] = useState("");
  const [savingInfoPost, setSavingInfoPost] = useState(false);
  const [creatingInfoPost, setCreatingInfoPost] = useState(false);
  const [editingInfoPostId, setEditingInfoPostId] = useState(null);

  async function refresh() {
    setError("");
    try {
      const [eventData, bookingData, infoPostData] = await Promise.all([
        apiRequest("/admin/events", { token }),
        apiRequest("/admin/bookings", { token }),
        apiRequest("/admin/info-posts", { token }),
      ]);
      setEvents(eventData);
      setBookings(bookingData);
      setInfoPosts(infoPostData);
      setSelectedEventId((current) => current || eventData[0]?.id || null);
    } catch (requestError) {
      setError(requestError.message);
      if (requestError.message.toLowerCase().includes("credential") || requestError.message.toLowerCase().includes("token")) onLogout();
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { refresh(); }, [token]);

  const selectedEvent = events.find((event) => event.id === selectedEventId) || null;
  const selectedBookings = bookings.filter((booking) => booking.event_id === selectedEventId);

  function openModal(nextModal) {
    setModalError("");
    setModal(nextModal);
  }

  async function saveEvent(payload) {
    setSavingModal(true);
    setModalError("");
    try {
      const savedEvent = await apiRequest(
        modal.event ? `/admin/event/${modal.event.id}` : "/admin/event",
        {
          method: modal.event ? "PUT" : "POST",
          token,
          body: JSON.stringify(payload),
        },
      );
      setModal(null);
      await refresh();
      setSelectedEventId(savedEvent.id);
    } catch (requestError) {
      setModalError(requestError.message);
    } finally {
      setSavingModal(false);
    }
  }

  async function deleteEvent(event) {
    if (!window.confirm(`Delete “${event.name}”? This cannot be undone.`)) return;
    try {
      await apiRequest(`/admin/event/${event.id}`, { method: "DELETE", token });
      if (selectedEventId === event.id) setSelectedEventId(null);
      await refresh();
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  async function saveBooking(payload) {
    setSavingModal(true);
    setModalError("");
    try {
      const savedBooking = await apiRequest(
        modal.booking ? `/admin/bookings/${modal.booking.id}` : "/admin/bookings",
        {
          method: modal.booking ? "PUT" : "POST",
          token,
          body: JSON.stringify(payload),
        },
      );
      setModal(null);
      await refresh();
      setSelectedEventId(savedBooking.event_id);
    } catch (requestError) {
      setModalError(requestError.message);
    } finally {
      setSavingModal(false);
    }
  }

  async function deleteBooking(booking) {
    if (!window.confirm(`Delete the booking for ${booking.attendee_name}? This cannot be undone.`)) return;
    try {
      await apiRequest(`/admin/bookings/${booking.id}`, { method: "DELETE", token });
      await refresh();
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  async function saveInfoPost(payload, post = null) {
    setSavingInfoPost(true);
    setInfoPostError("");
    try {
      await apiRequest(
        post ? `/admin/info-posts/${post.id}` : "/admin/info-posts",
        {
          method: post ? "PUT" : "POST",
          token,
          body: JSON.stringify(payload),
        },
      );
      setCreatingInfoPost(false);
      setEditingInfoPostId(null);
      await refresh();
    } catch (requestError) {
      setInfoPostError(requestError.message);
    } finally {
      setSavingInfoPost(false);
    }
  }

  async function deleteInfoPost(post) {
    if (!window.confirm(`Delete “${post.title}”? This cannot be undone.`)) return;
    try {
      await apiRequest(`/admin/info-posts/${post.id}`, { method: "DELETE", token });
      setEditingInfoPostId(null);
      await refresh();
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  return (
    <main className="admin-main page-width">
      <div className="admin-title-row">
        <div>
          <div className="eyebrow">BRAVE &amp; ABROAD · WORKSPACE</div>
          <h1>Admin board</h1>
          <p>Manage your events, bookings and community posts.</p>
        </div>
        <button className="button button-outline" onClick={onLogout}>Sign out</button>
      </div>
      <nav className="admin-workspace-tabs" role="tablist" aria-label="Admin sections">
        <button role="tab" aria-selected={tab === "events"} className={tab === "events" ? "active" : ""} onClick={() => setTab("events")}>
          Events <span>{events.length}</span>
        </button>
        <button role="tab" aria-selected={tab === "posts"} className={tab === "posts" ? "active" : ""} onClick={() => setTab("posts")}>
          Posts <span>{infoPosts.length}</span>
        </button>
      </nav>
      {error && <div className="notice-error" role="alert">{error}</div>}
      {loading ? <div className="empty-state">Loading your board…</div> : (
        tab === "events" ? (
          <section className="admin-workspace-content">
            <div className="admin-events-column">
              <div className="admin-section-heading">
                <div><div className="eyebrow">YOUR CALENDAR</div><h2>Events</h2></div>
                <button className="button button-dark" onClick={() => openModal({ type: "event", event: null })}>+ New event</button>
              </div>
              <EventList
                events={events}
                selectedEventId={selectedEventId}
                onSelect={setSelectedEventId}
                onEdit={(event) => openModal({ type: "event", event })}
                onDelete={deleteEvent}
              />
            </div>
            <section className="admin-event-detail">
              {selectedEvent ? (
                <>
                  <div className="admin-detail-heading">
                    <div>
                      <div className="admin-detail-kicker"><EventOrigin event={selectedEvent} /><span className={`status-badge status-${selectedEvent.status}`}>{selectedEvent.status}</span></div>
                      <h2>{selectedEvent.name}</h2>
                      <p>{formatDate(selectedEvent.starts_at)} · {formatTime(selectedEvent.starts_at)}{selectedEvent.venue ? ` · ${selectedEvent.venue}` : ""}</p>
                    </div>
                    <div className="admin-detail-actions">
                      <button className="button button-outline" onClick={() => openModal({ type: "event", event: selectedEvent })}>Edit event</button>
                      <button className="text-button danger-text" onClick={() => deleteEvent(selectedEvent)}>Delete</button>
                    </div>
                  </div>
                  {selectedEvent.description && <p className="admin-event-description">{selectedEvent.description}</p>}
                  <div className="admin-event-source">
                    <span>{selectedEvent.eventbrite_id ? `Eventbrite ID · ${selectedEvent.eventbrite_id}` : "Created in Brave & Abroad"}</span>
                    {selectedEvent.eventbrite_url
                      ? <a href={selectedEvent.eventbrite_url} target="_blank" rel="noreferrer">Open event link ↗</a>
                      : <span className="admin-form-hint">No event link added</span>}
                  </div>
                  <div className="admin-bookings-heading">
                    <div><div className="eyebrow">ATTENDEES</div><h3>Bookings <span>{selectedBookings.length}</span></h3></div>
                    <button className="button button-dark" onClick={() => openModal({ type: "booking", booking: null, eventId: selectedEvent.id })}>+ Add booking</button>
                  </div>
                  <BookingTable
                    bookings={selectedBookings}
                    onEdit={(booking) => openModal({ type: "booking", booking, eventId: booking.event_id })}
                    onDelete={deleteBooking}
                  />
                </>
              ) : (
                <div className="admin-no-selection">
                  <span className="admin-no-selection-mark">✳</span>
                  <h2>Select an event</h2>
                  <p>Choose an event from your calendar to see its bookings and details.</p>
                </div>
              )}
            </section>
          </section>
        ) : (
          <section className="admin-posts-workspace">
            <div className="admin-section-heading">
              <div><div className="eyebrow">COMMUNITY UPDATES</div><h2>Posts</h2></div>
              {!creatingInfoPost && (
                <button
                  className="button button-dark"
                  onClick={() => {
                    setEditingInfoPostId(null);
                    setInfoPostError("");
                    setCreatingInfoPost(true);
                  }}
                >
                  + New post
                </button>
              )}
            </div>
            {creatingInfoPost && (
              <div className="admin-post-editor">
                <InfoPostForm
                  key="new-post"
                  post={null}
                  onSave={(payload) => saveInfoPost(payload)}
                  onCancel={() => setCreatingInfoPost(false)}
                  busy={savingInfoPost}
                  error={infoPostError}
                />
              </div>
            )}
            {infoPosts.length === 0 && !creatingInfoPost ? (
              <div className="table-empty">No posts yet. Publish an update for your community.</div>
            ) : (
              <div className="admin-post-list">
                {infoPosts.map((post) => (
                  <article className="admin-post-card" key={post.id}>
                    {editingInfoPostId === post.id ? (
                      <InfoPostForm
                        key={post.id}
                        post={post}
                        onSave={(payload) => saveInfoPost(payload, post)}
                        onCancel={() => {
                          setEditingInfoPostId(null);
                          setInfoPostError("");
                        }}
                        busy={savingInfoPost}
                        error={infoPostError}
                      />
                    ) : (
                      <>
                        <div className="admin-post-content">
                          <div className="eyebrow">COMMUNITY POST</div>
                          <h3>{post.title}</h3>
                          <p>{post.content}</p>
                        </div>
                        <div className="admin-info-actions">
                          <button
                            className="text-button"
                            onClick={() => {
                              setCreatingInfoPost(false);
                              setEditingInfoPostId(post.id);
                              setInfoPostError("");
                            }}
                          >
                            Edit
                          </button>
                          <button className="text-button danger-text" onClick={() => deleteInfoPost(post)}>Delete</button>
                        </div>
                      </>
                    )}
                  </article>
                ))}
              </div>
            )}
          </section>
        )
      )}
      {modal?.type === "event" && (
        <AdminModal title={modal.event ? "Edit event" : "Create event"} onClose={() => setModal(null)}>
          <EventForm
            key={modal.event?.id || "new-event"}
            event={modal.event}
            onSave={saveEvent}
            onCancel={() => setModal(null)}
            busy={savingModal}
            error={modalError}
          />
        </AdminModal>
      )}
      {modal?.type === "booking" && (
        <AdminModal title={modal.booking ? "Edit booking" : "Add booking"} onClose={() => setModal(null)}>
          <BookingForm
            key={modal.booking?.id || `new-booking-${modal.eventId}`}
            booking={modal.booking}
            events={events}
            defaultEventId={modal.eventId}
            onSave={saveBooking}
            onCancel={() => setModal(null)}
            busy={savingModal}
            error={modalError}
          />
        </AdminModal>
      )}
    </main>
  );
}

function AdminLogin({ onLogin, busy, error }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  return (
    <main className="admin-login-wrap">
      <section className="admin-login-card">
        <div className="eyebrow">A WARM WELCOME BACK</div>
        <h1>Admin sign in</h1>
        <p>Manage your events and the lovely people joining them.</p>
        <form className="form-stack" onSubmit={(event) => { event.preventDefault(); onLogin(email, password); }}>
          <label>Email address<input required type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} /></label>
          <label>Password<input required type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} /></label>
          {error && <p className="form-error" role="alert">{error}</p>}
          <button className="button button-lavender form-submit" disabled={busy}>{busy ? "Signing in…" : "Sign in"} <span aria-hidden="true">↗</span></button>
        </form>
        <p className="login-note">Admin accounts are created privately by the service administrator.</p>
      </section>
    </main>
  );
}

export default function App() {
  const [isAdmin, setIsAdmin] = useState(
    window.location.pathname.replace(/\/+$/, "") === "/admin" || window.location.hash === "#admin",
  );
  const [token, setToken] = useState(() => localStorage.getItem("brave-admin-token") || "");
  const [loginError, setLoginError] = useState("");
  const [loggingIn, setLoggingIn] = useState(false);
  const [logoutNotice, setLogoutNotice] = useState("");

  useEffect(() => {
    function syncAdminRoute() {
      setIsAdmin(
        window.location.pathname.replace(/\/+$/, "") === "/admin" || window.location.hash === "#admin",
      );
    }
    window.addEventListener("hashchange", syncAdminRoute);
    return () => window.removeEventListener("hashchange", syncAdminRoute);
  }, []);

  function showHome() {
    const homePath = window.location.pathname.replace(/\/admin\/?$/, "/");
    history.replaceState(null, "", `${homePath}${window.location.search}`);
    setIsAdmin(false);
    setLoginError("");
  }

  async function login(email, password) {
    setLoggingIn(true);
    setLoginError("");
    try {
      const result = await apiRequest("/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      });
      localStorage.setItem("brave-admin-token", result.access_token);
      setToken(result.access_token);
    } catch (requestError) {
      setLoginError(requestError.message);
    } finally {
      setLoggingIn(false);
    }
  }

  async function logout() {
    try {
      if (token) await apiRequest("/auth/logout", { method: "POST", token });
    } catch (requestError) {
      setLogoutNotice(`Signed out on this device, but server sign-out failed: ${requestError.message}`);
    } finally {
      localStorage.removeItem("brave-admin-token");
      setToken("");
      showHome();
    }
  }

  return (
    <div className={isAdmin ? "app-shell admin-shell" : "app-shell"}>
      <Header isAdmin={isAdmin} onHome={showHome} />
      {isAdmin ? (
        token ? <AdminBoard token={token} onLogout={logout} /> : <AdminLogin onLogin={login} busy={loggingIn} error={loginError} />
      ) : <PublicPage notice={logoutNotice} />}
    </div>
  );
}
