import { createMemoryHistory, createRouter, RouterProvider } from "@tanstack/react-router";
import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { routeTree } from "@/router";
import { useBagStore } from "@/store/bag";
import { useOrderStore } from "@/store/orders";

// Same mock gateway, minus the artificial wait, so the test runs instantly.
vi.mock("@/services/payment/mockGateway", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/services/payment/mockGateway")>();
  return { ...actual, paymentGateway: actual.createMockGateway({ delayMs: 0 }) };
});

// jsdom has no <dialog> methods yet.
beforeAll(() => {
  HTMLDialogElement.prototype.showModal ??= function (this: HTMLDialogElement) {
    this.open = true;
  };
  HTMLDialogElement.prototype.close ??= function (this: HTMLDialogElement) {
    this.open = false;
  };
});

function renderAt(path: string) {
  const router = createRouter({
    routeTree,
    history: createMemoryHistory({ initialEntries: [path] }),
  });
  render(<RouterProvider router={router} />);
  return router;
}

beforeEach(() => {
  localStorage.clear();
  useBagStore.setState({ lines: [], couponCode: null, lastRemoved: null });
  useOrderStore.setState({ lastOrder: null });
});

describe("checkout", () => {
  it("keeps Pay disabled until a method is valid, then pays and shows the receipt", async () => {
    const user = userEvent.setup();
    useBagStore.getState().add("creatine", "250g", null, 2);
    const router = renderAt("/checkout");

    const pay = await screen.findAllByRole("button", { name: /pay ₹1,798/i });
    expect(pay[0]).toBeDisabled();

    await user.click(screen.getByRole("radio", { name: "UPI ID" }));
    const upi = screen.getByRole("textbox", { name: "UPI ID" });
    await user.type(upi, "kesar");
    await user.tab();
    expect(await screen.findByText(/with an @ in the middle/)).toBeInTheDocument();
    expect(pay[0]).toBeDisabled();

    await user.clear(upi);
    await user.type(upi, "kesar@okhdfc");
    expect(pay[0]).toBeEnabled();

    await act(async () => {
      await user.click(pay[0] as HTMLElement);
    });

    expect(await screen.findByRole("heading", { name: "Order placed" })).toBeInTheDocument();
    expect(router.state.location.pathname).toBe("/success");
    expect(screen.getByText("UPI · kesar@okhdfc")).toBeInTheDocument();
    expect(useBagStore.getState().lines).toHaveLength(0);
    expect(useOrderStore.getState().lastOrder?.amount).toBe(1798);
  });

  it("shows a failure with retry for fail@upi and keeps the bag", async () => {
    const user = userEvent.setup();
    useBagStore.getState().add("zinc", "60tab", null);
    renderAt("/checkout");

    await user.click(await screen.findByRole("radio", { name: "UPI ID" }));
    await user.type(screen.getByRole("textbox", { name: "UPI ID" }), "fail@upi");
    const [pay] = screen.getAllByRole("button", { name: /pay ₹/i });
    await act(async () => {
      await user.click(pay as HTMLElement);
    });

    const alert = await screen.findByRole("alert");
    expect(within(alert).getByText(/declined the payment/)).toBeInTheDocument();
    expect(within(alert).getByRole("button", { name: "Try again" })).toBeInTheDocument();
    expect(useBagStore.getState().lines).toHaveLength(1);
  });

  it("turns off cash on delivery at ₹5,000 and above", async () => {
    useBagStore.getState().add("whey-isolate", "2kg", "Double Chocolate");
    renderAt("/checkout");
    expect(await screen.findByRole("radio", { name: /cash on delivery/i })).toBeDisabled();
  });
});
