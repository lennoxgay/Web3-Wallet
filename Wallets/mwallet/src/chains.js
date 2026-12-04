const Ethereum = {
  hex: "0x1",
  name: "Ethereum",
  rpcUrl: "https://ethereum-rpc.publicnode.com",
  ticker: "ETH",
  explorerUrl: "https://etherscan.io/tx/",
};

const Sepolia = {
  hex: "0xaa36a7",
  name: "Sepolia",
  rpcUrl: "https://ethereum-sepolia-rpc.publicnode.com",
  ticker: "ETH",
  explorerUrl: "https://sepolia.etherscan.io/tx/",
};

const Polygon = {
  hex: "0x89",
  name: "Polygon",
  rpcUrl: "https://polygon-bor-rpc.publicnode.com",
  ticker: "POL",
  explorerUrl: "https://polygonscan.com/tx/",
};

const Avalanche = {
  hex: "0xa86a",
  name: "Avalanche",
  rpcUrl: "https://avalanche-c-chain-rpc.publicnode.com",
  ticker: "AVAX",
  explorerUrl: "https://snowtrace.io/tx/",
};

export const CHAINS_CONFIG = {
  "0x1": Ethereum,
  "0xaa36a7": Sepolia,
  "0x89": Polygon,
  "0xa86a": Avalanche,
};
