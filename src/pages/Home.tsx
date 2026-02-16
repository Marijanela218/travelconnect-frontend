import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { getPosts } from "../api/api";
import TripCard from "../components/TripCard";
import { useNavigate } from "react-router-dom";

const Home = () => {
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isAuthenticated) return;

    const fetch = async () => {
      try {
        const res = await getPosts();
        const allPosts = res.data.posts ?? res.data ?? [];

        // uzmi samo public tripove od drugih korisnika
        const publicPosts = allPosts.filter((p: any) => {
          const trip = p.trip;
          return trip?.is_public && trip?.user_id !== user?.id;
        });

        setItems(publicPosts);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetch();
  }, [isAuthenticated, user]);

  if (!isAuthenticated) {
    return <div className="tc-screen text-muted">Loading…</div>;
  }

  if (loading) {
    return <div className="tc-screen text-muted">Loading trips…</div>;
  }

  const recommended = items[0];
  const popular = items.slice(1, 6);

  return (
    <div className="tc-screen">
      <div className="home-header">
        <div className="home-welcome">
          <small>Welcome back</small>
          <h5>{user?.name}</h5>
        </div>

        <div className="home-avatar" onClick={() => navigate("/profile")}>
          {user?.name?.charAt(0).toUpperCase()}
        </div>
      </div>

      <div className="home-ai-card mb-4">
        <strong>AI Travel Assistant</strong>
        <p>Answer a few questions and get a recommendation.</p>
        <button className="btn btn-light" onClick={() => navigate("/ai")}>
          Start AI
        </button>
      </div>

      <div className="section-header">
        <strong>Recommended for you</strong>
      </div>

      {recommended ? (
        <TripCard
          trip={{
            ...recommended.trip,
            post_id: recommended.id,
            likes_count: recommended.likes_count,
            liked: recommended.liked,
          }}
        />
      ) : (
        <div className="empty-state">No trips yet ✨</div>
      )}

      <div className="section-header">
        <strong>Popular</strong>
      </div>

      <div className="popular-scroll">
        {popular.map((p: any) => (
          <div key={p.id} style={{ minWidth: 240 }}>
            <TripCard
              trip={{
                ...p.trip,
                post_id: p.id,
                likes_count: p.likes_count,
                liked: p.liked,
              }}
            />
          </div>
        ))}
      </div>
    </div>
  );
};

export default Home;
