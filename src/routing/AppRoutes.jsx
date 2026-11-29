import { Route, Routes } from "react-router-dom";
import ProtectedRoute from "../Components/ProtectedRoute.jsx";
import Auth from "../Pages/Auth.jsx";
import Browse from "../Pages/Browse.jsx";
import ClubForm from "../Pages/ClubForm.jsx";
import CreateEvent from "../Pages/CreateEvent.jsx";
import EventDetails from "../Pages/EventDetails.jsx";
import NotFound from "../Pages/NotFound.jsx";
import SavedEvents from "../Pages/SavedEvents.jsx";
import Clubs from "../Pages/Clubs.jsx";
import ClubDetails from "../Pages/ClubDetails.jsx";

function AppRoutes() {
  // React Router renders the matching page component for the current URL.
  return (
    <Routes>
      <Route path="/" element={<Browse />} />
      <Route path="/events/:id" element={<EventDetails />} />
      <Route path="/clubs" element={<Clubs />} />
      <Route path="/clubs/:id" element={<ClubDetails />} />
      <Route path="/auth" element={<Auth />} />

      {/* These need a login */}
      <Route element={<ProtectedRoute />}>
        <Route path="/events/:id/edit" element={<CreateEvent />} />
        <Route path="/create" element={<CreateEvent />} />
        <Route path="/saved" element={<SavedEvents />} />
        <Route path="/clubs/new" element={<ClubForm />} />
        <Route path="/clubs/:id/edit" element={<ClubForm />} />
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

export default AppRoutes;
