import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import App from "./App";

jest.mock("ethers", () => ({
  ethers: {
    Wallet: {
      createRandom: () => ({
        mnemonic: { phrase: "test test test test test test test test test test test junk" },
      }),
      fromPhrase: (phrase) => ({
        address: "0x0000000000000000000000000000000000000001",
        connect: () => ({
          sendTransaction: async ({ to, value }) => {
            if (!phrase || !to || value <= 0n) throw new Error("Transaction failed.");
            return { hash: "0xabc123abc123abc123abc123abc123abc123abc1" };
          },
        }),
      }),
    },
    formatUnits: () => "0",
    parseEther: (value) => {
      if (!/^\d+(\.\d+)?$/.test(value)) throw new Error("bad amount");
      return BigInt(Math.round(Number(value) * 1e18));
    },
    isAddress: (value) => /^0x[0-9a-fA-F]{40}$/.test(value),
    getAddress: (value) => value,
    JsonRpcProvider: class {
      getBalance() {
        return Promise.resolve(10n ** 21n);
      }
    },
  },
}));

jest.mock("./solana", () => ({
  deriveSolanaAddress: () => "So11111111111111111111111111111111111111112",
  isSolanaAddress: (value) => /^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(value),
  parseSolToLamports: (value) => {
    if (!/^\d+(\.\d+)?$/.test(value.trim())) throw new Error("bad amount");
    return 1n;
  },
  getSolanaBalance: async () => 0,
  sendSolana: async () => "5solsignature1111111111111111111111111111111111111111111111111111",
}));

jest.mock("axios", () => ({
  get: () => Promise.reject(new Error("offline")),
}));

beforeEach(() => {
  sessionStorage.clear();
});

test("renders create wallet", async () => {
  render(
    <MemoryRouter>
      <App />
    </MemoryRouter>
  );
  expect(await screen.findByText(/create a wallet/i)).toBeInTheDocument();
});

test("shows the derived address after opening a new wallet", async () => {
  render(
    <MemoryRouter>
      <App />
    </MemoryRouter>
  );

  await userEvent.click(await screen.findByText(/create a wallet/i));
  await userEvent.click(screen.getByText(/generate seed phrase/i));
  await userEvent.click(screen.getByText(/open your new wallet/i));

  expect(await screen.findByText("0x0000...0001")).toBeInTheDocument();
  expect(await screen.findByText(/token service is offline/i)).toBeInTheDocument();
});

test("rejects a send until the recipient is an address", async () => {
  render(
    <MemoryRouter>
      <App />
    </MemoryRouter>
  );

  await userEvent.click(await screen.findByText(/create a wallet/i));
  await userEvent.click(screen.getByText(/generate seed phrase/i));
  await userEvent.click(screen.getByText(/open your new wallet/i));
  await screen.findByText("0x0000...0001");

  await userEvent.type(screen.getByPlaceholderText(/recipient address/i), "not-an-address");
  await userEvent.type(screen.getByPlaceholderText(/amount/i), "1");
  await userEvent.click(screen.getByRole("button", { name: "Send" }));

  expect(await screen.findByText(/valid recipient address/i)).toBeInTheDocument();
});

test("shows the transaction hash after a native send", async () => {
  render(
    <MemoryRouter>
      <App />
    </MemoryRouter>
  );

  await userEvent.click(await screen.findByText(/create a wallet/i));
  await userEvent.click(screen.getByText(/generate seed phrase/i));
  await userEvent.click(screen.getByText(/open your new wallet/i));
  await screen.findByText("0x0000...0001");

  await userEvent.type(
    screen.getByPlaceholderText(/recipient address/i),
    "0x0000000000000000000000000000000000000002"
  );
  await userEvent.type(screen.getByPlaceholderText(/amount/i), "1");
  await userEvent.click(screen.getByRole("button", { name: "Send" }));

  const receipt = await screen.findByRole("link", { name: "0xabc1...abc1" });
  expect(receipt).toHaveAttribute("href", "https://etherscan.io/tx/0xabc123abc123abc123abc123abc123abc123abc1");
});
