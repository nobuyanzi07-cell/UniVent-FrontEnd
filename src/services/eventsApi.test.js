import { afterEach, describe, expect, it, vi } from "vitest";
import { getEventById, mapApiEvent, searchEvents } from "./eventsApi";

const apiEvent = {
  id: 7,
  title: "Hack Night",
  category: "Tech",
  description: "Build something in one evening.",
  start_at: "2026-12-20T18:00:00Z",
  venue: "Main Auditorium",
  city: "Nairobi",
  price_kes: 0,
  capacity: 150,
  image_url: null,
  club_id: 1,
  university_id: 2,
  club: { id: 1, name: "Strathmore Tech Society", logo_url: null },
  university: { id: 2, name: "Strathmore University", short_name: "SU" },
  created_at: "2026-11-26T09:00:00Z",
};

function mockFetch(status, body) {
  const fn = vi.fn().mockResolvedValue({
    ok: status >= 200 && status < 300,
    status,
    json: async () => body,
  });
  vi.stubGlobal("fetch", fn);
  return fn;
}

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("mapApiEvent", () => {
  it("maps the API event to the shape the components use", () => {
    expect(mapApiEvent(apiEvent)).toMatchObject({
      id: 7,
      name: "Hack Night",
      startDate: "2026-12-20",
      startTime: "18:00:00",
      venueName: "Main Auditorium",
      priceMin: 0,
      priceMax: 0,
      currency: "KES",
      capacity: 150,
      category: "Tech",
      clubId: 1,
      clubName: "Strathmore Tech Society",
      universityId: 2,
      universityName: "Strathmore University",
    });
  });

  it("handles a missing start and price", () => {
    const e = mapApiEvent({ id: 1, title: "Bare" });
    expect(e.startDate).toBeNull();
    expect(e.startTime).toBeNull();
    expect(e.priceMin).toBeNull();
    expect(e.currency).toBeNull();
    expect(e.description).toBe("");
    expect(e.universityName).toBeNull();
  });
});

describe("API mode", () => {
  it("searchEvents sends q, university and club_id", async () => {
    const fetchMock = mockFetch(200, [apiEvent]);

    const events = await searchEvents({
      keyword: "hack",
      university: "Strathmore University",
      clubId: 1,
    });

    const url = new URL(fetchMock.mock.calls[0][0], "http://localhost");
    expect(url.pathname).toBe("/api/events");
    expect(url.searchParams.get("q")).toBe("hack");
    expect(url.searchParams.get("university")).toBe("Strathmore University");
    expect(url.searchParams.get("club_id")).toBe("1");
    expect(events[0].name).toBe("Hack Night");
  });

  it("prefixes VITE_API_URL when it is set", async () => {
    vi.stubEnv("VITE_API_URL", "https://api.example.com/");
    const fetchMock = mockFetch(200, []);

    await searchEvents();

    expect(fetchMock.mock.calls[0][0]).toBe("https://api.example.com/api/events");
  });

  it("getEventById throws status 404 with the API message", async () => {
    mockFetch(404, { error: "Event not found." });

    await expect(getEventById("999")).rejects.toMatchObject({
      status: 404,
      message: "Event not found.",
    });
  });

  it("puts 400 field errors on err.fields", async () => {
    mockFetch(400, { errors: { title: "Title is required." } });

    await expect(searchEvents()).rejects.toMatchObject({
      status: 400,
      fields: { title: "Title is required." },
    });
  });

  it("also reads the { error: { message, fields } } shape", async () => {
    mockFetch(400, {
      error: { status: 400, message: "Check the form.", fields: { size: "Use 1 to 20" } },
    });

    await expect(searchEvents()).rejects.toMatchObject({
      status: 400,
      message: "Check the form.",
      fields: { size: "Use 1 to 20" },
    });
  });

  it("turns a network failure into status 0", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("fail")));

    await expect(searchEvents()).rejects.toMatchObject({ status: 0 });
  });
});

describe("mock mode", () => {
  it("filters mock events by club", async () => {
    vi.stubEnv("VITE_USE_MOCK", "true");

    const events = await searchEvents({ clubId: 1 });

    expect(events.map((e) => e.id)).toEqual(["mock-1"]);
  });

  it("uses the mock events when VITE_USE_MOCK is true", async () => {
    vi.stubEnv("VITE_USE_MOCK", "true");
    const fetchMock = mockFetch(200, []);

    const events = await searchEvents();

    expect(events.length).toBeGreaterThan(0);
    expect(fetchMock).not.toHaveBeenCalled();
  });
});