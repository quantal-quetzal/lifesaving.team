import { useSession } from "next-auth/react";
import { useEffect, useState } from "react";

type User = {
  email: string;
};

const useUser = () => {
  const session = useSession();
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    // Fetch user data here and update the state
    const fetchedUser = { email: "john.doe.doe.doe.doe@example.com" };
    setUser(fetchedUser);
  }, []);

  if (session.data) return { email: session.data?.user.email };

  return null;
};

export default useUser;
