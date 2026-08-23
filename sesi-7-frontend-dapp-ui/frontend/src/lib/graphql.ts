import { GraphQLClient } from "graphql-request";

export const graphqlClient = new GraphQLClient(
    import.meta.env.VITE_PONDER_URL
);