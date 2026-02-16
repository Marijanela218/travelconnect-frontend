import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getTrips, getPosts } from "../api/api";
import { useAuth } from "../context/AuthContext";
import TripCard from "../components/TripCard";

const TripsList = () => {
  const { isAuthenticated, user } = useAuth();
  const navigate = useNavigate();

  const [trips, setTrips] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isAuthenticated) return;

    const fetchData = async () => {
      try {
        const [tripsRes, postsRes] = await Promise.all([getTrips(), getPosts()]);

        const allTrips = tripsRes.data.trips ?? tripsRes.data ?? [];
        const allPosts = postsRes.data.posts ?? postsRes.data ?? [];

        // napravi mapu: trip_id -> post (uzmi najnoviji ako ima više)
        const postByTripId = new Map<number, any>();
        for (const p of allPosts) {
          // ako imaš više postova po tripu, uzmi najnoviji (veći id)
          const prev = postByTripId.get(p.trip_id);
          if (!prev || p.id > prev.id) postByTripId.set(p.trip_id, p);
        }

        const publicTrips = allTrips
          .filter((t: any) => t.is_public && t.user_id !== user?.id)
          .map((t: any) => {
            const p = postByTripId.get(t.id);
            return {
              ...t,
              post_id: p?.id,
              likes_count: p?.likes_count ?? 0,
              liked: !!p?.liked,
            };
          });

        setTrips(publicTrips);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [isAuthenticated, user]);

  if (!isAuthenticated) {
    return <div className="tc-screen text-muted">Loading…</div>;
  }

  return (
    <div className="tc-screen">
      <div className="trips-header">
        <h5 className="trips-title">Trips</h5>

        <button className="btn new-trip-btn" onClick={() => navigate("/trips/create")}>
          ✈️ New trip
        </button>
      </div>

      {loading && <div className="text-muted">Loading trips…</div>}

      {!loading && trips.length === 0 && (
        <div className="text-muted mt-3">No public trips available.</div>
      )}

      <div className="row g-3 mt-2">
        {trips.map((trip) => (
          <div key={trip.id} className="col-12 col-md-6">
            <TripCard trip={trip} />
          </div>
        ))}
      </div>
    </div>
  );
};

export default TripsList;
