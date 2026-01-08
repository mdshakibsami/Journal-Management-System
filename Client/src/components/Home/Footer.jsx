import { useAuth } from "../../context/AuthContext";

export default function Footer() {
  const { user } = useAuth();
  console.log(user);
  return <div>
    <li>{user?.name}</li>
    <li>{user?.role}</li>
  </div>;
}
