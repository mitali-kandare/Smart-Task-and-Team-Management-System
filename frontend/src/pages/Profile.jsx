import { useAuth } from '../auth/AuthContext';

export default function Profile() {
  const { user } = useAuth();

  return (
    <div className="page profile-page">
      <div className="page-header">
        <div>
          <h1>Profile</h1>
          <p>View your account details and member information.</p>
        </div>
      </div>
      <section className="panel profile-card">
        <h2>{user?.name}</h2>
        <p>{user?.email}</p>
        <div className="profile-meta">
          <span>User ID: {user?.id}</span>
        </div>
      </section>
    </div>
  );
}
