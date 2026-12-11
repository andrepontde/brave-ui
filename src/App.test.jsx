import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";

import App from "./App.jsx";

const events = [
  {
    id: "event-brunch",
    name: "Community brunch",
    description: "Meet other newcomers over brunch.",
    starts_at: "2027-05-01T10:00:00Z",
    venue: "Dublin",
    eventbrite_url: null,
    status: "published",
  },
  {
    id: "event-yoga",
    name: "Weekend yoga",
    description: "A relaxed yoga session.",
    starts_at: "2027-05-08T10:00:00Z",
    venue: "Cork",
    eventbrite_url: null,
    status: "published",
  },
];

const infoPosts = [
  {
    id: "post-one",
    title: "Finding local support",
    content: "A guide to community resources in Ireland.",
  },
];

function jsonResponse(body, status = 200) {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: async () => body,
  };
}

function mockApi({
  eventData = events,
  postData = infoPosts,
  registrationResponse = jsonResponse({ booking_reference: "BRAVE-123" }, 201),
  loginResponse = jsonResponse({ access_token: "test-admin-token" }),
} = {}) {
  const fetchMock = vi.fn(async (input) => {
    const url = String(input);

    if (url.endsWith("/admin/events")) return jsonResponse([]);
    if (url.endsWith("/admin/bookings")) return jsonResponse([]);
    if (url.endsWith("/admin/info-posts")) return jsonResponse([]);
    if (url.endsWith("/auth/login")) return loginResponse;
    if (url.endsWith("/info-posts")) return jsonResponse(postData);
    if (url.endsWith("/events")) return jsonResponse(eventData);
    if (url.includes("/registrations")) return registrationResponse;

    throw new Error(`Unexpected API request: ${url}`);
  });
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

test("shows public events and community information", async () => {
  mockApi();
  render(<App />);

  expect(
    await screen.findByRole("heading", { name: "Community brunch" }),
  ).toBeInTheDocument();
  expect(
    screen.getByRole("heading", { name: "Finding local support" }),
  ).toBeInTheDocument();
});

test("filters events by the visitor's search", async () => {
  mockApi();
  const user = userEvent.setup();
  render(<App />);

  await screen.findByRole("heading", { name: "Community brunch" });
  await user.type(screen.getByRole("textbox", { name: "Search events" }), "yoga");

  expect(
    screen.getByRole("heading", { name: "Weekend yoga" }),
  ).toBeInTheDocument();
  expect(
    screen.queryByRole("heading", { name: "Community brunch" }),
  ).not.toBeInTheDocument();
});

test("registers for a free event and displays its confirmation", async () => {
  const fetchMock = mockApi();
  const user = userEvent.setup();
  render(<App />);

  const [registerButton] = await screen.findAllByRole("button", {
    name: /Save your spot/,
  });
  await user.click(registerButton);
  await user.type(screen.getByLabelText("Your name"), "Avery Attendee");
  await user.type(screen.getByLabelText("Email address"), "avery@example.com");
  await user.click(screen.getByRole("button", { name: /Save my spot/ }));

  expect(
    await screen.findByRole("heading", { name: "See you there." }),
  ).toBeInTheDocument();
  expect(screen.getByText(/BRAVE-123/)).toBeInTheDocument();

  const registrationCall = fetchMock.mock.calls.find(([url]) =>
    String(url).includes("/registrations"),
  );
  expect(JSON.parse(registrationCall[1].body)).toMatchObject({
    attendee_name: "Avery Attendee",
    attendee_email: "avery@example.com",
  });
});

test("shows the backend error when event registration fails", async () => {
  mockApi({
    registrationResponse: jsonResponse(
      { detail: "Register for this event through Eventbrite" },
      409,
    ),
  });
  const user = userEvent.setup();
  render(<App />);

  const [registerButton] = await screen.findAllByRole("button", {
    name: /Save your spot/,
  });
  await user.click(registerButton);
  await user.type(screen.getByLabelText("Your name"), "Avery Attendee");
  await user.type(screen.getByLabelText("Email address"), "avery@example.com");
  await user.click(screen.getByRole("button", { name: /Save my spot/ }));

  expect(await screen.findByRole("alert")).toHaveTextContent(
    "Register for this event through Eventbrite",
  );
});

test("sends paid-event visitors to the configured Eventbrite checkout", async () => {
  const checkoutUrl = "https://www.eventbrite.com/e/community-event-123";
  mockApi({
    eventData: [{ ...events[0], eventbrite_url: checkoutUrl }],
  });
  const user = userEvent.setup();
  const openWindow = vi.spyOn(window, "open").mockImplementation(() => null);
  render(<App />);

  await user.click(
    await screen.findByRole("button", { name: /Book on Eventbrite/ }),
  );

  expect(openWindow).toHaveBeenCalledWith(
    checkoutUrl,
    "_blank",
    "noopener,noreferrer",
  );
});

test("signs in an administrator and loads the protected board", async () => {
  const fetchMock = mockApi();
  const user = userEvent.setup();
  window.history.replaceState(null, "", "/admin");
  render(<App />);

  await user.type(screen.getByLabelText("Email address"), "admin@example.com");
  await user.type(screen.getByLabelText("Password"), "password123");
  await user.click(screen.getByRole("button", { name: /Sign in/ }));

  expect(
    await screen.findByRole("heading", { name: "Admin board" }),
  ).toBeInTheDocument();
  expect(localStorage.getItem("brave-admin-token")).toBe("test-admin-token");

  const adminEventsCall = fetchMock.mock.calls.find(([url]) =>
    String(url).endsWith("/admin/events"),
  );
  expect(adminEventsCall[1].headers.get("Authorization")).toBe(
    "Bearer test-admin-token",
  );
});

test("shows an authentication error when admin sign-in fails", async () => {
  mockApi({
    loginResponse: jsonResponse(
      { detail: "Incorrect email or password" },
      401,
    ),
  });
  const user = userEvent.setup();
  window.history.replaceState(null, "", "/admin");
  render(<App />);

  await user.type(screen.getByLabelText("Email address"), "admin@example.com");
  await user.type(screen.getByLabelText("Password"), "wrong-password");
  await user.click(screen.getByRole("button", { name: /Sign in/ }));

  expect(await screen.findByRole("alert")).toHaveTextContent(
    "Incorrect email or password",
  );
});
