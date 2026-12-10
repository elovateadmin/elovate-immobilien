import { ApolloClient, HttpLink, InMemoryCache } from "@apollo/client";
import { WP_GRAPHQL_URL } from "./wordpress-config";

export const client = new ApolloClient({
  link: new HttpLink({ uri: WP_GRAPHQL_URL }),
  cache: new InMemoryCache(),
});
