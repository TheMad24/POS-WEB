import { useAuth } from "../auth/useAuth"

export default function Home() {
  const { user, logout } = useAuth();
  return (
    <div style={{ padding: 24 }}>
      <h2>Hello {user.name}</h2>
      <p>Roles: {user.roles.join(", ")}</p>
      <button onClick={logout}>Log out</button>
    </div>
  );
}