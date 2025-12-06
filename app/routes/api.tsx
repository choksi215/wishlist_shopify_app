import type { ActionFunctionArgs, LoaderFunctionArgs } from "react-router";
import { authenticate } from "../shopify.server";

const METAFIELD_NAMESPACE = "custom";
const METAFIELD_KEY = "wishlist";

const json = (data: object) =>
  new Response(JSON.stringify(data), {
    headers: { "Content-Type": "application/json" },
  });

const GET_WISHLIST_QUERY = `#graphql
  query getCustomerWishlist($customerId: ID!) {
    customer(id: $customerId) {
      metafield(namespace: "${METAFIELD_NAMESPACE}", key: "${METAFIELD_KEY}") {
        value
      }
    }
  }
`;

const UPDATE_WISHLIST_MUTATION = `#graphql
  mutation updateCustomerWishlist($input: CustomerInput!) {
    customerUpdate(input: $input) {
      userErrors { message }
    }
  }
`;

const parseWishlist = (value: string | undefined): string[] => {
  if (!value) return [];
  try {
    return JSON.parse(value);
  } catch {
    return [];
  }
};

export const loader = async ({ request }: LoaderFunctionArgs) => {
  const { admin } = await authenticate.public.appProxy(request);
  if (!admin) return json({ wishlist: [] });

  const url = new URL(request.url);
  const customerId = url.searchParams.get("logged_in_customer_id");
  if (!customerId) return json({ wishlist: [] });

  const response = await admin.graphql(GET_WISHLIST_QUERY, {
    variables: { customerId: `gid://shopify/Customer/${customerId}` },
  });
  const data = await response.json();
  return json({ wishlist: parseWishlist(data.data?.customer?.metafield?.value) });
};

export const action = async ({ request }: ActionFunctionArgs) => {
  const { admin } = await authenticate.public.appProxy(request);
  if (!admin) return json({ error: "Unauthorized" });

  const url = new URL(request.url);
  const formData = await request.formData();

  const productId = formData.get("product_id") as string;
  const actionType = (formData.get("action") as string) || "add";
  const customerId =
    (formData.get("customer_id") as string) ||
    url.searchParams.get("logged_in_customer_id");

  const customerGid = `gid://shopify/Customer/${customerId}`;
  const productGid = `gid://shopify/Product/${productId}`;

  const getResponse = await admin.graphql(GET_WISHLIST_QUERY, {
    variables: { customerId: customerGid },
  });
  const getData = await getResponse.json();
  let wishlist = parseWishlist(getData.data?.customer?.metafield?.value);

  if (actionType === "remove") {
    wishlist = wishlist.filter((gid) => gid !== productGid);
  } else if (!wishlist.includes(productGid)) {
    wishlist.push(productGid);
  }

  await admin.graphql(UPDATE_WISHLIST_MUTATION, {
    variables: {
      input: {
        id: customerGid,
        metafields: [
          {
            namespace: METAFIELD_NAMESPACE,
            key: METAFIELD_KEY,
            type: "list.product_reference",
            value: JSON.stringify(wishlist),
          },
        ],
      },
    },
  });

  return json({
    success: true,
    message: actionType === "remove" ? "Removed from wishlist" : "Added to wishlist",
    wishlist,
  });
};
