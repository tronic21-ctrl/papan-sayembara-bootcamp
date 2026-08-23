import { gql } from "graphql-request";
import { graphqlClient } from "./graphql";

export const getBounties = async () => {
  const query = gql`
    query GetBounties {
      bountys {
        items {
            bountyId
            createdAt
            createdAtBlock
            creator
            id
            rewardAmount
        }
        totalCount
      }
    }
  `;

  const response = await graphqlClient.request<{bountys: { items: Bounty[] } }>(query);
  return response.bountys.items;
};

export type Bounty = {
  bountyId: number;
  createdAt: string;
  createdAtBlock: string;
  creator: string;
  id: string;
  rewardAmount: string;
};