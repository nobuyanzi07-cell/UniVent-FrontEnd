import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import CreateEvent from "./CreateEvent.jsx";

const getEventById = vi.fn();
const updateEvent = vi.fn();
const getClubs = vi.fn();

vi.mock("../services/eventsApi", async (importOriginal) => ({
  ...(await importOriginal()),
  getEventById: (...args) => getEventById(...args),
  updateEvent: (...args) => updateEvent(...args),
}));
vi.mock("../services/universitiesApi", () => ({
  listUniversities: async () => [
    { id: 3, name: "Strathmore University", shortName: "SU" },
    { id: 2, name: "Kenyatta University", shortName: "KU" },
  ],
}));
vi.mock("../services/clubsApi", async (importOriginal) => ({
  ...(await importOriginal()),
  getClubs: (...args) => getClubs(...args),
}));

const event = {
  id: 7,
  name: "Hack Night",
  category: "Tech",
  description: "Build things.",
  imageUrl: null,
  startDate: "2026-12-20",
  startTime: "18:00:00",
  venueName: "Auditorium",
  city: "Nairobi",
  priceMin: 0,
  clubId: 1,
  universityName: "Strathmore University",
};

function apiError(status, fields) {
  const err = new Error("Please fix the highlighted fields.");
  err.status = status;
  err.fields = fields;
  return err;
}

function renderEdit() {
  return render(
    <MemoryRouter initialEntries={["/events/7/edit"]}>
      <Routes>
        <Route path="/events/:id/edit" element={<CreateEvent />} />
        <Route path="/events/:id" element={<p>Details page</p>} />
      </Routes>
    </MemoryRouter>
  );
}

describe("Edit event", () => {
  beforeEach(() => {
    getEventById.mockReset();
    updateEvent.mockReset();
    getClubs.mockReset();
    getEventById.mockResolvedValue(event);
    getClubs.mockResolvedValue([
      { id: 1, name: "Tech Society", university: "Strathmore University" },
    ]);
  });

  it("fills the form with the current event", async () => {
    renderEdit();

    expect(await screen.findByDisplayValue("Hack Night")).toBeInTheDocument();
    expect(screen.getByLabelText("Venue")).toHaveValue("Auditorium");
    expect(screen.getByLabelText("Date")).toHaveValue("2026-12-20");
    expect(screen.getByLabelText("Time")).toHaveValue("18:00");
    expect(screen.getByRole("button", { name: /save changes/i })).toBeInTheDocument();
    await waitFor(() =>
      expect(screen.getByLabelText("Club")).toHaveValue("1")
    );
  });

  it("saves with PATCH and returns to the event page", async () => {
    const user = userEvent.setup();
    updateEvent.mockResolvedValue({ id: 7, name: "Hack Night 2" });
    renderEdit();

    const name = await screen.findByDisplayValue("Hack Night");
    await user.clear(name);
    await user.type(name, "Hack Night 2");
    await user.click(screen.getByRole("button", { name: /save changes/i }));

    expect(await screen.findByText("Details page")).toBeInTheDocument();
    expect(updateEvent.mock.calls[0][0]).toBe("7");
    expect(updateEvent.mock.calls[0][1]).toMatchObject({
      name: "Hack Night 2",
      clubId: "1",
      university: "Strathmore University",
    });
  });

  it("shows server errors next to their fields", async () => {
    const user = userEvent.setup();
    updateEvent.mockRejectedValue(
      apiError(400, { start_at: "Date must be in the future." })
    );
    renderEdit();

    await screen.findByDisplayValue("Hack Night");
    await user.click(screen.getByRole("button", { name: /save changes/i }));

    expect(await screen.findByText("Date must be in the future.")).toBeInTheDocument();
    expect(screen.getByLabelText("Date")).toHaveAttribute("aria-invalid", "true");
  });

  it("shows a not-found message when the event does not exist", async () => {
    getEventById.mockRejectedValue(
      Object.assign(new Error("Event not found"), { status: 404 })
    );
    renderEdit();

    expect(await screen.findByRole("alert")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /back to browse/i })).toBeInTheDocument();
  });
});
