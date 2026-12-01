import { useEffect } from "react"
import AuthenticationStore from "../stores/authentication"

const IndexPage = () => {
  const auth = AuthenticationStore.useContainer();
  useEffect(() => {
    if (auth.isPending) return;
    window.location.replace(auth.isAuthenticated ? '/home' : '/auth/login');
  }, [auth.isAuthenticated, auth.isPending]);

  return null;
}

export default IndexPage;