import { createMemoryHistory, createRouter, RouterProvider } from "@tanstack/react-router";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { routeTree } from "@/router";
import { useBagStore } from "@/store/bag";

beforeEach(() => {
  localStorage.clear();
  useBagStore.setState({ lines: [], couponCode: null, lastRemoved: null });
});

it("validates a typed code, then applies it and returns to the bag with new totals", async () => {
  const user = userEvent.setup();
  useBagStore.getState().add("whey-concentrate", "1kg", "Double Chocolate");
  const router = createRouter({
    routeTree,
    history: createMemoryHistory({ initialEntries: ["/coupons"] }),
  });
  render(<RouterProvider router={router} />);

  const input = await screen.findByRole("textbox", { name: "Have a code?" });
  await user.type(input, "nope{Enter}");
  expect(await screen.findByRole("alert")).toHaveTextContent(
    "We couldn't find a coupon called NOPE",
  );

  await user.clear(input);
  await user.type(input, "lift15{Enter}");

  expect(await screen.findByRole("heading", { name: "Your bag" })).toBeInTheDocument();
  expect(router.state.location.pathname).toBe("/bag");
  expect(screen.getByText("Coupon (LIFT15)")).toBeInTheDocument();
  // ₹1,999 − 15% (₹299, under the ₹300 cap) = ₹1,700, free delivery.
  expect(screen.getAllByText("₹1,700").length).toBeGreaterThan(0);
});
